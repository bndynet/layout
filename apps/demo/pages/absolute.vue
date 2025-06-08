<script setup lang="ts">
import type { AbsoluteLayout } from '@bndynet/layout';
import CodeBlock from '../components/CodeBlock.vue';
import DemoCanvas from '../components/DemoCanvas.vue';

const layout: AbsoluteLayout = {
  type: 'absolute',
  coordinate: 'px',
  items: [
    { id: 'tl', x: 16, y: 16, w: 160, h: 80, anchor: 'top-left' },
    { id: 'center', x: '50%', y: '50%', w: 160, h: 90, anchor: 'center', z: 2 },
    { id: 'br', x: 16, y: 16, w: 140, h: 70, anchor: 'bottom-right' },
  ],
};

const labels = { tl: 'top-left', center: 'center (50%, 50%)', br: 'bottom-right' };

const code = `import { mountLayout, type AbsoluteLayout } from '@bndynet/layout';

const layout: AbsoluteLayout = {
  type: 'absolute',
  coordinate: 'px', // 'px' | 'percent'
  items: [
    { id: 'tl', x: 16, y: 16, w: 160, h: 80, anchor: 'top-left' },
    { id: 'center', x: '50%', y: '50%', w: 160, h: 90, anchor: 'center', z: 2 },
    { id: 'br', x: 16, y: 16, w: 140, h: 70, anchor: 'bottom-right' },
  ],
};

mountLayout(document.getElementById('app')!, {
  layout,
  content: { tl: 'top-left', center: 'center (50%, 50%)', br: 'bottom-right' },
});`;
</script>

<template>
  <div class="page">
    <h1>Absolute layout</h1>
    <p>
      Free canvas / overlay positioning with <code>x / y / w / h / z</code> and
      <code>anchor</code>. The center card uses percentage coordinates with a
      <code>translate(-50%, -50%)</code> anchor; the bottom-right card is offset from
      <code>right / bottom</code>.
    </p>
    <DemoCanvas :layout="layout" :labels="labels" :height="360" />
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
