import { defineConfig } from '@bndynet/vue-site';

export default defineConfig({
  title: 'Layout',
  nav: [
    { label: 'Home', icon: 'home', page: () => import('../../README.md?raw') },
    { label: 'Grid', icon: 'layout-grid', page: () => import('./pages/grid.vue') },
    { label: 'Flex', icon: 'columns-3', page: () => import('./pages/flex.vue') },
    { label: 'Absolute', icon: 'move', page: () => import('./pages/absolute.vue') },
    {
      label: 'Responsive',
      icon: 'monitor-smartphone',
      page: () => import('./pages/responsive.vue'),
    },
    { label: 'Nested', icon: 'layers', page: () => import('./pages/nested.vue') },
    { label: 'Headless', icon: 'code', page: () => import('./pages/headless.vue') },
    { label: 'Designer', icon: 'pencil-ruler', page: () => import('./pages/designer.vue') },
  ],
  env: {
    watchPackages: [
      {
        name: '@bndynet/layout',
        entryPath: '../../packages/layout/src/index.ts',
      },
    ],
  },
});
