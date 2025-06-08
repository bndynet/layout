<script setup lang="ts">
import type { FlexLayout } from '@bndynet/layout';
import { reactive } from 'vue';
import CodeBlock from '../components/CodeBlock.vue';
import DemoCanvas from '../components/DemoCanvas.vue';

const layout = reactive<FlexLayout>({
  type: 'flex',
  direction: 'row',
  wrap: true,
  align: 'stretch',
  justify: 'between',
  gap: 12,
  padding: 8,
  items: [
    { id: 'a', grow: 1, basis: 140 },
    { id: 'b', grow: 2, basis: 140 },
    { id: 'c', grow: 1, basis: 140 },
  ],
});

const labels = { a: 'grow 1', b: 'grow 2', c: 'grow 1' };

const code = `import { mountLayout, type FlexLayout } from '@bndynet/layout';

const layout: FlexLayout = {
  type: 'flex',
  direction: 'row',     // 'row' | 'column'
  wrap: true,
  align: 'stretch',     // start | center | end | stretch
  justify: 'between',   // start | center | end | between | around
  gap: 12,
  padding: 8,
  items: [
    { id: 'a', grow: 1, basis: 140 },
    { id: 'b', grow: 2, basis: 140 },
    { id: 'c', grow: 1, basis: 140 },
  ],
};

mountLayout(document.getElementById('app')!, {
  layout,
  content: { a: 'grow 1', b: 'grow 2', c: 'grow 1' },
});`;
</script>

<template>
  <div class="page">
    <h1>Flex layout</h1>
    <p>
      Horizontal / vertical region composition with <code>direction / grow / shrink / basis /
      order</code>. Toggle direction below to see the same items reflow.
    </p>
    <div class="controls">
      <label>
        direction:
        <select v-model="layout.direction">
          <option value="row">row</option>
          <option value="column">column</option>
        </select>
      </label>
      <label>
        justify:
        <select v-model="layout.justify">
          <option value="start">start</option>
          <option value="center">center</option>
          <option value="end">end</option>
          <option value="between">between</option>
          <option value="around">around</option>
        </select>
      </label>
    </div>
    <DemoCanvas :layout="layout" :labels="labels" :height="layout.direction === 'column' ? 360 : undefined" />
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
  margin-bottom: 0.75rem;
  opacity: 0.8;
}
.controls {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}
.controls select {
  margin-left: 0.25rem;
}
</style>
