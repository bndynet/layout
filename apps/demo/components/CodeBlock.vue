<script setup lang="ts">
import hljs from 'highlight.js/lib/core';
import typescript from 'highlight.js/lib/languages/typescript';
import { computed } from 'vue';

if (!hljs.getLanguage('typescript')) {
  hljs.registerLanguage('typescript', typescript);
}

const props = withDefaults(
  defineProps<{ code: string; language?: string; title?: string }>(),
  { language: 'typescript', title: 'Example code' },
);

// highlight.js escapes the input, so the rendered markup is safe to bind.
const highlighted = computed(
  () => hljs.highlight(props.code.trim(), { language: props.language }).value,
);
</script>

<template>
  <details class="code-block" open>
    <summary>{{ title }}</summary>
    <pre><code class="hljs" :class="`language-${language}`" v-html="highlighted"></code></pre>
  </details>
</template>

<style scoped>
.code-block {
  margin-top: 1rem;
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: 8px;
  overflow: hidden;
}
.code-block > summary {
  cursor: pointer;
  padding: 8px 12px;
  font-weight: 600;
  user-select: none;
  background: var(--color-bg-soft, rgba(127, 127, 127, 0.06));
}
.code-block pre {
  margin: 0;
}
.code-block pre code.hljs {
  display: block;
  padding: 14px 16px;
  overflow: auto;
  font-size: 0.85rem;
  line-height: 1.5;
}
</style>
