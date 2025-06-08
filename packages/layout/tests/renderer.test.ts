import { describe, expect, it } from 'vitest';
import { mountLayout, type GridLayout } from '../src/index';

describe('mountLayout', () => {
  it('renders items and resolves content by id', () => {
    const el = document.createElement('div');
    const layout: GridLayout = {
      type: 'grid',
      cols: 12,
      items: [
        { id: 'a', x: 0, y: 0, w: 6, h: 4 },
        { id: 'b', x: 6, y: 0, w: 6, h: 4 },
      ],
    };

    const handle = mountLayout(el, {
      layout,
      content: {
        a: 'Revenue',
        b: (item) => {
          const node = document.createElement('span');
          node.textContent = `widget:${item.id}`;
          return node;
        },
      },
    });

    expect(el.querySelector('[data-layout-id="a"]')?.textContent).toBe('Revenue');
    expect(el.querySelector('[data-layout-id="b"]')?.textContent).toBe('widget:b');
    expect(el.style.position).toBe('relative');

    handle.destroy();
    expect(el.querySelectorAll('[data-layout-id]')).toHaveLength(0);
  });

  it('renders nested layouts without throwing', () => {
    const el = document.createElement('div');
    const layout: GridLayout = {
      type: 'grid',
      cols: 12,
      items: [
        {
          id: 'section',
          x: 0,
          y: 0,
          w: 12,
          h: 4,
          layout: {
            type: 'flex',
            direction: 'row',
            items: [
              { id: 'a', grow: 1 },
              { id: 'b', grow: 1 },
            ],
          },
        },
      ],
    };

    expect(() =>
      mountLayout(el, {
        layout,
        content: { a: 'A', b: 'B' },
      }),
    ).not.toThrow();

    const section = el.querySelector('[data-layout-id="section"]');
    expect(section).not.toBeNull();
    // Nested flex container exists with its two items.
    expect(section?.querySelector('[data-layout-id="a"]')?.textContent).toBe('A');
    expect(section?.querySelector('[data-layout-id="b"]')?.textContent).toBe('B');
  });

  it('does not render content for hidden items', () => {
    const el = document.createElement('div');
    const layout: GridLayout = {
      type: 'grid',
      cols: 12,
      items: [{ id: 'a', x: 0, y: 0, w: 6, h: 4, hidden: true }],
    };
    mountLayout(el, { layout, content: { a: 'should not show' } });
    const item = el.querySelector('[data-layout-id="a"]');
    expect(item?.textContent).toBe('');
    expect((item as HTMLElement).style.display).toBe('none');
  });
});
