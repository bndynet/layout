import { definedOnly, normalizeGap, toCssSize } from '../core/normalize';
import type {
  CSSProperties,
  FlexLayout,
  LayoutContext,
  LayoutEngine,
  LayoutResult,
} from '../core/types';

/** Default flex configuration, per the library spec. */
export const FLEX_DEFAULTS = {
  direction: 'row',
  wrap: false,
  align: 'stretch',
  justify: 'start',
} as const;

const ALIGN_MAP: Record<NonNullable<FlexLayout['align']>, CSSProperties['alignItems']> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  stretch: 'stretch',
};

const JUSTIFY_MAP: Record<NonNullable<FlexLayout['justify']>, CSSProperties['justifyContent']> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
};

function normalize(layout: FlexLayout): FlexLayout {
  return {
    ...layout,
    direction: layout.direction ?? FLEX_DEFAULTS.direction,
    wrap: layout.wrap ?? FLEX_DEFAULTS.wrap,
    align: layout.align ?? FLEX_DEFAULTS.align,
    justify: layout.justify ?? FLEX_DEFAULTS.justify,
    gap: layout.gap ?? 0,
  };
}

function compute(layout: FlexLayout, _context: LayoutContext): LayoutResult {
  const normalized = normalize(layout);
  const [gapX, gapY] = normalizeGap(normalized.gap);

  const containerStyle: CSSProperties = {
    display: 'flex',
    flexDirection: normalized.direction ?? FLEX_DEFAULTS.direction,
    flexWrap: (normalized.wrap ?? FLEX_DEFAULTS.wrap) ? 'wrap' : 'nowrap',
    // CSS gap shorthand is `row-gap column-gap`.
    gap: `${gapY}px ${gapX}px`,
    alignItems: ALIGN_MAP[normalized.align ?? FLEX_DEFAULTS.align],
    justifyContent: JUSTIFY_MAP[normalized.justify ?? FLEX_DEFAULTS.justify],
    boxSizing: 'border-box',
  };

  if (normalized.padding !== undefined) {
    containerStyle.padding = toCssSize(normalized.padding);
  }

  const itemStyles: Record<string, CSSProperties> = {};
  for (const item of normalized.items) {
    if (item.hidden) {
      itemStyles[item.id] = { display: 'none', ...item.style };
      continue;
    }

    itemStyles[item.id] = {
      ...definedOnly<CSSProperties>({
        flexBasis: item.basis === undefined ? undefined : toCssSize(item.basis),
        flexGrow: item.grow,
        flexShrink: item.shrink,
        order: item.order,
      }),
      ...item.style,
    };
  }

  return { containerStyle, itemStyles };
}

export const flexEngine: LayoutEngine<FlexLayout> = {
  type: 'flex',
  normalize,
  compute,
};
