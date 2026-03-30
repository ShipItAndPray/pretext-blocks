/**
 * Prefix sum array for O(1) cumulative-height lookups.
 *
 * prefixSum[i] = sum of heights[0..i-1]
 * so prefixSum[0] = 0, prefixSum[n] = totalHeight
 */
export class PrefixSumArray {
  private sums: Float64Array;
  private _length: number;

  constructor(capacity = 1024) {
    this.sums = new Float64Array(capacity + 1);
    this._length = 0;
  }

  get length(): number {
    return this._length;
  }

  get totalHeight(): number {
    return this.sums[this._length];
  }

  /** Build from a heights array. */
  build(heights: Float64Array, count: number): void {
    if (count + 1 > this.sums.length) {
      this.sums = new Float64Array(count + 1);
    }
    this._length = count;
    this.sums[0] = 0;
    for (let i = 0; i < count; i++) {
      this.sums[i + 1] = this.sums[i] + heights[i];
    }
  }

  /** Rebuild from a specific index onward (dirty range optimization). */
  rebuildFrom(heights: Float64Array, count: number, fromIndex: number): void {
    if (count + 1 > this.sums.length) {
      const newSums = new Float64Array(count + 1);
      newSums.set(this.sums.subarray(0, fromIndex + 1));
      this.sums = newSums;
    }
    this._length = count;
    for (let i = fromIndex; i < count; i++) {
      this.sums[i + 1] = this.sums[i] + heights[i];
    }
  }

  /** Get the offset (top position) of block at index. */
  getOffset(index: number): number {
    if (index < 0 || index > this._length) return 0;
    return this.sums[index];
  }

  /**
   * Binary search: find the first block whose bottom edge > scrollTop.
   * Returns the index of the first visible block.
   */
  findIndex(scrollTop: number): number {
    let lo = 0;
    let hi = this._length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (this.sums[mid + 1] <= scrollTop) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    return lo;
  }
}
