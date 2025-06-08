import { toCoordinateValue } from '../core/normalize';
import type {
  AbsoluteLayout,
  CSSProperties,
  LayoutContext,
  LayoutEngine,
  LayoutResult,
} from '../core/types';

/** Default absolute configuration, per the library spec. */
export const ABSOLUTE_DEFAULTS = {
  coordinate: 'px',
} as const;

function normalize(layout: AbsoluteLayout): AbsoluteLayout {
  return {
    ...layout,
    coordinate: layout.coordinate ?? ABSOLUTE_DEFAULTS.coordinate,
    gap: layout.gap ?? 0,
    padding: layout.padding ?? 0,
  };
}

function compute(layout: AbsoluteLayout, _context: LayoutContext): LayoutResult {
  const normalized = normalize(layout);
  const percent = (normalized.coordinate ?? ABSOLUTE_DEFAULTS.coordinate) === 'percent';

  const containerStyle: CSSProperties = {
    position: 'relative',
    width: '100%',
    height: '100%',
    boxSizing: 'border-box',
  };

  const itemStyles: Record<string, CSSProperties> = {};
  for (const item of normalized.items) {
    if (item.hidden) {
      itemStyles[item.id] = { display: 'none', ...item.style };
      continue;
    }

    const style: CSSProperties = {
      position: 'absolute',
      boxSizing: 'border-box',
    };

    const anchor = item.anchor ?? 'top-left';
    const xValue = toCoordinateValue(item.x, percent);
    const yValue = toCoordinateValue(item.y, percent);

    if (anchor === 'bottom-right') {
      style.right = xValue;
      style.bottom = yValue;
    } else {
      style.left = xValue;
      style.top = yValue;
      if (anchor === 'center') {
        style.transform = 'translate(-50%, -50%)';
      }
    }

    if (item.w !== undefined) style.width = toCoordinateValue(item.w, percent);
    if (item.h !== undefined) style.height = toCoordinateValue(item.h, percent);
    if (item.z !== undefined) style.zIndex = item.z;

    itemStyles[item.id] = { ...style, ...item.style };
  }

  return { containerStyle, itemStyles };
}

export const absoluteEngine: LayoutEngine<AbsoluteLayout> = {
  type: 'absolute',
  normalize,
  compute,
};
