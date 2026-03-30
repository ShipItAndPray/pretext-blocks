import { useMemo, useCallback, useRef } from "react";
import { BlockVirtualizer } from "../core/BlockVirtualizer.js";
import { builtinMeasurers } from "../measurers/index.js";
import type { Block, FontConfig } from "../types.js";

export interface UseBlockVirtualizerOptions {
  containerWidth: number;
  viewportHeight: number;
  scrollTop: number;
  font?: FontConfig;
  overscan?: number;
}

export interface UseBlockVirtualizerResult {
  visibleBlocks: Block[];
  visibleRange: { start: number; end: number };
  totalHeight: number;
  topPadding: number;
  bottomPadding: number;
  scrollToBlock: (blockId: string) => number;
  invalidateBlock: (index: number) => void;
}

/**
 * Main React hook for block virtualization.
 *
 * Accepts blocks + scroll state, returns only the visible blocks
 * plus padding values for spacer elements.
 */
export function useBlockVirtualizer(
  blocks: Block[],
  options: UseBlockVirtualizerOptions,
): UseBlockVirtualizerResult {
  const {
    containerWidth,
    viewportHeight,
    scrollTop,
    font,
    overscan = 5,
  } = options;

  // Persist the virtualizer across renders, recreate on width/font change
  const virtualizerRef = useRef<BlockVirtualizer | null>(null);
  const prevWidthRef = useRef(containerWidth);

  const virtualizer = useMemo(() => {
    const v = new BlockVirtualizer({
      containerWidth,
      font,
      overscan,
      measurers: builtinMeasurers,
    });
    virtualizerRef.current = v;
    return v;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerWidth, font?.family, font?.size, font?.lineHeight]);

  // Update blocks when they change
  useMemo(() => {
    virtualizer.setBlocks(blocks);
  }, [virtualizer, blocks]);

  // Handle container width changes
  if (prevWidthRef.current !== containerWidth) {
    prevWidthRef.current = containerWidth;
    virtualizer.setContainerWidth(containerWidth);
  }

  // Calculate visible range
  const range = virtualizer.getVisibleRange(scrollTop, viewportHeight);

  const scrollToBlock = useCallback(
    (blockId: string) => virtualizer.scrollToBlock(blockId),
    [virtualizer],
  );

  const invalidateBlock = useCallback(
    (index: number) => virtualizer.invalidateBlock(index),
    [virtualizer],
  );

  return {
    visibleBlocks: range.blocks,
    visibleRange: { start: range.startIndex, end: range.endIndex },
    totalHeight: virtualizer.getTotalHeight(),
    topPadding: range.topPadding,
    bottomPadding: range.bottomPadding,
    scrollToBlock,
    invalidateBlock,
  };
}
