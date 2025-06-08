import type { Gap, Size } from './types';

/**
 * Normalize a {@link Gap} into a `[horizontal, vertical]` tuple.
 *
 * - `undefined` -> `[0, 0]`
 * - `number` -> `[n, n]`
 * - `[x, y]` -> `[x, y]`
 */
export function normalizeGap(gap: Gap | undefined): [number, number] {
  if (gap === undefined) return [0, 0];
  if (typeof gap === 'number') return [gap, gap];
  return [gap[0], gap[1]];
}

/**
 * Normalize a {@link Size} padding into a numeric pixel value.
 *
 * String paddings (e.g. `'1rem'`) are not pixel-resolvable here, so they
 * collapse to `0` for geometric math while still being usable as raw CSS via
 * {@link toCssSize}. Numeric strings (e.g. `'16'`) are parsed.
 */
export function normalizePadding(padding: Size | undefined): number {
  if (padding === undefined) return 0;
  if (typeof padding === 'number') return padding;
  const parsed = Number.parseFloat(padding);
  return Number.isFinite(parsed) && /^\s*-?\d*\.?\d+\s*$/.test(padding) ? parsed : 0;
}

/**
 * Convert a {@link Size} into a CSS-safe value.
 *
 * Numbers become `"<n>px"`. Strings are passed through untouched.
 */
export function toCssSize(value: Size): string {
  return typeof value === 'number' ? `${value}px` : value;
}

/**
 * Convert a {@link Size} into a CSS value, optionally as a percentage.
 *
 * Used by the absolute engine: when `percent` is true, numeric values are
 * emitted as `"<n>%"`; otherwise as pixels. Strings are always passed through.
 */
export function toCoordinateValue(value: Size, percent: boolean): string {
  if (typeof value === 'string') return value;
  return percent ? `${value}%` : `${value}px`;
}

/** Apply a value only when it is defined, returning a shallow style patch. */
export function definedOnly<T extends object>(obj: T): Partial<T> {
  const out: Partial<T> = {};
  for (const key of Object.keys(obj) as (keyof T)[]) {
    if (obj[key] !== undefined) out[key] = obj[key];
  }
  return out;
}
