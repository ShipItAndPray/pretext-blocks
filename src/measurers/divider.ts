import type { Block, BlockMeasurer, FontConfig } from "../types.js";

const DIVIDER_HEIGHT = 33; // 1px line + 16px margin top + 16px margin bottom

/** Divider block measurer. Always returns a fixed height. */
export const dividerMeasurer: BlockMeasurer = {
  type: "divider",
  measure(_block: Block, _containerWidth: number, _font: FontConfig): number {
    return DIVIDER_HEIGHT;
  },
};
