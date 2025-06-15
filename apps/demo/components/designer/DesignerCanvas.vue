<script setup lang="ts">
import {
  computeLayout,
  type AbsoluteItem,
  type CSSProperties,
  type FlexItem,
  type GridItem,
  type GridLayout,
  type Layout,
  type LayoutItem,
} from '@bndynet/layout';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

// ─── props / emits ────────────────────────────────────────────────────────────
const props = defineProps<{
  layout: Layout;
  selectedId: string | null;
}>();

const emit = defineEmits<{
  select: [id: string | null];
}>();

// ─── resize observer ──────────────────────────────────────────────────────────
const wrapperRef = ref<HTMLDivElement | null>(null);
const containerWidth = ref(600);
let ro: ResizeObserver | null = null;

// ─── drag state ───────────────────────────────────────────────────────────────
type DragType = 'move' | 'resize' | 'flex-reorder';

interface DragState {
  id: string;
  dragType: DragType;
  startMouseX: number;
  startMouseY: number;
  startX: number;
  startY: number;
  startW: number;
  startH: number;
}

const dragging = ref<DragState | null>(null);
let lastFlexOverId: string | null = null;

// ─── layout result ────────────────────────────────────────────────────────────
const result = computed(() => {
  try {
    return computeLayout(props.layout, { width: containerWidth.value });
  } catch {
    return {
      containerStyle: {} as CSSProperties,
      itemStyles: {} as Record<string, CSSProperties>,
    };
  }
});

// ─── canvas container style ───────────────────────────────────────────────────
const canvasStyle = computed<CSSProperties>(() => {
  const base = result.value.containerStyle;
  if (props.layout.type === 'flex') {
    return { width: '100%', boxSizing: 'border-box', minHeight: '280px', ...base };
  }
  if (props.layout.type === 'absolute') {
    const items = props.layout.items as AbsoluteItem[];
    const maxBottom = items.reduce((m, item) => {
      const y = typeof item.y === 'number' ? item.y : 0;
      const h = typeof item.h === 'number' ? item.h : 80;
      return Math.max(m, y + h + 40);
    }, 320);
    return { width: '100%', boxSizing: 'border-box', ...base, height: `${maxBottom}px` };
  }
  // grid: height is engine-computed
  return { width: '100%', boxSizing: 'border-box', minHeight: '120px', ...base };
});

// ─── grid dimension helpers ───────────────────────────────────────────────────
function getGridDims() {
  const g = props.layout as GridLayout;
  const rawGap = g.gap;
  const gapX = Array.isArray(rawGap) ? (rawGap[0] as number) : ((rawGap as number) ?? 0);
  const gapY = Array.isArray(rawGap) ? (rawGap[1] as number) : ((rawGap as number) ?? 0);
  const padding = Number(g.padding ?? 0);
  const cols = g.cols ?? 12;
  const rowH = g.rowHeight ?? 32;
  const colW = (containerWidth.value - 2 * padding - gapX * (cols - 1)) / cols;
  return { colW, rowH, cols, gapX, gapY };
}

// ─── start drag (move / flex-reorder) ────────────────────────────────────────
function onItemMousedown(e: MouseEvent, item: LayoutItem) {
  if (e.button !== 0) return;
  e.preventDefault();
  e.stopPropagation();
  emit('select', item.id);

  document.body.style.cursor = 'grabbing';

  if (props.layout.type === 'flex') {
    dragging.value = {
      id: item.id,
      dragType: 'flex-reorder',
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startX: 0,
      startY: 0,
      startW: 0,
      startH: 0,
    };
    lastFlexOverId = null;
    window.addEventListener('mousemove', onFlexMousemove);
    window.addEventListener('mouseup', stopDrag);
    return;
  }

  const gi = item as GridItem;
  const ai = item as AbsoluteItem;
  dragging.value = {
    id: item.id,
    dragType: 'move',
    startMouseX: e.clientX,
    startMouseY: e.clientY,
    startX: Number(gi.x ?? ai.x ?? 0),
    startY: Number(gi.y ?? ai.y ?? 0),
    startW: Number(gi.w ?? (typeof ai.w === 'number' ? ai.w : 0)),
    startH: Number(gi.h ?? (typeof ai.h === 'number' ? ai.h : 0)),
  };
  window.addEventListener('mousemove', onMoveMousemove);
  window.addEventListener('mouseup', stopDrag);
}

// ─── start resize (grid only) ─────────────────────────────────────────────────
function onResizeMousedown(e: MouseEvent, item: LayoutItem) {
  if (e.button !== 0) return;
  e.preventDefault();
  e.stopPropagation();
  emit('select', item.id);

  document.body.style.cursor = 'nwse-resize';

  const gi = item as GridItem;
  dragging.value = {
    id: item.id,
    dragType: 'resize',
    startMouseX: e.clientX,
    startMouseY: e.clientY,
    startX: Number(gi.x ?? 0),
    startY: Number(gi.y ?? 0),
    startW: Number(gi.w ?? 1),
    startH: Number(gi.h ?? 1),
  };
  window.addEventListener('mousemove', onResizeMousemove);
  window.addEventListener('mouseup', stopDrag);
}

// ─── move handler (grid + absolute) ──────────────────────────────────────────
function onMoveMousemove(e: MouseEvent) {
  const d = dragging.value;
  if (!d) return;
  const dx = e.clientX - d.startMouseX;
  const dy = e.clientY - d.startMouseY;
  // Direct mutation of the reactive item (same reference as parent's reactive array)
  const item = props.layout.items.find((i) => i.id === d.id) as (GridItem & AbsoluteItem) | undefined;
  if (!item) return;

  if (props.layout.type === 'grid') {
    const { colW, rowH, cols, gapX, gapY } = getGridDims();
    item.x = Math.max(0, Math.min(cols - (item.w ?? 1), Math.round(d.startX + dx / (colW + gapX))));
    item.y = Math.max(0, Math.round(d.startY + dy / (rowH + gapY)));
  } else if (props.layout.type === 'absolute') {
    item.x = Math.max(0, Math.round(d.startX + dx));
    item.y = Math.max(0, Math.round(d.startY + dy));
  }
}

// ─── resize handler (grid only) ──────────────────────────────────────────────
function onResizeMousemove(e: MouseEvent) {
  const d = dragging.value;
  if (!d || props.layout.type !== 'grid') return;
  const dx = e.clientX - d.startMouseX;
  const dy = e.clientY - d.startMouseY;
  const item = props.layout.items.find((i) => i.id === d.id) as GridItem | undefined;
  if (!item) return;

  const { colW, rowH, cols, gapX, gapY } = getGridDims();
  item.w = Math.max(1, Math.min(cols - item.x, Math.round(d.startW + dx / (colW + gapX))));
  item.h = Math.max(1, Math.round(d.startH + dy / (rowH + gapY)));
}

// ─── flex reorder handler ─────────────────────────────────────────────────────
function onFlexMousemove(e: MouseEvent) {
  const d = dragging.value;
  if (!d) return;

  const el = document.elementFromPoint(e.clientX, e.clientY);
  const itemEl = el?.closest('[data-item-id]') as HTMLElement | null;
  const overId = itemEl?.dataset.itemId ?? null;

  if (overId && overId !== d.id && overId !== lastFlexOverId) {
    lastFlexOverId = overId;
    const items = props.layout.items as FlexItem[];
    const fromIdx = items.findIndex((i) => i.id === d.id);
    const toIdx = items.findIndex((i) => i.id === overId);
    if (fromIdx !== -1 && toIdx !== -1) {
      const [removed] = items.splice(fromIdx, 1);
      items.splice(toIdx, 0, removed);
    }
  } else if (!overId || overId === d.id) {
    lastFlexOverId = null;
  }
}

// ─── stop drag ────────────────────────────────────────────────────────────────
function stopDrag() {
  dragging.value = null;
  lastFlexOverId = null;
  document.body.style.cursor = '';
  window.removeEventListener('mousemove', onMoveMousemove);
  window.removeEventListener('mousemove', onResizeMousemove);
  window.removeEventListener('mousemove', onFlexMousemove);
  window.removeEventListener('mouseup', stopDrag);
}

// ─── lifecycle ────────────────────────────────────────────────────────────────
onMounted(() => {
  if (!wrapperRef.value) return;
  ro = new ResizeObserver(([e]) => {
    containerWidth.value = e.contentRect.width;
  });
  ro.observe(wrapperRef.value);
  containerWidth.value = wrapperRef.value.clientWidth;
});

onBeforeUnmount(() => {
  ro?.disconnect();
  ro = null;
  stopDrag();
});

const ITEM_COLORS = [
  'linear-gradient(135deg, #6366f1, #8b5cf6)',
  'linear-gradient(135deg, #ec4899, #f43f5e)',
  'linear-gradient(135deg, #14b8a6, #06b6d4)',
  'linear-gradient(135deg, #f59e0b, #f97316)',
  'linear-gradient(135deg, #22c55e, #10b981)',
  'linear-gradient(135deg, #64748b, #94a3b8)',
  'linear-gradient(135deg, #e11d48, #db2777)',
  'linear-gradient(135deg, #0284c7, #0ea5e9)',
];
</script>

<template>
  <div class="canvas-frame" :class="{ 'no-select': !!dragging }">
    <div
      ref="wrapperRef"
      :style="canvasStyle"
      @click.self="emit('select', null)"
    >
      <div
        v-for="(item, index) in layout.items"
        :key="item.id"
        class="canvas-item"
        :class="{
          'is-selected': item.id === selectedId,
          'is-dragging': dragging?.id === item.id,
        }"
        :data-item-id="item.id"
        :style="{
          ...result.itemStyles[item.id],
          background: ITEM_COLORS[index % ITEM_COLORS.length],
          zIndex: dragging?.id === item.id ? 100 : undefined,
        }"
        @mousedown="onItemMousedown($event, item)"
        @click.stop="emit('select', item.id)"
      >
        <span class="item-label">{{ item.id }}</span>

        <!-- Resize handle: grid items only -->
        <div
          v-if="layout.type === 'grid'"
          class="resize-handle"
          title="Drag to resize"
          @mousedown.stop="onResizeMousedown($event, item)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.canvas-frame {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  border: 1px dashed var(--color-border, #d4d4d8);
  border-radius: 10px;
  padding: 12px;
  background: var(--color-bg-soft, rgba(127, 127, 127, 0.06));
  overflow: auto;
}

.canvas-frame.no-select {
  user-select: none;
}

.canvas-item {
  box-sizing: border-box;
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  cursor: grab;
  position: relative;
  outline: 2.5px solid transparent;
  outline-offset: 2px;
  transition:
    box-shadow 0.12s,
    outline-color 0.12s,
    transform 0.08s,
    opacity 0.08s;
}

.canvas-item:hover {
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.35);
}

.canvas-item.is-selected {
  outline-color: #6366f1;
  box-shadow: 0 0 0 5px rgba(99, 102, 241, 0.2);
}

.canvas-item.is-dragging {
  cursor: grabbing;
  opacity: 0.88;
  transform: scale(1.025);
  box-shadow:
    0 10px 32px rgba(0, 0, 0, 0.2),
    0 0 0 3px rgba(99, 102, 241, 0.55) !important;
  transition: none;
}

.item-label {
  color: #fff;
  font-size: 0.78rem;
  font-weight: 600;
  pointer-events: none;
  user-select: none;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  padding: 2px 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}

/* ── resize handle (bottom-right corner) ─────────────────────────────────── */
.resize-handle {
  position: absolute;
  bottom: 5px;
  right: 5px;
  width: 14px;
  height: 14px;
  border-right: 2.5px solid rgba(255, 255, 255, 0.8);
  border-bottom: 2.5px solid rgba(255, 255, 255, 0.8);
  border-radius: 0 0 3px 0;
  cursor: nwse-resize;
  opacity: 0;
  transition: opacity 0.15s;
}

.canvas-item:hover .resize-handle,
.canvas-item.is-selected .resize-handle {
  opacity: 1;
}
</style>
