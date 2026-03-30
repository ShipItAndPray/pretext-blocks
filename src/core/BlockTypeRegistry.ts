import type { BlockMeasurer } from "../types.js";

/**
 * Registry for custom block types and their measurers.
 * Allows plugins to register new block types at runtime.
 */
export class BlockTypeRegistry {
  private registry = new Map<string, BlockMeasurer>();

  register(measurer: BlockMeasurer): void {
    this.registry.set(measurer.type, measurer);
  }

  unregister(type: string): boolean {
    return this.registry.delete(type);
  }

  get(type: string): BlockMeasurer | undefined {
    return this.registry.get(type);
  }

  has(type: string): boolean {
    return this.registry.has(type);
  }

  getAll(): BlockMeasurer[] {
    return Array.from(this.registry.values());
  }

  clear(): void {
    this.registry.clear();
  }
}
