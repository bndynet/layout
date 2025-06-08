import { defaultRegistry, EngineRegistry } from './registry';
import { resolveResponsiveLayout } from './responsive';
import type { Layout, LayoutContext, LayoutResult } from './types';

/** Options for {@link computeLayout}. */
export interface ComputeLayoutOptions {
  /** Engine registry to resolve the layout engine. Defaults to the built-ins. */
  registry?: EngineRegistry;
  /** Skip responsive resolution and compute the layout as-is. */
  skipResponsive?: boolean;
}

/**
 * Compute the styles for a layout in a given context.
 *
 * Pipeline: resolve responsive override -> resolve engine -> normalize ->
 * compute. Throws a clear error for an unknown layout type.
 */
export function computeLayout(
  layout: Layout,
  context: LayoutContext,
  options: ComputeLayoutOptions = {},
): LayoutResult {
  const registry = options.registry ?? defaultRegistry;
  const resolved = options.skipResponsive ? layout : resolveResponsiveLayout(layout, context);
  const engine = registry.get(resolved.type);
  const normalized = engine.normalize(resolved);
  return engine.compute(normalized, context);
}
