import { computeLayout } from '../core/computeLayout';
import type { EngineRegistry } from '../core/registry';
import type { CSSProperties, Layout, LayoutContext, LayoutResult } from '../core/types';

/** Props for the layout container element. */
export interface ContainerProps {
  style: CSSProperties;
}

/** Props for a single layout item element. */
export interface ItemProps {
  style: CSSProperties;
}

/** Options for {@link createLayoutController}. */
export interface LayoutControllerOptions {
  /** Engine registry used to resolve layout engines. Defaults to the built-ins. */
  registry?: EngineRegistry;
  /**
   * Context overrides. An explicit `width` wins over the measured element
   * width, which is useful for SSR or controlled rendering.
   */
  context?: Partial<LayoutContext>;
  /** Called whenever the computed result changes. */
  onChange?: (result: LayoutResult, resolvedLayout: Layout) => void;
}

/**
 * A framework-neutral, SSR-safe layout controller.
 *
 * It measures the target element via `ResizeObserver` (when available),
 * recomputes the layout on resize, and exposes prop getters that any framework
 * can spread onto its elements. This is the headless equivalent of a
 * `useLayout` hook.
 */
export interface LayoutController {
  /** The current responsive-resolved layout. */
  readonly resolvedLayout: Layout;
  /** The current computed result. */
  readonly result: LayoutResult;
  /** Props (style) for the container element. */
  getContainerProps(): ContainerProps;
  /** Props (style) for the item element with the given id. */
  getItemProps(id: string): ItemProps;
  /** Replace the layout and recompute. */
  update(layout: Layout): void;
  /** Patch the context overrides (e.g. force a width or breakpoint). */
  setContext(context: Partial<LayoutContext>): void;
  /** Subscribe to changes; returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
  /** Stop observing and release resources. */
  destroy(): void;
}

const hasResizeObserver = (): boolean =>
  typeof window !== 'undefined' && typeof window.ResizeObserver !== 'undefined';

export function createLayoutController(
  target: HTMLElement | null,
  layout: Layout,
  options: LayoutControllerOptions = {},
): LayoutController {
  let currentLayout = layout;
  let contextOverride: Partial<LayoutContext> = { ...options.context };
  let measuredWidth =
    target && typeof target.clientWidth === 'number' ? target.clientWidth : 0;
  let measuredHeight =
    target && typeof target.clientHeight === 'number' ? target.clientHeight : undefined;

  const listeners = new Set<() => void>();
  let resolvedLayout: Layout = currentLayout;
  let result: LayoutResult = { containerStyle: {}, itemStyles: {} };

  const buildContext = (): LayoutContext => {
    const width = contextOverride.width ?? measuredWidth;
    const height = contextOverride.height ?? measuredHeight;
    const ctx: LayoutContext = { width };
    if (height !== undefined) ctx.height = height;
    if (contextOverride.breakpoint !== undefined) ctx.breakpoint = contextOverride.breakpoint;
    return ctx;
  };

  const recompute = (): void => {
    const context = buildContext();
    resolvedLayout = currentLayout;
    const opts = options.registry ? { registry: options.registry } : {};
    result = computeLayout(currentLayout, context, opts);
    for (const listener of listeners) listener();
    options.onChange?.(result, resolvedLayout);
  };

  let observer: ResizeObserver | null = null;
  if (target && hasResizeObserver()) {
    observer = new window.ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const box = entry.contentRect;
      measuredWidth = box.width;
      measuredHeight = box.height;
      recompute();
    });
    observer.observe(target);
  }

  recompute();

  return {
    get resolvedLayout() {
      return resolvedLayout;
    },
    get result() {
      return result;
    },
    getContainerProps() {
      return { style: result.containerStyle };
    },
    getItemProps(id: string) {
      return { style: result.itemStyles[id] ?? {} };
    },
    update(next: Layout) {
      currentLayout = next;
      recompute();
    },
    setContext(context: Partial<LayoutContext>) {
      contextOverride = { ...contextOverride, ...context };
      recompute();
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    destroy() {
      observer?.disconnect();
      observer = null;
      listeners.clear();
    },
  };
}
