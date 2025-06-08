import { absoluteEngine } from '../engines/absolute';
import { flexEngine } from '../engines/flex';
import { gridEngine } from '../engines/grid';
import type { Layout, LayoutEngine, LayoutType } from './types';

/**
 * A registry of layout engines keyed by their {@link LayoutType}.
 *
 * This is the framework-neutral equivalent of a "LayoutProvider": it lets you
 * register the built-in engines plus any custom ones for future extension.
 */
export class EngineRegistry {
  private readonly engines = new Map<string, LayoutEngine>();

  constructor(engines: LayoutEngine[] = []) {
    for (const engine of engines) this.register(engine);
  }

  /** Register (or replace) an engine for its declared `type`. */
  register(engine: LayoutEngine): this {
    this.engines.set(engine.type, engine as LayoutEngine);
    return this;
  }

  /** Whether an engine is registered for the given type. */
  has(type: string): boolean {
    return this.engines.has(type);
  }

  /**
   * Resolve the engine for a layout type.
   *
   * @throws Error with a clear message listing the unknown type and the
   * registered types when no engine matches.
   */
  get<T extends Layout = Layout>(type: T['type']): LayoutEngine<T> {
    const engine = this.engines.get(type);
    if (!engine) {
      const known = [...this.engines.keys()].map((t) => `"${t}"`).join(', ') || '(none)';
      throw new Error(
        `Unknown layout type: "${type}". Registered layout types are: ${known}. ` +
          `Register a custom engine via the registry to support it.`,
      );
    }
    return engine as LayoutEngine<T>;
  }

  /** List the registered layout types. */
  types(): LayoutType[] {
    return [...this.engines.keys()] as LayoutType[];
  }
}

/** The built-in engines registered by default. */
export const defaultEngines: LayoutEngine[] = [
  gridEngine as LayoutEngine,
  flexEngine as LayoutEngine,
  absoluteEngine as LayoutEngine,
];

/**
 * Create an {@link EngineRegistry} pre-populated with the default engines,
 * plus any extra engines provided (which override built-ins on type clash).
 */
export function createEngineRegistry(extraEngines: LayoutEngine[] = []): EngineRegistry {
  return new EngineRegistry([...defaultEngines, ...extraEngines]);
}

/** A shared registry with the default engines, used when none is supplied. */
export const defaultRegistry: EngineRegistry = createEngineRegistry();
