<script setup lang="ts">
import { computeLayout, type GridLayout } from '@bndynet/layout';
import { computed, ref } from 'vue';
import CodeBlock from '../components/CodeBlock.vue';

const layout: GridLayout = {
  type: 'grid',
  cols: 12,
  rowHeight: 40,
  gap: 12,
  padding: 8,
  items: [
    { id: 'revenue', x: 0, y: 0, w: 6, h: 4 },
    { id: 'traffic', x: 6, y: 0, w: 6, h: 4 },
  ],
};

const width = ref(800);
const result = computed(() => computeLayout(layout, { width: width.value }));
const json = computed(() => JSON.stringify(result.value, null, 2));

const code = `import { computeLayout, createLayoutController } from '@bndynet/layout';

// 1) Pure, one-shot computation (SSR-safe).
const { containerStyle, itemStyles, rects } = computeLayout(layout, { width: 800 });

// 2) Live container: wires up ResizeObserver and recomputes on resize.
const controller = createLayoutController(el, layout, {
  onChange: (result) => {
    // re-render with result.containerStyle / result.itemStyles
  },
});

controller.getContainerProps();        // { style }
controller.getItemProps('revenue');    // { style }
controller.update(nextLayout);
controller.setContext({ breakpoint: 'sm' });
controller.destroy();`;
</script>

<template>
  <div class="page">
    <h1>Headless usage</h1>
    <p>
      The engines are pure functions. <code>computeLayout(layout, context)</code> returns
      <code>containerStyle</code>, <code>itemStyles</code> and pixel <code>rects</code> that you can
      apply with any framework or vanilla DOM. For live containers,
      <code>createLayoutController(el, layout)</code> wires up <code>ResizeObserver</code> and exposes
      <code>getContainerProps()</code> / <code>getItemProps(id)</code>.
    </p>
    <div class="controls">
      <label>width: {{ width }}px</label>
      <input type="range" min="320" max="1280" step="10" v-model.number="width" />
    </div>
    <CodeBlock :code="code" />
    <h2>computeLayout output</h2>
    <pre class="output">{{ json }}</pre>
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
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}
.controls input[type='range'] {
  flex: 1;
  max-width: 420px;
}
.output {
  background: rgba(127, 127, 127, 0.1);
  border-radius: 8px;
  padding: 12px;
  overflow: auto;
  font-size: 0.85rem;
  max-height: 480px;
}
</style>
