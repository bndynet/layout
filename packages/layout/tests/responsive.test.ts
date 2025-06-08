import { describe, expect, it } from 'vitest';
import {
  DEFAULT_BREAKPOINTS,
  resolveBreakpoint,
  resolveResponsiveLayout,
  type GridLayout,
} from '../src/index';

const breakpoints = { lg: 1200, md: 900, sm: 600, xs: 0 };

describe('resolveBreakpoint', () => {
  it('picks the largest threshold <= width', () => {
    expect(resolveBreakpoint(1000, breakpoints)).toBe('md');
    expect(resolveBreakpoint(1200, breakpoints)).toBe('lg');
    expect(resolveBreakpoint(1300, breakpoints)).toBe('lg');
    expect(resolveBreakpoint(900, breakpoints)).toBe('md');
    expect(resolveBreakpoint(700, breakpoints)).toBe('sm');
    expect(resolveBreakpoint(0, breakpoints)).toBe('xs');
  });

  it('returns undefined when no threshold qualifies', () => {
    expect(resolveBreakpoint(-1, { sm: 600 })).toBeUndefined();
    expect(resolveBreakpoint(100, {})).toBeUndefined();
  });
});

describe('resolveResponsiveLayout', () => {
  const baseLayout: GridLayout = {
    type: 'grid',
    cols: 12,
    items: [
      { id: 'a', x: 0, y: 0, w: 6, h: 4 },
      { id: 'b', x: 6, y: 0, w: 6, h: 4 },
    ],
    responsive: {
      breakpoints,
      layouts: {
        sm: {
          cols: 4,
          items: [{ id: 'a', x: 0, y: 0, w: 4, h: 4 }],
        },
      },
    },
  };

  it('returns the base layout when no breakpoint matches an override', () => {
    const resolved = resolveResponsiveLayout(baseLayout, { width: 1300 });
    expect(resolved).toBe(baseLayout);
  });

  it('merges overrides by breakpoint derived from width', () => {
    const resolved = resolveResponsiveLayout(baseLayout, { width: 700 }) as GridLayout;
    expect(resolved.cols).toBe(4);
    // Item "a" is overridden field-by-field; item "b" is preserved.
    expect(resolved.items.find((i) => i.id === 'a')).toMatchObject({ w: 4 });
    expect(resolved.items.find((i) => i.id === 'b')).toMatchObject({ x: 6, w: 6 });
    expect(resolved.items).toHaveLength(2);
  });

  it('prefers an explicit context.breakpoint over width', () => {
    const resolved = resolveResponsiveLayout(baseLayout, {
      width: 1300,
      breakpoint: 'sm',
    }) as GridLayout;
    expect(resolved.cols).toBe(4);
  });

  it('keeps the base type even if an override tried to change it', () => {
    const resolved = resolveResponsiveLayout(baseLayout, { width: 700 });
    expect(resolved.type).toBe('grid');
  });

  it('falls back to DEFAULT_BREAKPOINTS when breakpoints are omitted', () => {
    const layout: GridLayout = {
      type: 'grid',
      cols: 12,
      items: [{ id: 'a', x: 0, y: 0, w: 6, h: 4 }],
      responsive: {
        // No `breakpoints` provided -> DEFAULT_BREAKPOINTS is used.
        layouts: {
          sm: { cols: 4, items: [{ id: 'a', x: 0, y: 0, w: 4, h: 4 }] },
        },
      },
    };
    // 700px resolves to "sm" via DEFAULT_BREAKPOINTS (sm: 600).
    expect(resolveBreakpoint(700, DEFAULT_BREAKPOINTS)).toBe('sm');
    const resolved = resolveResponsiveLayout(layout, { width: 700 }) as GridLayout;
    expect(resolved.cols).toBe(4);
    expect(resolved.items.find((i) => i.id === 'a')).toMatchObject({ w: 4 });
  });

  it('leaves layouts without a responsive config unchanged', () => {
    const layout: GridLayout = {
      type: 'grid',
      cols: 12,
      items: [{ id: 'a', x: 0, y: 0, w: 6, h: 4 }],
    };
    expect(resolveResponsiveLayout(layout, { width: 320 })).toBe(layout);
  });
});
