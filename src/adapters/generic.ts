import type { Block, EditorAdapter } from "../types.js";

/**
 * Generic adapter for a plain array of blocks.
 * Useful for custom editors or testing.
 */
export function createGenericAdapter(
  initialBlocks: Block[],
): EditorAdapter & { setBlocks: (blocks: Block[]) => void } {
  let currentBlocks = [...initialBlocks];
  const listeners = new Set<(blocks: Block[]) => void>();

  return {
    getBlocks() {
      return currentBlocks;
    },
    onUpdate(callback: (blocks: Block[]) => void) {
      listeners.add(callback);
      return () => {
        listeners.delete(callback);
      };
    },
    setBlocks(blocks: Block[]) {
      currentBlocks = blocks;
      for (const cb of listeners) {
        cb(currentBlocks);
      }
    },
  };
}
