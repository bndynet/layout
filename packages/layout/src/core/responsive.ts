import type { BreakpointName, Layout, LayoutContext, LayoutItem } from './types';

/**
 * Default breakpoint thresholds (min container width, in px).
 *
 * Used when a layout defines `responsive.layouts` but omits
 * `responsive.breakpoints`, so the common case "just works" without repeating
 * threshold definitions. Override per-layout via `responsive.breakpoints`.
 */
export const DEFAULT_BREAKPOINTS: Record<BreakpointName, number> = {
  xs: 0,
  sm: 600,
  md: 900,
  lg: 1200,
  xl: 1536,
};

/**
 * Resolve the active breakpoint for a width.
 *
 * Picks the breakpoint whose threshold is the largest value that is still
 * `<= width`. Example: with `{ lg: 1200, md: 900, sm: 600, xs: 0 }` and a
 * width of `1000`, the result is `"md"`.
 *
 * @returns the breakpoint name, or `undefined` when none qualifies.
 */
export function resolveBreakpoint(
  width: number,
  breakpoints: Record<BreakpointName, number>,
): BreakpointName | undefined {
  let best: BreakpointName | undefined;
  let bestThreshold = Number.NEGATIVE_INFINITY;

  for (const [name, threshold] of Object.entries(breakpoints)) {
    if (threshold <= width && threshold > bestThreshold) {
      best = name;
      bestThreshold = threshold;
    }
  }

  return best;
}

/** Merge override items into base items, matching by `id`. */
function mergeItems(baseItems: LayoutItem[], overrideItems: LayoutItem[]): LayoutItem[] {
  const overrideMap = new Map(overrideItems.map((item) => [item.id, item]));
  const baseIds = new Set(baseItems.map((item) => item.id));

  const merged: LayoutItem[] = baseItems.map((item) => {
    const override = overrideMap.get(item.id);
    return override ? ({ ...item, ...override } as LayoutItem) : item;
  });

  for (const item of overrideItems) {
    if (!baseIds.has(item.id)) merged.push(item);
  }

  return merged;
}

/** Shallow-merge a breakpoint override onto a base layout (items merged by id). */
function mergeLayout(base: Layout, override: Partial<Layout>): Layout {
  const overrideItems = override.items as LayoutItem[] | undefined;
  const merged = {
    ...base,
    ...override,
    // The engine type is structural and must never be overridden.
    type: base.type,
    items: overrideItems ? mergeItems(base.items, overrideItems) : base.items,
  };
  return merged as Layout;
}

/**
 * Resolve the effective layout for the current context.
 *
 * - If `context.breakpoint` is set, it wins.
 * - Otherwise the breakpoint is derived from `context.width` against
 *   `layout.responsive.breakpoints`, falling back to {@link DEFAULT_BREAKPOINTS}
 *   when none are provided.
 * - When a matching `layout.responsive.layouts[bp]` override exists, it is
 *   merged onto the base layout (top-level fields overridden; items merged by
 *   `id` so non-overridden items are preserved).
 *
 * Layouts without a `responsive` config are returned unchanged.
 */
export function resolveResponsiveLayout(
  layout: Layout,
  context: LayoutContext,
): Layout {
  const responsive = layout.responsive;

  let breakpoint = context.breakpoint;
  if (!breakpoint) {
    const breakpoints = responsive?.breakpoints ?? DEFAULT_BREAKPOINTS;
    breakpoint = resolveBreakpoint(context.width, breakpoints);
  }

  if (!breakpoint) return layout;

  const override = responsive?.layouts?.[breakpoint];
  if (!override) return layout;

  return mergeLayout(layout, override);
}
