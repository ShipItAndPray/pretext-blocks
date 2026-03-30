import type { Block, BlockMeasurer, FontConfig } from "../types.js";
import { measureTextBlock } from "./textMeasure.js";

const TABLE_BORDER = 1;
const TABLE_CELL_PADDING = 16;
const TABLE_HEADER_HEIGHT = 40;
const TABLE_MARGIN = 16;

/** Table block measurer. Calculates row heights from cell content. */
export const tableMeasurer: BlockMeasurer = {
  type: "table",
  measure(block: Block, containerWidth: number, font: FontConfig): number {
    let rows: string[][] | undefined;

    if (typeof block.content === "object") {
      rows = block.content.rows;
    }
    rows = rows ?? (block.props?.rows as string[][]);

    if (!rows || rows.length === 0) {
      return TABLE_HEADER_HEIGHT + TABLE_MARGIN;
    }

    const numCols = Math.max(...rows.map((r) => r.length), 1);
    const colWidth = (containerWidth - TABLE_BORDER * (numCols + 1)) / numCols;
    const cellContentWidth = colWidth - TABLE_CELL_PADDING * 2;

    let totalHeight = TABLE_BORDER; // top border

    for (const row of rows) {
      let maxCellHeight = 0;
      for (const cell of row) {
        const cellHeight = measureTextBlock(
          cell ?? "",
          cellContentWidth,
          font,
          TABLE_CELL_PADDING,
        );
        maxCellHeight = Math.max(maxCellHeight, cellHeight);
      }
      totalHeight += maxCellHeight + TABLE_BORDER;
    }

    return totalHeight + TABLE_MARGIN;
  },
};
