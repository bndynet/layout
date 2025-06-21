<script setup lang="ts">
import {
  mountLayout,
  type Layout,
  type LayoutItem,
  type MountHandle,
} from '@bndynet/layout';
import { onBeforeUnmount, ref, watch } from 'vue';

const props = defineProps<{
  /** Raw metadata JSON string to render via the real layout engine. */
  json: string;
}>();

const host = ref<HTMLDivElement | null>(null);
const error = ref<string | null>(null);
let handle: MountHandle | null = null;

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

// `mountLayout`'s renderItem receives only the item, so we keep a per-render
// counter to vary card colours.
let colorSeq = 0;

function renderItem(item: LayoutItem): HTMLElement {
  const card = document.createElement('div');
  card.className = 'preview-card';
  card.style.background = ITEM_COLORS[colorSeq++ % ITEM_COLORS.length];
  card.textContent = item.id;
  return card;
}

function render(): void {
  if (!host.value) return;

  let layout: Layout;
  try {
    layout = JSON.parse(props.json) as Layout;
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Invalid JSON';
    handle?.destroy();
    handle = null;
    return;
  }

  try {
    handle?.destroy();
    colorSeq = 0;
    handle = mountLayout(host.value, { layout, renderItem });
    error.value = null;
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to render layout';
    handle?.destroy();
    handle = null;
  }
}

watch(() => props.json, render, { immediate: false });

// `host` only exists once the surrounding modal is shown, so render after mount.
watch(host, (el) => {
  if (el) render();
});

onBeforeUnmount(() => {
  handle?.destroy();
  handle = null;
});
</script>

<template>
  <div class="preview-pane">
    <div v-if="error" class="preview-error">
      <span class="preview-error-title">Invalid metadata</span>
      <span class="preview-error-msg">{{ error }}</span>
    </div>
    <div ref="host" class="preview-host" :class="{ 'is-hidden': !!error }"></div>
  </div>
</template>

<style>
.preview-pane {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: auto;
  box-sizing: border-box;
  padding: 16px;
  background:
    repeating-conic-gradient(
        rgba(127, 127, 127, 0.06) 0% 25%,
        transparent 0% 50%
      )
      0 0 / 20px 20px;
}

.preview-host {
  width: 100%;
}

.preview-host.is-hidden {
  display: none;
}

.preview-card {
  width: 100%;
  height: 100%;
  min-height: 48px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.82rem;
  color: #fff;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
}

.preview-error {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  border: 1px solid rgba(239, 68, 68, 0.4);
  border-radius: 8px;
  background: rgba(239, 68, 68, 0.08);
}

.preview-error-title {
  font-weight: 600;
  font-size: 0.82rem;
  color: #ef4444;
}

.preview-error-msg {
  font-size: 0.78rem;
  font-family: 'JetBrains Mono', 'Fira Code', ui-monospace, monospace;
  color: var(--color-text-2, #71717a);
  word-break: break-word;
}
</style>
