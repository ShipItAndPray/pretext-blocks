import type { Block, BlockMeasurer, FontConfig } from "../types.js";

const DEFAULT_EMBED_HEIGHT = 400;
const EMBED_MARGIN = 16;

/** Embed block measurer (iframes). Uses fixed height from props or default. */
export const embedMeasurer: BlockMeasurer = {
  type: "embed",
  measure(block: Block, _containerWidth: number, _font: FontConfig): number {
    const height =
      (typeof block.content === "object" ? block.content.height : undefined) ??
      (block.props?.height as number) ??
      DEFAULT_EMBED_HEIGHT;
    return height + EMBED_MARGIN;
  },
};
