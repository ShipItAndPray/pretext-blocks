import type { Block, BlockMeasurer, FontConfig } from "../types.js";
import { textHeight } from "./textMeasure.js";

const CODE_PADDING = 32; // top + bottom padding
const CODE_BORDER = 2;

function extractText(block: Block): string {
  if (typeof block.content === "string") return block.content;
  return block.content?.text ?? "";
}

/** Code block measurer. Uses monospace metrics, no word wrap. */
export const codeMeasurer: BlockMeasurer = {
  type: "code",
  measure(block: Block, _containerWidth: number, font: FontConfig): number {
    const text = extractText(block);
    const codeFont: FontConfig = {
      family: "monospace",
      size: font.size * 0.875, // 14px at 16px base
      lineHeight: 1.6,
      weight: 400,
    };

    // Code blocks: count explicit newlines (no word-wrap)
    const lineCount = text ? text.split("\n").length : 1;

    // But also check if any line is wider than container (horizontal scroll)
    // We still report height based on line count only
    return textHeight(lineCount, codeFont) + CODE_PADDING + CODE_BORDER;
  },
};
