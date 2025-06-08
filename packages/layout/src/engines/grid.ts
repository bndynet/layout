import { normalizeGap, normalizePadding } from '../core/normalize';
import type {
  CSSProperties,
  GridLayout,
  LayoutContext,
  LayoutEngine,
  LayoutResult,
  Rect,
} from '../core/types';

/** Default grid configuration, per the library spec. */
export const GRID_DEFAULTS = {
  cols: 12,
  rowHeight: 32,
} as const;

function normalize(layout: GridLayout): GridLayout {
  return {
    ...layout,
    cols: layout.cols ?? GRID_DEFAULTS.cols,
    rowHeight: layout.rowHeight ?? GRID_DEFAULTS.rowHeight,
    gap: layout.gap ?? 0,
    padding: layout.padding ?? 0,
  };
}

function compute(layout: GridLayout, context: LayoutContext): LayoutResult {
  const normalized = normalize(layout);
  const cols = normalized.cols ?? GRID_DEFAULTS.cols;
  const rowHeight = normalized.rowHeight ?? GRID_DEFAULTS.rowHeight;
  const [gapX, gapY] = normalizeGap(normalized.gap);
  const pad = normalizePadding(normalized.padding);

  const containerWidth = context.width;
  const colWidth = cols > 0 ? (containerWidth - pad * 2 - gapX * (cols - 1)) / cols : 0;

  const itemStyles: Record<string, CSSProperties> = {};
  const rects: Record<string, Rect> = {};
  let maxRows = 0;

  for (const item of normalized.items) {
    if (item.hidden) {
      itemStyles[item.id] = { display: 'none', ...item.style };
      continue;
    }

    const left = pad + item.x * (colWidth + gapX);
    const top = pad + item.y * (rowHeight + gapY);
    const width = Math.max(0, item.w * colWidth + (item.w - 1) * gapX);
    const height = Math.max(0, item.h * rowHeight + (item.h - 1) * gapY);

    maxRows = Math.max(maxRows, item.y + item.h);

    rects[item.id] = { x: left, y: top, width, height };
    itemStyles[item.id] = {
      position: 'absolute',
      top: 0,
      left: 0,
      transform: `translate(${left}px, ${top}px)`,
      width: `${width}px`,
      height: `${height}px`,
      boxSizing: 'border-box',
      ...item.style,
    };
  }

  const contentHeight = maxRows > 0 ? maxRows * rowHeight + (maxRows - 1) * gapY : 0;
  const containerStyle: CSSProperties = {
    position: 'relative',
    width: '100%',
    height: `${pad * 2 + contentHeight}px`,
    boxSizing: 'border-box',
  };

  return { containerStyle, itemStyles, rects };
}

export const gridEngine: LayoutEngine<GridLayout> = {
  type: 'grid',
  normalize,
  compute,
};
