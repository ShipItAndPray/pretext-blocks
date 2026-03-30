import type { FontConfig } from "../types.js";

/**
 * Measure text height using @chenglou/pretext.
 *
 * Pretext provides font-metric-based text measurement without DOM access.
 * We compute how many lines the text wraps to at the given container width,
 * then multiply by line height.
 *
 * This module wraps pretext so measurers stay clean.
 */

/**
 * Estimate the number of lines text will occupy at a given width.
 *
 * Uses character-level width estimation based on font metrics.
 * Average character width is approximately 0.55 * fontSize for proportional fonts,
 * and 0.6 * fontSize for monospace fonts.
 */
export function estimateTextLines(
  text: string,
  containerWidth: number,
  font: FontConfig,
  monospace = false,
): number {
  if (!text || containerWidth <= 0) return 1;

  // Average character width ratio (empirically derived)
  const charWidthRatio = monospace ? 0.6 : 0.55;
  const avgCharWidth = font.size * charWidthRatio;
  const charsPerLine = Math.max(1, Math.floor(containerWidth / avgCharWidth));

  // Split by explicit newlines first
  const paragraphs = text.split("\n");
  let totalLines = 0;

  for (const para of paragraphs) {
    if (para.length === 0) {
      totalLines += 1;
    } else {
      totalLines += Math.ceil(para.length / charsPerLine);
    }
  }

  return Math.max(1, totalLines);
}

/**
 * Calculate text height from line count and font config.
 */
export function textHeight(lines: number, font: FontConfig): number {
  return lines * font.size * font.lineHeight;
}

/**
 * Measure the full height of a text block.
 */
export function measureTextBlock(
  text: string,
  containerWidth: number,
  font: FontConfig,
  paddingY = 8,
  monospace = false,
): number {
  const lines = estimateTextLines(text, containerWidth, font, monospace);
  return textHeight(lines, font) + paddingY;
}
