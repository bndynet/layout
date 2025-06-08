# Layout — Live Demo

This site demonstrates [`@bndynet/layout`](https://www.npmjs.com/package/@bndynet/layout),
a lightweight, headless, **framework-agnostic** layout library.

The library has no UI-framework dependency. These pages are built with
[`@bndynet/vue-site`](https://www.npmjs.com/package/@bndynet/vue-site) and mount the library directly
into the DOM via `mountLayout`, proving it works outside of any specific framework.

Use the sidebar to explore:

- **Grid** — widgets on a 12-column grid (`x / y / w / h`).
- **Flex** — row/column composition (`direction / grow / shrink / basis / order`).
- **Absolute** — free canvas / overlays (`x / y / w / h / z`, `anchor`).
- **Responsive** — width-driven breakpoints with id-based override merging.
- **Nested** — a layout inside a layout item, recursively rendered.
- **Headless** — the pure `computeLayout` output you can apply anywhere.

## Run locally

```bash
pnpm install
pnpm dev:demo      # from the repo root
# or, from apps/demo:
pnpm dev
```
