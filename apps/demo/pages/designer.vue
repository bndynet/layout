<script setup lang="ts">
import type {
  AbsoluteItem,
  AbsoluteLayout,
  FlexItem,
  FlexLayout,
  GridItem,
  GridLayout,
  Layout,
  LayoutItem,
  LayoutType,
} from '@bndynet/layout';
import { computed, reactive, ref, watch } from 'vue';
import DesignerCanvas from '../components/designer/DesignerCanvas.vue';
import DesignerPreview from '../components/designer/DesignerPreview.vue';

// ─── reactive state ───────────────────────────────────────────────────────────

const layoutType = ref<LayoutType>('grid');
const selectedId = ref<string | null>(null);
const showJson = ref(false);
const copied = ref(false);
let itemSeq = ref(2);

// preview modal
const showPreview = ref(false);
const previewJson = ref('');
const previewSynced = ref(true);

// grid
const gridConfig = reactive({ cols: 12, rowHeight: 40, gap: 8, padding: 8 });
const gridItems = reactive<GridItem[]>([
  { id: 'item-1', x: 0, y: 0, w: 6, h: 3 },
  { id: 'item-2', x: 6, y: 0, w: 6, h: 3 },
]);

// flex
const flexConfig = reactive({
  direction: 'row' as FlexLayout['direction'],
  wrap: false,
  align: 'stretch' as FlexLayout['align'],
  justify: 'start' as FlexLayout['justify'],
  gap: 8,
  padding: 8,
});
const flexItems = reactive<FlexItem[]>([
  { id: 'item-1', grow: 1 },
  { id: 'item-2', grow: 1 },
]);

// absolute
const absoluteConfig = reactive({
  coordinate: 'px' as AbsoluteLayout['coordinate'],
  padding: 8,
});
const absoluteItems = reactive<AbsoluteItem[]>([
  { id: 'item-1', x: 16, y: 16, w: 160, h: 80, anchor: 'top-left' },
  { id: 'item-2', x: 16, y: 120, w: 160, h: 80, anchor: 'top-left' },
]);

// ─── computed ─────────────────────────────────────────────────────────────────

const layout = computed<Layout>(() => {
  if (layoutType.value === 'grid') return { type: 'grid', ...gridConfig, items: gridItems };
  if (layoutType.value === 'flex') return { type: 'flex', ...flexConfig, items: flexItems };
  return { type: 'absolute', ...absoluteConfig, items: absoluteItems };
});

const currentItems = computed<LayoutItem[]>(() => {
  if (layoutType.value === 'grid') return gridItems;
  if (layoutType.value === 'flex') return flexItems;
  return absoluteItems;
});

const selectedItem = computed<LayoutItem | null>(() => {
  if (!selectedId.value) return null;
  return currentItems.value.find((i) => i.id === selectedId.value) ?? null;
});

const selectedGridItem = computed(() =>
  layoutType.value === 'grid'
    ? gridItems.find((i) => i.id === selectedId.value) ?? null
    : null,
);
const selectedFlexItem = computed(() =>
  layoutType.value === 'flex'
    ? flexItems.find((i) => i.id === selectedId.value) ?? null
    : null,
);
const selectedAbsoluteItem = computed(() =>
  layoutType.value === 'absolute'
    ? absoluteItems.find((i) => i.id === selectedId.value) ?? null
    : null,
);

const jsonOutput = computed(() => JSON.stringify(layout.value, null, 2));

// ─── actions ──────────────────────────────────────────────────────────────────

function switchType(type: LayoutType) {
  layoutType.value = type;
  selectedId.value = null;
  showJson.value = false;
  itemSeq.value = 2;
  if (type === 'grid') {
    gridItems.splice(0);
    Object.assign(gridConfig, { cols: 12, rowHeight: 40, gap: 8, padding: 8 });
    gridItems.push({ id: 'item-1', x: 0, y: 0, w: 6, h: 3 });
    gridItems.push({ id: 'item-2', x: 6, y: 0, w: 6, h: 3 });
  } else if (type === 'flex') {
    flexItems.splice(0);
    Object.assign(flexConfig, {
      direction: 'row',
      wrap: false,
      align: 'stretch',
      justify: 'start',
      gap: 8,
      padding: 8,
    });
    flexItems.push({ id: 'item-1', grow: 1 });
    flexItems.push({ id: 'item-2', grow: 1 });
  } else {
    absoluteItems.splice(0);
    Object.assign(absoluteConfig, { coordinate: 'px', padding: 8 });
    absoluteItems.push({ id: 'item-1', x: 16, y: 16, w: 160, h: 80, anchor: 'top-left' });
    absoluteItems.push({ id: 'item-2', x: 16, y: 120, w: 160, h: 80, anchor: 'top-left' });
  }
}

function addItem() {
  itemSeq.value++;
  const id = `item-${itemSeq.value}`;
  if (layoutType.value === 'grid') {
    const maxY = gridItems.reduce((m, i) => Math.max(m, i.y + i.h), 0);
    gridItems.push({ id, x: 0, y: maxY, w: 6, h: 3 });
  } else if (layoutType.value === 'flex') {
    flexItems.push({ id, grow: 1 });
  } else {
    const lastY = absoluteItems.length
      ? (absoluteItems[absoluteItems.length - 1].y as number) + 100
      : 16;
    absoluteItems.push({ id, x: 16, y: lastY, w: 160, h: 80, anchor: 'top-left' });
  }
  selectedId.value = id;
}

function deleteItem(id: string) {
  const remove = (arr: { id: string }[]) => {
    const i = arr.findIndex((x) => x.id === id);
    if (i !== -1) arr.splice(i, 1);
  };
  if (layoutType.value === 'grid') remove(gridItems);
  else if (layoutType.value === 'flex') remove(flexItems);
  else remove(absoluteItems);
  if (selectedId.value === id) selectedId.value = null;
}

function updateItemId(newId: string) {
  const trimmed = newId.trim();
  if (!trimmed || trimmed === selectedId.value) return;
  if (currentItems.value.some((i) => i.id === trimmed)) return; // duplicate
  const items = currentItems.value as { id: string }[];
  const item = items.find((i) => i.id === selectedId.value);
  if (item) {
    item.id = trimmed;
    selectedId.value = trimmed;
  }
}

function setNum(
  item: GridItem | FlexItem | AbsoluteItem | null,
  field: string,
  e: Event,
): void {
  if (!item) return;
  const v = Number((e.target as HTMLInputElement).value);
  (item as unknown as Record<string, number>)[field] = v;
}

function setStr(
  item: GridItem | FlexItem | AbsoluteItem | null,
  field: string,
  v: string,
): void {
  if (!item) return;
  (item as unknown as Record<string, string>)[field] = v;
}

function handleSelect(id: string | null) {
  selectedId.value = id;
}

async function copyJson() {
  try {
    await navigator.clipboard.writeText(jsonOutput.value);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1800);
  } catch {
    /* ignore */
  }
}

function openPreview() {
  previewJson.value = jsonOutput.value;
  previewSynced.value = true;
  showPreview.value = true;
}

function onPreviewInput(e: Event) {
  previewJson.value = (e.target as HTMLTextAreaElement).value;
  previewSynced.value = previewJson.value === jsonOutput.value;
}

function resyncPreview() {
  previewJson.value = jsonOutput.value;
  previewSynced.value = true;
}

// Keep the preview in step with the designer while it is mirroring the design.
watch(jsonOutput, (next) => {
  if (showPreview.value && previewSynced.value) previewJson.value = next;
});
</script>

<template>
  <div class="designer">
    <!-- ── Toolbar ─────────────────────────────────────────────────────────── -->
    <div class="toolbar">
      <!-- Type tabs -->
      <div class="type-tabs">
        <button
          v-for="t in (['grid', 'flex', 'absolute'] as LayoutType[])"
          :key="t"
          class="tab-btn"
          :class="{ active: layoutType === t }"
          @click="switchType(t)"
        >
          {{ t }}
        </button>
      </div>

      <div class="divider" />

      <!-- Grid config -->
      <template v-if="layoutType === 'grid'">
        <label class="cfg-field">
          cols
          <input type="number" min="1" max="24" v-model.number="gridConfig.cols" />
        </label>
        <label class="cfg-field">
          rowH
          <input type="number" min="16" v-model.number="gridConfig.rowHeight" />
        </label>
        <label class="cfg-field">
          gap
          <input type="number" min="0" v-model.number="gridConfig.gap" />
        </label>
        <label class="cfg-field">
          pad
          <input type="number" min="0" v-model.number="gridConfig.padding" />
        </label>
      </template>

      <!-- Flex config -->
      <template v-else-if="layoutType === 'flex'">
        <label class="cfg-field">
          direction
          <select v-model="flexConfig.direction">
            <option value="row">row</option>
            <option value="column">column</option>
          </select>
        </label>
        <label class="cfg-field">
          align
          <select v-model="flexConfig.align">
            <option v-for="v in ['start','center','end','stretch']" :key="v" :value="v">{{ v }}</option>
          </select>
        </label>
        <label class="cfg-field">
          justify
          <select v-model="flexConfig.justify">
            <option v-for="v in ['start','center','end','between','around']" :key="v" :value="v">{{ v }}</option>
          </select>
        </label>
        <label class="cfg-field">
          wrap
          <input type="checkbox" v-model="flexConfig.wrap" style="width:auto;margin:0 0 0 4px;" />
        </label>
        <label class="cfg-field">
          gap
          <input type="number" min="0" v-model.number="flexConfig.gap" />
        </label>
        <label class="cfg-field">
          pad
          <input type="number" min="0" v-model.number="flexConfig.padding" />
        </label>
      </template>

      <!-- Absolute config -->
      <template v-else>
        <label class="cfg-field">
          coordinate
          <select v-model="absoluteConfig.coordinate">
            <option value="px">px</option>
            <option value="percent">percent</option>
          </select>
        </label>
        <label class="cfg-field">
          pad
          <input type="number" min="0" v-model.number="absoluteConfig.padding" />
        </label>
      </template>

      <div style="flex:1" />

      <!-- Generate button -->
      <button class="btn-generate" @click="showJson = !showJson">
        {{ showJson ? 'Hide' : '⚡ Generate' }} Metadata
      </button>

      <!-- Preview button -->
      <button class="btn-preview" @click="openPreview">
        ▶ Preview
      </button>
    </div>

    <!-- ── Body ───────────────────────────────────────────────────────────── -->
    <div class="body">
      <!-- Canvas -->
      <div class="canvas-area">
        <DesignerCanvas
          :layout="layout"
          :selected-id="selectedId"
          @select="handleSelect"
        />
      </div>

      <!-- Side panel -->
      <div class="panel">
        <!-- Items list -->
        <div class="panel-section">
          <div class="panel-header">
            <span class="panel-title">Items</span>
            <button class="btn-add" @click="addItem">+ Add Item</button>
          </div>
          <div class="item-list">
            <div
              v-for="item in currentItems"
              :key="item.id"
              class="item-row"
              :class="{ 'is-selected': item.id === selectedId }"
              @click="selectedId = item.id"
            >
              <span class="item-id">{{ item.id }}</span>
              <button
                class="btn-delete"
                title="Delete item"
                @click.stop="deleteItem(item.id)"
              >✕</button>
            </div>
            <div v-if="!currentItems.length" class="empty-hint">
              No items. Click "+ Add Item".
            </div>
          </div>
        </div>

        <!-- Properties -->
        <div class="panel-section" v-if="selectedItem">
          <div class="panel-header">
            <span class="panel-title">Properties</span>
          </div>

          <!-- ID (editable) -->
          <div class="prop-row">
            <label class="prop-label">id</label>
            <input
              class="prop-input full"
              :value="selectedItem.id"
              @blur="updateItemId(($event.target as HTMLInputElement).value)"
              @keydown.enter="($event.target as HTMLInputElement).blur()"
            />
          </div>

          <!-- Grid item fields -->
          <template v-if="layoutType === 'grid' && selectedGridItem">
            <div class="prop-pair">
              <div class="prop-row">
                <label class="prop-label">x</label>
                <input
                  class="prop-input"
                  type="number" min="0"
                  :value="selectedGridItem.x"
                  @input="setNum(selectedGridItem, 'x', $event)"
                />
              </div>
              <div class="prop-row">
                <label class="prop-label">y</label>
                <input
                  class="prop-input"
                  type="number" min="0"
                  :value="selectedGridItem.y"
                  @input="setNum(selectedGridItem, 'y', $event)"
                />
              </div>
            </div>
            <div class="prop-pair">
              <div class="prop-row">
                <label class="prop-label">w</label>
                <input
                  class="prop-input"
                  type="number" min="1"
                  :value="selectedGridItem.w"
                  @input="setNum(selectedGridItem, 'w', $event)"
                />
              </div>
              <div class="prop-row">
                <label class="prop-label">h</label>
                <input
                  class="prop-input"
                  type="number" min="1"
                  :value="selectedGridItem.h"
                  @input="setNum(selectedGridItem, 'h', $event)"
                />
              </div>
            </div>
          </template>

          <!-- Flex item fields -->
          <template v-if="layoutType === 'flex' && selectedFlexItem">
            <div class="prop-row">
              <label class="prop-label">basis</label>
              <input
                class="prop-input full"
                type="number" min="0"
                :value="selectedFlexItem.basis ?? ''"
                placeholder="auto"
                @input="setNum(selectedFlexItem, 'basis', $event)"
              />
            </div>
            <div class="prop-pair">
              <div class="prop-row">
                <label class="prop-label">grow</label>
                <input
                  class="prop-input"
                  type="number" min="0" step="1"
                  :value="selectedFlexItem.grow ?? 0"
                  @input="setNum(selectedFlexItem, 'grow', $event)"
                />
              </div>
              <div class="prop-row">
                <label class="prop-label">shrink</label>
                <input
                  class="prop-input"
                  type="number" min="0" step="1"
                  :value="selectedFlexItem.shrink ?? 1"
                  @input="setNum(selectedFlexItem, 'shrink', $event)"
                />
              </div>
            </div>
            <div class="prop-row">
              <label class="prop-label">order</label>
              <input
                class="prop-input full"
                type="number"
                :value="selectedFlexItem.order ?? 0"
                @input="setNum(selectedFlexItem, 'order', $event)"
              />
            </div>
          </template>

          <!-- Absolute item fields -->
          <template v-if="layoutType === 'absolute' && selectedAbsoluteItem">
            <div class="prop-pair">
              <div class="prop-row">
                <label class="prop-label">x</label>
                <input
                  class="prop-input"
                  :value="selectedAbsoluteItem.x"
                  @input="setNum(selectedAbsoluteItem, 'x', $event)"
                />
              </div>
              <div class="prop-row">
                <label class="prop-label">y</label>
                <input
                  class="prop-input"
                  :value="selectedAbsoluteItem.y"
                  @input="setNum(selectedAbsoluteItem, 'y', $event)"
                />
              </div>
            </div>
            <div class="prop-pair">
              <div class="prop-row">
                <label class="prop-label">w</label>
                <input
                  class="prop-input"
                  :value="selectedAbsoluteItem.w"
                  @input="setNum(selectedAbsoluteItem, 'w', $event)"
                />
              </div>
              <div class="prop-row">
                <label class="prop-label">h</label>
                <input
                  class="prop-input"
                  :value="selectedAbsoluteItem.h"
                  @input="setNum(selectedAbsoluteItem, 'h', $event)"
                />
              </div>
            </div>
            <div class="prop-pair">
              <div class="prop-row">
                <label class="prop-label">z</label>
                <input
                  class="prop-input"
                  type="number"
                  :value="selectedAbsoluteItem.z ?? 0"
                  @input="setNum(selectedAbsoluteItem, 'z', $event)"
                />
              </div>
              <div class="prop-row">
                <label class="prop-label">anchor</label>
                <select
                  class="prop-input"
                  :value="selectedAbsoluteItem.anchor ?? 'top-left'"
                  @change="setStr(selectedAbsoluteItem, 'anchor', ($event.target as HTMLSelectElement).value)"
                >
                  <option value="top-left">top-left</option>
                  <option value="center">center</option>
                  <option value="bottom-right">bottom-right</option>
                </select>
              </div>
            </div>
          </template>
        </div>

        <div class="panel-section panel-empty" v-else-if="currentItems.length">
          <span class="empty-hint">Click an item to edit its properties.</span>
        </div>
      </div>
    </div>

    <!-- ── JSON output ─────────────────────────────────────────────────────── -->
    <div class="json-panel" v-if="showJson">
      <div class="json-header">
        <span class="json-title">Generated Metadata</span>
        <div class="json-actions">
          <button class="btn-copy" @click="copyJson">
            {{ copied ? '✓ Copied' : 'Copy' }}
          </button>
          <button class="btn-close" @click="showJson = false">✕</button>
        </div>
      </div>
      <pre class="json-code">{{ jsonOutput }}</pre>
    </div>

    <!-- ── Preview modal ───────────────────────────────────────────────────── -->
    <div v-if="showPreview" class="preview-overlay" @click.self="showPreview = false">
      <div class="preview-modal">
        <div class="preview-modal-header">
          <span class="preview-modal-title">Preview from Metadata</span>
          <div class="preview-modal-actions">
            <span class="preview-status" :class="{ edited: !previewSynced }">
              {{ previewSynced ? 'In sync with designer' : 'Custom metadata' }}
            </span>
            <button
              v-if="!previewSynced"
              class="btn-resync"
              @click="resyncPreview"
            >
              ⟳ Reset to designer
            </button>
            <button class="btn-close" @click="showPreview = false">✕</button>
          </div>
        </div>

        <div class="preview-modal-body">
          <!-- Metadata input -->
          <div class="preview-input">
            <span class="preview-input-label">Metadata (paste &amp; edit to verify)</span>
            <textarea
              class="preview-textarea"
              spellcheck="false"
              :value="previewJson"
              @input="onPreviewInput"
            ></textarea>
          </div>

          <!-- Rendered output -->
          <div class="preview-output">
            <span class="preview-input-label">Rendered output</span>
            <DesignerPreview :json="previewJson" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ── page shell ─────────────────────────────────────────────────────────────── */
.designer {
  display: flex;
  flex-direction: column;
  flex: 1;
  height: 100%;
  min-height: 0;
  font-size: 0.875rem;
  overflow: hidden;
}

/* ── toolbar ────────────────────────────────────────────────────────────────── */
.toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 16px;
  border-bottom: 1px solid var(--color-border, #d4d4d8);
  background: var(--color-bg, #fff);
  flex-shrink: 0;
}

.type-tabs {
  display: flex;
  border: 1px solid var(--color-border, #d4d4d8);
  border-radius: 8px;
  overflow: hidden;
}

.tab-btn {
  padding: 5px 14px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--color-text-2, #71717a);
  transition: background 0.15s, color 0.15s;
  text-transform: capitalize;
}

.tab-btn:not(:first-child) {
  border-left: 1px solid var(--color-border, #d4d4d8);
}

.tab-btn.active {
  background: #6366f1;
  color: #fff;
}

.tab-btn:not(.active):hover {
  background: var(--color-bg-soft, rgba(127, 127, 127, 0.08));
  color: var(--color-text, #18181b);
}

.divider {
  width: 1px;
  height: 22px;
  background: var(--color-border, #d4d4d8);
}

.cfg-field {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.78rem;
  color: var(--color-text-2, #71717a);
  white-space: nowrap;
}

.cfg-field input,
.cfg-field select {
  height: 26px;
  padding: 0 6px;
  border: 1px solid var(--color-border, #d4d4d8);
  border-radius: 5px;
  background: var(--color-bg, #fff);
  color: var(--color-text, #18181b);
  font-size: 0.8rem;
  outline: none;
  transition: border-color 0.15s;
}

.cfg-field input {
  width: 52px;
}

.cfg-field select {
  width: 84px;
}

.cfg-field input:focus,
.cfg-field select:focus {
  border-color: #6366f1;
}

.btn-generate {
  padding: 6px 14px;
  border: none;
  border-radius: 8px;
  background: #6366f1;
  color: #fff;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
  white-space: nowrap;
}

.btn-generate:hover {
  background: #4f46e5;
}

.btn-preview {
  padding: 6px 14px;
  border: 1px solid #6366f1;
  border-radius: 8px;
  background: transparent;
  color: #6366f1;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
  white-space: nowrap;
}

.btn-preview:hover {
  background: #6366f1;
  color: #fff;
}

/* ── body ───────────────────────────────────────────────────────────────────── */
.body {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.canvas-area {
  flex: 1;
  min-width: 0;
  padding: 16px;
  overflow: auto;
}

/* ── panel ──────────────────────────────────────────────────────────────────── */
.panel {
  width: 256px;
  flex-shrink: 0;
  border-left: 1px solid var(--color-border, #d4d4d8);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  background: var(--color-bg, #fff);
}

.panel-section {
  padding: 12px;
  border-bottom: 1px solid var(--color-border, #d4d4d8);
}

.panel-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.panel-title {
  font-weight: 600;
  font-size: 0.82rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-text-2, #71717a);
}

.btn-add {
  padding: 4px 10px;
  border: 1px solid #6366f1;
  border-radius: 6px;
  background: transparent;
  color: #6366f1;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.btn-add:hover {
  background: #6366f1;
  color: #fff;
}

.item-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
  border-radius: 7px;
  cursor: pointer;
  border: 1.5px solid transparent;
  transition: background 0.12s, border-color 0.12s;
  background: var(--color-bg-soft, rgba(127, 127, 127, 0.05));
}

.item-row:hover {
  background: var(--color-bg-soft, rgba(127, 127, 127, 0.1));
}

.item-row.is-selected {
  border-color: #6366f1;
  background: rgba(99, 102, 241, 0.08);
}

.item-id {
  font-size: 0.82rem;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.btn-delete {
  padding: 1px 5px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--color-text-2, #71717a);
  font-size: 0.72rem;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.12s, color 0.12s;
}

.btn-delete:hover {
  background: rgba(239, 68, 68, 0.12);
  color: #ef4444;
}

.empty-hint {
  font-size: 0.78rem;
  color: var(--color-text-3, #a1a1aa);
  text-align: center;
}

/* ── properties ─────────────────────────────────────────────────────────────── */
.prop-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}

.prop-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.prop-pair .prop-row {
  margin-bottom: 0;
}

.prop-label {
  font-size: 0.75rem;
  color: var(--color-text-2, #71717a);
  white-space: nowrap;
  min-width: 36px;
}

.prop-input {
  height: 28px;
  padding: 0 7px;
  border: 1px solid var(--color-border, #d4d4d8);
  border-radius: 6px;
  background: var(--color-bg, #fff);
  color: var(--color-text, #18181b);
  font-size: 0.8rem;
  outline: none;
  transition: border-color 0.15s;
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
}

.prop-input.full {
  flex: 1;
}

.prop-input:focus {
  border-color: #6366f1;
}

/* ── JSON panel ─────────────────────────────────────────────────────────────── */
.json-panel {
  border-top: 1px solid var(--color-border, #d4d4d8);
  background: var(--color-bg, #fff);
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  max-height: 280px;
}

.json-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  border-bottom: 1px solid var(--color-border, #d4d4d8);
}

.json-title {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-text-2, #71717a);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.json-actions {
  display: flex;
  gap: 8px;
}

.btn-copy {
  padding: 3px 10px;
  border: 1px solid var(--color-border, #d4d4d8);
  border-radius: 5px;
  background: transparent;
  font-size: 0.78rem;
  cursor: pointer;
  color: var(--color-text, #18181b);
  transition: background 0.12s;
}

.btn-copy:hover {
  background: var(--color-bg-soft, rgba(127, 127, 127, 0.1));
}

.btn-close {
  padding: 3px 8px;
  border: none;
  border-radius: 5px;
  background: transparent;
  font-size: 0.82rem;
  cursor: pointer;
  color: var(--color-text-2, #71717a);
  transition: background 0.12s, color 0.12s;
}

.btn-close:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.json-code {
  margin: 0;
  padding: 12px 16px;
  overflow: auto;
  font-size: 0.78rem;
  line-height: 1.6;
  font-family: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, monospace;
  background: var(--color-bg-soft, rgba(127, 127, 127, 0.04));
  color: var(--color-text, #18181b);
  flex: 1;
}

/* ── preview modal ──────────────────────────────────────────────────────────── */
.preview-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: rgba(0, 0, 0, 0.5);
  box-sizing: border-box;
}

.preview-modal {
  display: flex;
  flex-direction: column;
  width: min(1100px, 100%);
  height: min(720px, 100%);
  border-radius: 12px;
  overflow: hidden;
  background: var(--color-bg, #fff);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.35);
}

.preview-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border, #d4d4d8);
  flex-shrink: 0;
}

.preview-modal-title {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--color-text, #18181b);
}

.preview-modal-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.preview-status {
  font-size: 0.74rem;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 20px;
  background: rgba(34, 197, 94, 0.14);
  color: #16a34a;
}

.preview-status.edited {
  background: rgba(245, 158, 11, 0.16);
  color: #d97706;
}

.btn-resync {
  padding: 4px 10px;
  border: 1px solid var(--color-border, #d4d4d8);
  border-radius: 6px;
  background: transparent;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  color: var(--color-text, #18181b);
  transition: background 0.12s;
}

.btn-resync:hover {
  background: var(--color-bg-soft, rgba(127, 127, 127, 0.1));
}

.preview-modal-body {
  display: grid;
  grid-template-columns: 380px 1fr;
  flex: 1;
  min-height: 0;
}

.preview-input,
.preview-output {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}

.preview-input {
  border-right: 1px solid var(--color-border, #d4d4d8);
}

.preview-input-label {
  padding: 8px 14px;
  font-size: 0.74rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-text-2, #71717a);
  border-bottom: 1px solid var(--color-border, #d4d4d8);
  flex-shrink: 0;
}

.preview-textarea {
  flex: 1;
  min-height: 0;
  width: 100%;
  box-sizing: border-box;
  padding: 12px 14px;
  border: none;
  outline: none;
  resize: none;
  font-size: 0.78rem;
  line-height: 1.6;
  font-family: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, monospace;
  background: var(--color-bg-soft, rgba(127, 127, 127, 0.04));
  color: var(--color-text, #18181b);
  tab-size: 2;
}

.preview-output {
  min-height: 0;
}

.preview-output > .preview-pane {
  flex: 1;
}
</style>

<!-- Override the vue-site content container when the designer is active -->
<style>
.site-content-inner:has(.designer) {
  max-width: none !important;
  padding: 0 !important;
  margin: 0 !important;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

/*
 * vue-site wraps the routed page in a `.page-view` element between
 * `.site-content-inner` and the designer. Without stretching it, the height
 * chain breaks and `.designer` (and its `.body`) collapse to content height.
 */
.site-content-inner:has(.designer) > .page-view {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
</style>
