import type {
  Block,
  BlockMeasurer,
  BlockVirtualizerOptions,
  FontConfig,
  VisibleRange,
} from "../types.js";
import { DEFAULT_FONT } from "../types.js";
import { HeightEstimator } from "./HeightEstimator.js";
import { PrefixSumArray } from "../utils/prefixSum.js";
import { calculateVisibleRange } from "./VisibleRange.js";
import { calculateScrollAdjustment } from "../utils/scrollSync.js";

/**
 * Core virtualizer engine for block-based editors.
 *
 * Stores blocks in a flat array with a separate Float64Array for heights.
 * Builds a prefix-sum for O(1) offset lookups and binary-search visible range.
 */
export class BlockVirtualizer {
  private blocks: Block[] = [];
  private heights: Float64Array;
  private prefixSums: PrefixSumArray;
  private estimator: HeightEstimator;
  private containerWidth: number;
  private font: FontConfig;
  private overscan: number;
  private _lastVisibleStart = 0;
  private _destroyed = false;

  constructor(options: BlockVirtualizerOptions) {
    this.containerWidth = options.containerWidth;
    this.font = options.font ?? DEFAULT_FONT;
    this.overscan = options.overscan ?? 5;
    this.heights = new Float64Array(1024);
    this.prefixSums = new PrefixSumArray(1024);
    this.estimator = new HeightEstimator(
      options.measurers ?? [],
      options.estimatedBlockHeight ?? 40,
    );
  }

  /** Replace all blocks and re-measure everything. */
  setBlocks(blocks: Block[]): void {
    this.blocks = blocks;
    this.ensureCapacity(blocks.length);
    for (let i = 0; i < blocks.length; i++) {
      this.heights[i] = this.estimator.measure(
        blocks[i],
        this.containerWidth,
        this.font,
      );
    }
    this.prefixSums.build(this.heights, blocks.length);
  }

  /** Insert a block at the given index. */
  insertBlock(index: number, block: Block): void {
    this.blocks.splice(index, 0, block);
    const count = this.blocks.length;
    this.ensureCapacity(count);

    // Shift heights right
    for (let i = count - 1; i > index; i--) {
      this.heights[i] = this.heights[i - 1];
    }
    this.heights[index] = this.estimator.measure(
      block,
      this.containerWidth,
      this.font,
    );
    this.prefixSums.rebuildFrom(this.heights, count, index);
  }

  /** Remove the block at the given index. */
  removeBlock(index: number): void {
    this.blocks.splice(index, 1);
    const count = this.blocks.length;

    // Shift heights left
    for (let i = index; i < count; i++) {
      this.heights[i] = this.heights[i + 1];
    }
    this.prefixSums.rebuildFrom(this.heights, count, index);
  }

  /** Update a block at the given index and re-measure it. */
  updateBlock(index: number, block: Block): void {
    this.blocks[index] = block;
    this.heights[index] = this.estimator.measure(
      block,
      this.containerWidth,
      this.font,
    );
    this.prefixSums.rebuildFrom(this.heights, this.blocks.length, index);
  }

  /** Get the visible range for the current scroll position. */
  getVisibleRange(scrollTop: number, viewportHeight: number): VisibleRange {
    const range = calculateVisibleRange(
      this.prefixSums,
      this.blocks,
      scrollTop,
      viewportHeight,
      this.overscan,
    );
    this._lastVisibleStart = range.startIndex;
    return range;
  }

  /** Total height of all blocks. */
  getTotalHeight(): number {
    return this.prefixSums.totalHeight;
  }

  /** Scroll to a specific block by ID. Returns the scroll offset. */
  scrollToBlock(blockId: string): number {
    const index = this.blocks.findIndex((b) => b.id === blockId);
    if (index === -1) return 0;
    return this.prefixSums.getOffset(index);
  }

  /** Update container width and re-measure all blocks. */
  setContainerWidth(width: number): void {
    this.containerWidth = width;
    this.invalidateAll();
  }

  /** Force re-measure a single block. */
  invalidateBlock(index: number): void {
    if (index < 0 || index >= this.blocks.length) return;
    this.heights[index] = this.estimator.measure(
      this.blocks[index],
      this.containerWidth,
      this.font,
    );
    this.prefixSums.rebuildFrom(this.heights, this.blocks.length, index);
  }

  /** Force re-measure all blocks. */
  invalidateAll(): void {
    for (let i = 0; i < this.blocks.length; i++) {
      this.heights[i] = this.estimator.measure(
        this.blocks[i],
        this.containerWidth,
        this.font,
      );
    }
    this.prefixSums.build(this.heights, this.blocks.length);
  }

  /** Register a new block type measurer. */
  registerMeasurer(measurer: BlockMeasurer): void {
    this.estimator.register(measurer);
  }

  /** Calculate scroll adjustment for structural changes above viewport. */
  getScrollAdjustment(
    currentScrollTop: number,
    changeIndex: number,
    heightDelta: number,
  ) {
    return calculateScrollAdjustment(
      currentScrollTop,
      changeIndex,
      heightDelta,
      this._lastVisibleStart,
    );
  }

  /** Get the height of a block at the given index. */
  getBlockHeight(index: number): number {
    return this.heights[index] ?? 0;
  }

  /** Get block offset from top. */
  getBlockOffset(index: number): number {
    return this.prefixSums.getOffset(index);
  }

  /** Get block count. */
  getBlockCount(): number {
    return this.blocks.length;
  }

  /** Clean up resources. */
  destroy(): void {
    this._destroyed = true;
    this.blocks = [];
    this.heights = new Float64Array(0);
  }

  get destroyed(): boolean {
    return this._destroyed;
  }

  private ensureCapacity(needed: number): void {
    if (needed > this.heights.length) {
      const newCapacity = Math.max(needed * 2, 1024);
      const newHeights = new Float64Array(newCapacity);
      newHeights.set(this.heights);
      this.heights = newHeights;
    }
  }
}
