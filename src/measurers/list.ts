import type { Block, BlockMeasurer, FontConfig } from "../types.js";
import { measureTextBlock } from "./textMeasure.js";

const LIST_INDENT_PX = 24;
const LIST_ITEM_PADDING = 4;

function extractText(block: Block): string {
  if (typeof block.content === "string") return block.content;
  return block.content?.text ?? "";
}

/** Recursively measure a list item and its children. */
function measureListItem(
  block: Block,
  containerWidth: number,
  font: FontConfig,
  nestingLevel: number,
): number {
  const indent = LIST_INDENT_PX * nestingLevel;
  const text = extractText(block);
  let height = measureTextBlock(
    text,
    containerWidth - indent,
    font,
    LIST_ITEM_PADDING,
  );

  if (block.children) {
    for (const child of block.children) {
      height += measureListItem(child, containerWidth, font, nestingLevel + 1);
    }
  }

  return height;
}

/** List block measurer (supports nested lists). */
export const listMeasurer: BlockMeasurer = {
  type: "list",
  measure(block: Block, containerWidth: number, font: FontConfig): number {
    return measureListItem(block, containerWidth, font, 0);
  },
};
