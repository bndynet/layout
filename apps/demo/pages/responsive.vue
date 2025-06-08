<script setup lang="ts">
import { resolveBreakpoint, type GridLayout } from '@bndynet/layout';
import { computed, ref } from 'vue';
import CodeBlock from '../components/CodeBlock.vue';
import DemoCanvas from '../components/DemoCanvas.vue';

const layout: GridLayout = {
  type: 'grid',
  cols: 12,
  rowHeight: 40,
  gap: 12,
  padding: 8,
  items: [
    { id: 'revenue', x: 0, y: 0, w: 6, h: 4 },
    { id: 'traffic', x: 6, y: 0, w: 6, h: 4 },
    { id: 'table', x: 0, y: 4, w: 12, h: 8 },
  ],
  responsive: {
    breakpoints: { lg: 1200, md: 900, sm: 600, xs: 0 },
    layouts: {
      sm: {
        cols: 4,
        items: [
          { id: 'revenue', x: 0, y: 0, w: 4, h: 4 },
          { id: 'traffic', x: 0, y: 4, w: 4, h: 4 },
          { id: 'table', x: 0, y: 8, w: 4, h: 8 },
        ],
      },
    },
  },
};

const width = ref(1000);
const breakpoint = computed(() =>
  resolveBreakpoint(width.value, layout.responsive!.breakpoints!),
);
const labels = { revenue: 'Revenue', traffic: 'Traffic', table: 'Table' };

const code = `import { mountLayout, type GridLayout } from '@bndynet/layout';

const layout: GridLayout = {
  type: 'grid',
  cols: 12,
  rowHeight: 40,
  gap: 12,
  padding: 8,
  items: [
    { id: 'revenue', x: 0, y: 0, w: 6, h: 4 },
    { id: 'traffic', x: 6, y: 0, w: 6, h: 4 },
    { id: 'table', x: 0, y: 4, w: 12, h: 8 },
  ],
  responsive: {
    breakpoints: { lg: 1200, md: 900, sm: 600, xs: 0 },
    layouts: {
      // Below 600px: items are merged by id onto the base layout.
      sm: {
        cols: 4,
        items: [
          { id: 'revenue', x: 0, y: 0, w: 4, h: 4 },
          { id: 'traffic', x: 0, y: 4, w: 4, h: 4 },
          { id: 'table', x: 0, y: 8, w: 4, h: 8 },
        ],
      },
    },
  },
};

// The container is measured via ResizeObserver; the active breakpoint
// is resolved automatically as the element resizes.
mountLayout(document.getElementById('app')!, { layout });`;
</script>

<template>
  <div class="page">
    <h1>Responsive layout</h1>
    <p>
      Drag the slider to resize the canvas. The library measures the container via
      <code>ResizeObserver</code>, resolves the active breakpoint, and merges the matching override
      by item <code>id</code>. Below <code>600px</code> the <code>sm</code> override stacks the
      widgets into 4 columns.
    </p>
    <div class="controls">
      <input type="range" min="320" max="1280" step="10" v-model.number="width" />
      <span class="badge">{{ width }}px &middot; breakpoint: <strong>{{ breakpoint }}</strong></span>
    </div>
    <div class="frame" :style="{ width: width + 'px' }">
      <DemoCanvas :layout="layout" :labels="labels" />
    </div>
    <CodeBlock :code="code" />
  </div>
</template>

<style scoped>
.page {
  max-width: 100%;
}
.page h1 {
  margin-bottom: 0.25rem;
}
.page p {
  margin-bottom: 0.75rem;
  opacity: 0.8;
}
.controls {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}
.controls input[type='range'] {
  flex: 1;
  max-width: 420px;
}
.badge {
  font-size: 0.9rem;
  white-space: nowrap;
}
.frame {
  max-width: 100%;
  transition: width 0.15s ease;
}
</style>
