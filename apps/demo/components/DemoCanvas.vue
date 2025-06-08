<script setup lang="ts">
import {
  mountLayout,
  type Layout,
  type LayoutItem,
  type MountHandle,
} from '@bndynet/layout';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps<{
  layout: Layout;
  /** Optional id -> label map; defaults to the item id. */
  labels?: Record<string, string>;
  /** Optional fixed pixel height for the canvas (needed for absolute layouts). */
  height?: number;
}>();

const host = ref<HTMLDivElement | null>(null);
let handle: MountHandle | null = null;

function makeCard(label: string): HTMLElement {
  const card = document.createElement('div');
  card.className = 'demo-card';
  card.textContent = label;
  return card;
}

function renderItem(item: LayoutItem): HTMLElement {
  return makeCard(props.labels?.[item.id] ?? item.id);
}

function mount(): void {
  if (!host.value) return;
  handle?.destroy();
  handle = mountLayout(host.value, { layout: props.layout, renderItem });
}

onMounted(mount);

watch(
  () => props.layout,
  () => {
    if (handle) handle.update(props.layout);
    else mount();
  },
  { deep: true },
);

onBeforeUnmount(() => {
  handle?.destroy();
  handle = null;
});
</script>

<template>
  <!--
    The frame owns the visual styling and any fixed height. The inner `host`
    is the library's mount target: `mountLayout` overwrites its inline
    styles on every render, so it must not carry styles we want to keep.
  -->
  <div class="demo-frame" :style="height ? { height: height + 'px' } : undefined">
    <div ref="host" class="demo-mount"></div>
  </div>
</template>

<style>
.demo-frame {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  border: 1px dashed var(--color-border, #d4d4d8);
  border-radius: 10px;
  padding: 10px;
  background: var(--color-bg-soft, rgba(127, 127, 127, 0.06));
}

.demo-mount {
  width: 100%;
  height: 100%;
}

.demo-card {
  width: 100%;
  height: 100%;
  min-height: 56px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  border-radius: 8px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
}
</style>
