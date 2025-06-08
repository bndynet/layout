<script setup lang="ts">
import type { GridLayout } from '@bndynet/layout';
import CodeBlock from '../components/CodeBlock.vue';
import DemoCanvas from '../components/DemoCanvas.vue';

const layout: GridLayout = {
  type: 'grid',
  cols: 12,
  rowHeight: 48,
  gap: 12,
  padding: 8,
  items: [
    {
      id: 'header',
      x: 0,
      y: 0,
      w: 12,
      h: 2,
      layout: {
        type: 'flex',
        direction: 'row',
        gap: 12,
        align: 'stretch',
        items: [
          { id: 'a', grow: 1 },
          { id: 'b', grow: 1 },
          { id: 'c', grow: 1 },
        ],
      },
    },
    { id: 'sidebar', x: 0, y: 2, w: 3, h: 6 },
    { id: 'main', x: 3, y: 2, w: 9, h: 6 },
  ],
};

const labels = {
  a: 'KPI A',
  b: 'KPI B',
  c: 'KPI C',
  sidebar: 'Sidebar',
  main: 'Main (grid > flex)',
};

const code = `import { mountLayout, type GridLayout } from '@bndynet/layout';

const layout: GridLayout = {
  type: 'grid',
  cols: 12,
  rowHeight: 48,
  gap: 12,
  padding: 8,
  items: [
    {
      id: 'header',
      x: 0, y: 0, w: 12, h: 2,
      // A grid item can host its own layout; it is rendered recursively.
      layout: {
        type: 'flex',
        direction: 'row',
        gap: 12,
        align: 'stretch',
        items: [
          { id: 'a', grow: 1 },
          { id: 'b', grow: 1 },
          { id: 'c', grow: 1 },
        ],
      },
    },
    { id: 'sidebar', x: 0, y: 2, w: 3, h: 6 },
    { id: 'main', x: 3, y: 2, w: 9, h: 6 },
  ],
};

mountLayout(document.getElementById('app')!, {
  layout,
  content: {
    a: 'KPI A', b: 'KPI B', c: 'KPI C',
    sidebar: 'Sidebar', main: 'Main (grid > flex)',
  },
});`;
</script>

<template>
  <div class="page">
    <h1>Nested layout</h1>
    <p>
      Any item can host its own <code>layout</code>. Here a grid row contains a nested flex layout of
      three KPI cards. The renderer recurses automatically.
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
