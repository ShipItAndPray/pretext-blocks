import { describe, it, expect } from "vitest";
import { PrefixSumArray } from "../src/utils/prefixSum.js";

describe("PrefixSumArray", () => {
  it("should build from heights", () => {
    const ps = new PrefixSumArray(10);
    const heights = new Float64Array([10, 20, 30, 40, 50]);
    ps.build(heights, 5);

    expect(ps.length).toBe(5);
    expect(ps.totalHeight).toBe(150);
  });

  it("should return correct offsets", () => {
    const ps = new PrefixSumArray(10);
    const heights = new Float64Array([10, 20, 30, 40, 50]);
    ps.build(heights, 5);

    expect(ps.getOffset(0)).toBe(0);
    expect(ps.getOffset(1)).toBe(10);
    expect(ps.getOffset(2)).toBe(30);
    expect(ps.getOffset(3)).toBe(60);
    expect(ps.getOffset(4)).toBe(100);
    expect(ps.getOffset(5)).toBe(150); // total
  });

  it("should find correct index via binary search", () => {
    const ps = new PrefixSumArray(10);
    const heights = new Float64Array([10, 20, 30, 40, 50]);
    ps.build(heights, 5);

    expect(ps.findIndex(0)).toBe(0);
    expect(ps.findIndex(5)).toBe(0); // within first block
    expect(ps.findIndex(10)).toBe(1); // start of second block
    expect(ps.findIndex(29)).toBe(1); // within second block
    expect(ps.findIndex(30)).toBe(2); // start of third
    expect(ps.findIndex(100)).toBe(4); // start of fifth
    expect(ps.findIndex(149)).toBe(4); // within fifth
  });

  it("should find last block when scrolled past end", () => {
    const ps = new PrefixSumArray(10);
    const heights = new Float64Array([10, 20, 30]);
    ps.build(heights, 3);

    expect(ps.findIndex(60)).toBe(3); // past end
    expect(ps.findIndex(1000)).toBe(3);
  });

  it("should rebuild from a specific index", () => {
    const ps = new PrefixSumArray(10);
    const heights = new Float64Array([10, 20, 30, 40, 50]);
    ps.build(heights, 5);

    // Change height at index 2
    heights[2] = 100;
    ps.rebuildFrom(heights, 5, 2);

    expect(ps.getOffset(0)).toBe(0);
    expect(ps.getOffset(1)).toBe(10);
    expect(ps.getOffset(2)).toBe(30); // unchanged
    expect(ps.getOffset(3)).toBe(130); // 30 + 100
    expect(ps.getOffset(4)).toBe(170); // 130 + 40
    expect(ps.totalHeight).toBe(220); // 10+20+100+40+50
  });

  it("should handle capacity growth", () => {
    const ps = new PrefixSumArray(2); // very small capacity
    const heights = new Float64Array([10, 20, 30, 40, 50]);
    ps.build(heights, 5);

    expect(ps.length).toBe(5);
    expect(ps.totalHeight).toBe(150);
  });
});
