<script setup lang="ts">
import { computeLayout, type AbsoluteItem, type CSSProperties, type Layout } from '@bndynet/layout';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps<{
  layout: Layout;
  selectedId: string | null;
}>();

const emit = defineEmits<{
  select: [id: string | null];
}>();

const wrapperRef = ref<HTMLDivElement | null>(null);
const containerWidth = ref(600);
let ro: ResizeObserver | null = null;

const result = computed(() => {
  try {
    return computeLayout(props.layout, { width: containerWidth.value });
  } catch {
    return { containerStyle: {} as CSSProperties, itemStyles: {} as Record<string, CSSProperties> };
  }
});

/** Ensure the canvas has enough height for all layout types. */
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
  // grid: height is computed by the engine
  return { width: '100%', boxSizing: 'border-box', minHeight: '120px', ...base };
});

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
  <div class="canvas-frame">
    <div
      ref="wrapperRef"
      :style="canvasStyle"
      @click.self="emit('select', null)"
    >
      <div
        v-for="(item, index) in layout.items"
        :key="item.id"
        class="canvas-item"
        :class="{ 'is-selected': item.id === selectedId }"
        :style="{
          ...result.itemStyles[item.id],
          background: ITEM_COLORS[index % ITEM_COLORS.length],
        }"
        @click.stop="emit('select', item.id)"
      >
        <span class="item-label">{{ item.id }}</span>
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

.canvas-item {
  box-sizing: border-box;
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  cursor: pointer;
  transition:
    box-shadow 0.15s,
    outline 0.15s;
  outline: 2.5px solid transparent;
  outline-offset: 2px;
}

.canvas-item:hover {
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.35);
}

.canvas-item.is-selected {
  outline-color: #6366f1;
  box-shadow: 0 0 0 5px rgba(99, 102, 241, 0.2);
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
</style>
