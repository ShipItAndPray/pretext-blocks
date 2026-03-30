import type { Block, VisibleRange } from "../types.js";
import { PrefixSumArray } from "../utils/prefixSum.js";

/**
 * Calculate the visible block range given scroll position and viewport.
 *
 * Uses binary search on the prefix-sum array for O(log n) lookup,
 * then scans forward to find the end of the visible range.
 */
export function calculateVisibleRange(
  prefixSums: PrefixSumArray,
  blocks: Block[],
  scrollTop: number,
  viewportHeight: number,
  overscan: number,
): VisibleRange {
  const totalBlocks = blocks.length;

  if (totalBlocks === 0) {
    return {
      startIndex: 0,
      endIndex: 0,
      blocks: [],
      topPadding: 0,
      bottomPadding: 0,
    };
  }

  // Binary search for first visible block
  let rawStart = prefixSums.findIndex(scrollTop);
  // Scan forward to find last visible block
  const bottomEdge = scrollTop + viewportHeight;
  let rawEnd = rawStart;
  while (rawEnd < totalBlocks && prefixSums.getOffset(rawEnd) < bottomEdge) {
    rawEnd++;
  }

  // Apply overscan
  const startIndex = Math.max(0, rawStart - overscan);
  const endIndex = Math.min(totalBlocks, rawEnd + overscan);

  const topPadding = prefixSums.getOffset(startIndex);
  const bottomPadding =
    prefixSums.totalHeight - prefixSums.getOffset(endIndex);

  return {
    startIndex,
    endIndex,
    blocks: blocks.slice(startIndex, endIndex),
    topPadding,
    bottomPadding: Math.max(0, bottomPadding),
  };
}
