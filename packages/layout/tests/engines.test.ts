import { describe, expect, it } from 'vitest';
import {
  absoluteEngine,
  computeLayout,
  flexEngine,
  gridEngine,
  type AbsoluteLayout,
  type FlexLayout,
  type GridLayout,
} from '../src/index';

describe('grid engine', () => {
  it('computes x/y/w/h geometry with gap and padding', () => {
    const layout: GridLayout = {
      type: 'grid',
      cols: 12,
      rowHeight: 40,
      gap: 10,
      padding: 0,
      items: [{ id: 'a', x: 0, y: 0, w: 6, h: 2 }],
    };

    const result = gridEngine.compute(layout, { width: 1210 });
    // colWidth = (1210 - 0 - 10*11) / 12 = (1210 - 110) / 12 = 91.666..
    const colWidth = (1210 - 10 * 11) / 12;
    const rect = result.rects?.a;
    expect(rect?.x).toBeCloseTo(0);
    expect(rect?.y).toBeCloseTo(0);
    expect(rect?.width).toBeCloseTo(6 * colWidth + 5 * 10);
    expect(rect?.height).toBeCloseTo(2 * 40 + 1 * 10);
  });

  it('offsets by padding and positions via transform', () => {
    const layout: GridLayout = {
      type: 'grid',
      cols: 4,
      rowHeight: 100,
      gap: 0,
      padding: 20,
      items: [{ id: 'a', x: 1, y: 1, w: 1, h: 1 }],
    };
    const result = gridEngine.compute(layout, { width: 420 });
    const colWidth = (420 - 40) / 4; // 95
    const left = 20 + 1 * colWidth;
    const top = 20 + 1 * 100;
    expect(result.itemStyles.a?.transform).toBe(`translate(${left}px, ${top}px)`);
    expect(result.itemStyles.a?.position).toBe('absolute');
    expect(result.containerStyle.position).toBe('relative');
  });

  it('applies sensible defaults (cols=12, rowHeight=32)', () => {
    const normalized = gridEngine.normalize({
      type: 'grid',
      items: [],
    });
    expect(normalized.cols).toBe(12);
    expect(normalized.rowHeight).toBe(32);
  });
});

describe('flex engine', () => {
  it('maps align/justify and builds container style', () => {
    const layout: FlexLayout = {
      type: 'flex',
      direction: 'column',
      wrap: true,
      align: 'center',
      justify: 'between',
      gap: [8, 4],
      padding: 16,
      items: [{ id: 'a', grow: 1, shrink: 0, basis: 200, order: 2 }],
    };
    const result = flexEngine.compute(layout, { width: 500 });
    expect(result.containerStyle).toMatchObject({
      display: 'flex',
      flexDirection: 'column',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px',
    });
    // gap shorthand is row-gap column-gap => [v, h] = [4, 8]
    expect(result.containerStyle.gap).toBe('4px 8px');
  });

  it('builds item style with basis/grow/shrink/order', () => {
    const layout: FlexLayout = {
      type: 'flex',
      items: [{ id: 'a', grow: 1, shrink: 0, basis: '50%', order: 3 }],
    };
    const result = flexEngine.compute(layout, { width: 500 });
    expect(result.itemStyles.a).toMatchObject({
      flexGrow: 1,
      flexShrink: 0,
      flexBasis: '50%',
      order: 3,
    });
  });
});

describe('absolute engine', () => {
  it('generates absolute position styles in px', () => {
    const layout: AbsoluteLayout = {
      type: 'absolute',
      items: [{ id: 'a', x: 10, y: 20, w: 100, h: 50, z: 5 }],
    };
    const result = absoluteEngine.compute(layout, { width: 800 });
    expect(result.itemStyles.a).toMatchObject({
      position: 'absolute',
      left: '10px',
      top: '20px',
      width: '100px',
      height: '50px',
      zIndex: 5,
    });
    expect(result.containerStyle).toMatchObject({
      position: 'relative',
      width: '100%',
      height: '100%',
    });
  });

  it('converts numeric coordinates to percent and passes strings through', () => {
    const layout: AbsoluteLayout = {
      type: 'absolute',
      coordinate: 'percent',
      items: [{ id: 'a', x: 50, y: '3rem', w: 25 }],
    };
    const result = absoluteEngine.compute(layout, { width: 800 });
    expect(result.itemStyles.a?.left).toBe('50%');
    expect(result.itemStyles.a?.top).toBe('3rem');
    expect(result.itemStyles.a?.width).toBe('25%');
  });

  it('applies anchor transforms', () => {
    const layout: AbsoluteLayout = {
      type: 'absolute',
      items: [
        { id: 'center', x: 50, y: 50, anchor: 'center' },
        { id: 'br', x: 0, y: 0, anchor: 'bottom-right' },
      ],
    };
    const result = absoluteEngine.compute(layout, { width: 800 });
    expect(result.itemStyles.center?.transform).toBe('translate(-50%, -50%)');
    expect(result.itemStyles.br).toMatchObject({ right: '0px', bottom: '0px' });
    expect(result.itemStyles.br?.left).toBeUndefined();
  });
});

describe('hidden items', () => {
  it('grid: hidden item gets display:none and no rect', () => {
    const layout: GridLayout = {
      type: 'grid',
      cols: 12,
      items: [
        { id: 'a', x: 0, y: 0, w: 1, h: 1, hidden: true },
        { id: 'b', x: 1, y: 0, w: 1, h: 1 },
      ],
    };
    const result = gridEngine.compute(layout, { width: 1200 });
    expect(result.itemStyles.a).toMatchObject({ display: 'none' });
    expect(result.rects?.a).toBeUndefined();
    expect(result.rects?.b).toBeDefined();
  });

  it('flex/absolute: hidden item gets display:none', () => {
    const flex = flexEngine.compute(
      { type: 'flex', items: [{ id: 'a', hidden: true }] },
      { width: 400 },
    );
    expect(flex.itemStyles.a).toMatchObject({ display: 'none' });

    const abs = absoluteEngine.compute(
      { type: 'absolute', items: [{ id: 'a', x: 0, y: 0, hidden: true }] },
      { width: 400 },
    );
    expect(abs.itemStyles.a).toMatchObject({ display: 'none' });
  });
});

describe('computeLayout', () => {
  it('throws a clear error for an unknown layout type', () => {
    const bogus = { type: 'masonry', items: [] } as unknown as GridLayout;
    expect(() => computeLayout(bogus, { width: 800 })).toThrowError(
      /Unknown layout type: "masonry"/,
    );
  });
});
