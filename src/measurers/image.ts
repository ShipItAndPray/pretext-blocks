import type { Block, BlockMeasurer, FontConfig } from "../types.js";

const DEFAULT_IMAGE_HEIGHT = 300;
const IMAGE_MARGIN = 16;

/** Image block measurer. Scales to container width preserving aspect ratio. */
export const imageMeasurer: BlockMeasurer = {
  type: "image",
  measure(block: Block, containerWidth: number, _font: FontConfig): number {
    let width: number | undefined;
    let height: number | undefined;

    if (typeof block.content === "object") {
      width = block.content.width;
      height = block.content.height;
    }

    // Also check props
    width = width ?? (block.props?.width as number);
    height = height ?? (block.props?.height as number);

    if (width && height && width > 0) {
      const scaledHeight = (height / width) * Math.min(containerWidth, width);
      return scaledHeight + IMAGE_MARGIN;
    }

    return DEFAULT_IMAGE_HEIGHT + IMAGE_MARGIN;
  },
};
