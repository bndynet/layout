import type { EngineRegistry } from '../core/registry';
import type { CSSProperties, Layout, LayoutContext, LayoutItem } from '../core/types';
import { createLayoutController, type LayoutController } from './controller';

/** A renderable value for an item: an element, a text string, or a factory. */
export type ItemContent =
  | HTMLElement
  | string
  | ((item: LayoutItem) => HTMLElement | string | null | undefined);

/** Options for {@link mountLayout}. */
export interface MountOptions {
  layout: Layout;
  /** Per-id content, resolved before {@link MountOptions.renderItem}. */
  content?: Record<string, ItemContent>;
  /** Fallback content factory used when `content[id]` is absent. */
  renderItem?: (item: LayoutItem) => HTMLElement | string | null | undefined;
  /** Called whenever the resolved layout changes. */
  onLayoutChange?: (layout: Layout) => void;
  /** Engine registry. Defaults to the built-ins. */
  registry?: EngineRegistry;
  /** Context overrides (e.g. forced width/breakpoint). */
  context?: Partial<LayoutContext>;
}

/** Handle returned by {@link mountLayout}. */
export interface MountHandle {
  /** Replace the layout and re-render. */
  update(layout: Layout): void;
  /** The underlying headless controller. */
  readonly controller: LayoutController;
  /** Tear down listeners, observers and created DOM. */
  destroy(): void;
}

function assertDom(): void {
  if (typeof document === 'undefined') {
    throw new Error(
      'mountLayout requires a DOM. It must run in a browser-like ' +
        'environment (document is undefined). For SSR, render on the client instead.',
    );
  }
}

function applyStyle(el: HTMLElement, style: CSSProperties): void {
  el.removeAttribute('style');
  Object.assign(el.style, style as Record<string, string>);
}

/**
 * Mount a layout into a container element and keep it in sync with size and
 * responsive changes.
 *
 * Content resolution order, per item:
 * 1. `item.layout` -> render a nested layout recursively;
 * 2. `content[item.id]`;
 * 3. `renderItem(item)`;
 * 4. nothing.
 *
 * Strings are inserted as text (not HTML) to avoid injection.
 */
export function mountLayout(el: HTMLElement, options: MountOptions): MountHandle {
  assertDom();

  const itemEls = new Map<string, HTMLElement>();
  const nestedHandles: MountHandle[] = [];
  let built = false;

  const controller = createLayoutController(el, options.layout, {
    ...(options.registry ? { registry: options.registry } : {}),
    ...(options.context ? { context: options.context } : {}),
    onChange: (_result, resolvedLayout) => {
      if (built) applyStyles();
      options.onLayoutChange?.(resolvedLayout);
    },
  });

  function appendContent(
    parent: HTMLElement,
    value: HTMLElement | string | null | undefined,
  ): void {
    if (value == null) return;
    if (typeof value === 'string') {
      parent.appendChild(document.createTextNode(value));
    } else {
      parent.appendChild(value);
    }
  }

  function resolveContent(parent: HTMLElement, item: LayoutItem): void {
    if (item.layout) {
      const childContainer = document.createElement('div');
      childContainer.style.width = '100%';
      childContainer.style.height = '100%';
      parent.appendChild(childContainer);
      const handle = mountLayout(childContainer, {
        layout: item.layout,
        ...(options.content ? { content: options.content } : {}),
        ...(options.renderItem ? { renderItem: options.renderItem } : {}),
        ...(options.registry ? { registry: options.registry } : {}),
      });
      nestedHandles.push(handle);
      return;
    }

    const fromContent = options.content?.[item.id];
    if (fromContent !== undefined) {
      appendContent(parent, typeof fromContent === 'function' ? fromContent(item) : fromContent);
      return;
    }

    if (options.renderItem) {
      appendContent(parent, options.renderItem(item));
    }
  }

  function clearItems(): void {
    for (const handle of nestedHandles.splice(0)) handle.destroy();
    for (const itemEl of itemEls.values()) itemEl.remove();
    itemEls.clear();
  }

  function buildItems(): void {
    clearItems();
    for (const item of controller.resolvedLayout.items) {
      const itemEl = document.createElement('div');
      itemEl.setAttribute('data-layout-id', item.id);
      el.appendChild(itemEl);
      itemEls.set(item.id, itemEl);
      if (!item.hidden) resolveContent(itemEl, item);
    }
  }

  function applyStyles(): void {
    applyStyle(el, controller.getContainerProps().style);
    for (const [id, itemEl] of itemEls) {
      applyStyle(itemEl, controller.getItemProps(id).style);
    }
  }

  buildItems();
  built = true;
  applyStyles();

  return {
    controller,
    update(layout: Layout) {
      controller.update(layout);
      buildItems();
      applyStyles();
    },
    destroy() {
      controller.destroy();
      clearItems();
    },
  };
}
