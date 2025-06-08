import type { Properties } from 'csstype';

/**
 * Framework-neutral CSS properties type.
 *
 * Backed by `csstype` (the same type React and Vue use internally) so the
 * library stays fully type-safe without depending on any UI framework.
 * Values accept `string | number` to allow numeric pixel shorthands.
 */
export type CSSProperties = Properties<string | number>;

/** Supported layout engine kinds. */
export type LayoutType = 'grid' | 'flex' | 'absolute';

/** Name of a responsive breakpoint (e.g. `lg`, `md`, `sm`, `xs`). */
export type BreakpointName = string;

/** A size value: a raw number (interpreted as pixels) or a CSS string. */
export type Size = number | string;

/** A gap value: a single number, or `[horizontal, vertical]`. */
export type Gap = number | [number, number];

/** Runtime context used to compute a layout. */
export interface LayoutContext {
  /** Container width in pixels. */
  width: number;
  /** Container height in pixels, when known. */
  height?: number;
  /** Explicit breakpoint override. Wins over width-based resolution. */
  breakpoint?: BreakpointName;
}

/** A computed rectangle in pixels. */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Fields shared by every layout item, regardless of engine. */
export interface BaseLayoutItem {
  id: string;
  hidden?: boolean;
  /** Reserved for future drag/resize support. Currently inert. */
  lock?: boolean;
  minW?: number;
  minH?: number;
  maxW?: number;
  maxH?: number;
  /** Extra inline styles merged onto the item's computed style. */
  style?: CSSProperties;
  meta?: Record<string, unknown>;
  /** Optional nested layout rendered inside this item. */
  layout?: Layout;
}

/** Fields shared by every layout, regardless of engine. */
export interface BaseLayout {
  version?: number;
  type: LayoutType;
  gap?: Gap;
  padding?: Size;
  items: LayoutItem[];
  responsive?: ResponsiveConfig;
}

/** Responsive configuration: breakpoint thresholds + per-breakpoint overrides. */
export interface ResponsiveConfig {
  breakpoints?: Record<BreakpointName, number>;
  layouts?: Record<BreakpointName, Partial<Layout>>;
}

/* -------------------------------------------------------------------------- */
/* Grid                                                                       */
/* -------------------------------------------------------------------------- */

export interface GridLayout extends BaseLayout {
  type: 'grid';
  cols?: number;
  rowHeight?: number;
  /** Reserved for future compaction support. Currently inert. */
  compact?: 'vertical' | 'horizontal' | false;
  /** Reserved for future collision strategies. Currently inert. */
  collision?: 'prevent' | 'allow' | 'push';
  items: GridItem[];
}

export interface GridItem extends BaseLayoutItem {
  x: number;
  y: number;
  w: number;
  h: number;
}

/* -------------------------------------------------------------------------- */
/* Flex                                                                       */
/* -------------------------------------------------------------------------- */

export interface FlexLayout extends BaseLayout {
  type: 'flex';
  direction?: 'row' | 'column';
  wrap?: boolean;
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  items: FlexItem[];
}

export interface FlexItem extends BaseLayoutItem {
  basis?: Size;
  grow?: number;
  shrink?: number;
  order?: number;
}

/* -------------------------------------------------------------------------- */
/* Absolute                                                                   */
/* -------------------------------------------------------------------------- */

export interface AbsoluteLayout extends BaseLayout {
  type: 'absolute';
  coordinate?: 'px' | 'percent';
  items: AbsoluteItem[];
}

export interface AbsoluteItem extends BaseLayoutItem {
  x: Size;
  y: Size;
  w?: Size;
  h?: Size;
  z?: number;
  anchor?: 'top-left' | 'center' | 'bottom-right';
}

/* -------------------------------------------------------------------------- */
/* Unions                                                                     */
/* -------------------------------------------------------------------------- */

export type Layout = GridLayout | FlexLayout | AbsoluteLayout;
export type LayoutItem = GridItem | FlexItem | AbsoluteItem;

/* -------------------------------------------------------------------------- */
/* Engine contracts                                                           */
/* -------------------------------------------------------------------------- */

/** Output produced by an engine for a given layout + context. */
export interface LayoutResult {
  containerStyle: CSSProperties;
  itemStyles: Record<string, CSSProperties>;
  /** Optional computed pixel rectangles, keyed by item id. */
  rects?: Record<string, Rect>;
}

/**
 * A layout engine: normalizes a layout (fills defaults) and computes styles.
 *
 * Implement this interface to register a custom engine via the registry.
 */
export interface LayoutEngine<TLayout extends Layout = Layout> {
  type: TLayout['type'];
  normalize(layout: TLayout): TLayout;
  compute(layout: TLayout, context: LayoutContext): LayoutResult;
}
