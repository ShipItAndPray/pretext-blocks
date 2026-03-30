import type { Block, BlockMeasurer, FontConfig } from "../types.js";
import { BLOCK_PADDING_Y } from "../types.js";
import { measureTextBlock } from "./textMeasure.js";

function extractText(block: Block): string {
  if (typeof block.content === "string") return block.content;
  return block.content?.text ?? "";
}

/** Paragraph block measurer. Default vertical margin: 16px. */
export const paragraphMeasurer: BlockMeasurer = {
  type: "paragraph",
  measure(block: Block, containerWidth: number, font: FontConfig): number {
    const text = extractText(block);
    const padding = 16 + BLOCK_PADDING_Y * 2;
    return measureTextBlock(text, containerWidth, font, padding);
  },
};
