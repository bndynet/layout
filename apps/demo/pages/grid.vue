<script setup lang="ts">
import type { GridLayout } from '@bndynet/layout';
import CodeBlock from '../components/CodeBlock.vue';
import DemoCanvas from '../components/DemoCanvas.vue';

const layout: GridLayout = {
  type: 'grid',
  cols: 12,
  rowHeight: 40,
  gap: 12,
  padding: 8,
  items: [
    { id: 'revenue', x: 0, y: 0, w: 6, h: 3 },
    { id: 'traffic', x: 6, y: 0, w: 6, h: 3 },
    { id: 'table', x: 0, y: 3, w: 12, h: 5 },
  ],
};

const labels = { revenue: 'Revenue', traffic: 'Traffic', table: 'Table (12 cols)' };

const code = `import { mountLayout, type GridLayout } from '@bndynet/layout';

const layout: GridLayout = {
  type: 'grid',
  cols: 12,
  rowHeight: 40,
  gap: 12,
  padding: 8,
  items: [
    { id: 'revenue', x: 0, y: 0, w: 6, h: 3 },
    { id: 'traffic', x: 6, y: 0, w: 6, h: 3 },
    { id: 'table', x: 0, y: 3, w: 12, h: 5 },
  ],
};

mountLayout(document.getElementById('app')!, {
  layout,
  content: { revenue: 'Revenue', traffic: 'Traffic', table: 'Table (12 cols)' },
});`;
</script>

<template>
  <div class="page">
    <h1>Grid layout</h1>
    <p>
      Widgets positioned on a 12-column grid via <code>x / y / w / h</code>. Items are absolutely
      positioned inside a relative container; column width is derived from the measured container
      width, gap and padding.
    </p>
    <DemoCanvas :layout="layout" :labels="labels" />
    <CodeBlock :code="code" />
  </div>
</template>

<style scoped>
.page {
  max-width: 960px;
}
.page h1 {
  margin-bottom: 0.25rem;
}
.page p {
  margin-bottom: 1rem;
  opacity: 0.8;
}
</style>
