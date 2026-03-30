import type { Block, BlockMeasurer, FontConfig } from "../types.js";
import { measureTextBlock } from "./textMeasure.js";

/** Heading font size multipliers by level. */
const HEADING_SCALES: Record<number, number> = {
  1: 2.0,
  2: 1.5,
  3: 1.17,
  4: 1.0,
  5: 0.83,
  6: 0.67,
};

/** Heading margin-top + margin-bottom by level. */
const HEADING_MARGINS: Record<number, number> = {
  1: 42,
  2: 34,
  3: 28,
  4: 24,
  5: 20,
  6: 18,
};

function extractText(block: Block): string {
  if (typeof block.content === "string") return block.content;
  return block.content?.text ?? "";
}

function getLevel(block: Block): number {
  if (typeof block.content === "object" && block.content?.level) {
    return block.content.level;
  }
  return (block.props?.level as number) ?? 1;
}

/** Heading block measurer (h1-h6). */
export const headingMeasurer: BlockMeasurer = {
  type: "heading",
  measure(block: Block, containerWidth: number, font: FontConfig): number {
    const level = getLevel(block);
    const scale = HEADING_SCALES[level] ?? 1.0;
    const margins = HEADING_MARGINS[level] ?? 24;

    const headingFont: FontConfig = {
      ...font,
      size: font.size * scale,
      weight: 700,
    };

    const text = extractText(block);
    return measureTextBlock(text, containerWidth, headingFont, margins);
  },
};
