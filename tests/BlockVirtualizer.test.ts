import { describe, it, expect, beforeEach } from "vitest";
import { BlockVirtualizer } from "../src/core/BlockVirtualizer.js";
import { builtinMeasurers } from "../src/measurers/index.js";
import type { Block } from "../src/types.js";

function makeBlock(id: string, type = "paragraph", text = "Hello world"): Block {
  return { id, type, content: { text } };
}

function makeBlocks(count: number): Block[] {
  return Array.from({ length: count }, (_, i) =>
    makeBlock(`block-${i}`, "paragraph", `Block ${i} content text here.`),
  );
}

describe("BlockVirtualizer", () => {
  let virtualizer: BlockVirtualizer;

  beforeEach(() => {
    virtualizer = new BlockVirtualizer({
      containerWidth: 800,
      measurers: builtinMeasurers,
      overscan: 2,
    });
  });

  it("should initialize with empty blocks", () => {
    virtualizer.setBlocks([]);
    expect(virtualizer.getTotalHeight()).toBe(0);
    expect(virtualizer.getBlockCount()).toBe(0);
  });

  it("should measure and set blocks", () => {
    const blocks = makeBlocks(100);
    virtualizer.setBlocks(blocks);
    expect(virtualizer.getBlockCount()).toBe(100);
    expect(virtualizer.getTotalHeight()).toBeGreaterThan(0);
  });

  it("should return correct visible range at scroll top 0", () => {
    const blocks = makeBlocks(1000);
    virtualizer.setBlocks(blocks);

    const range = virtualizer.getVisibleRange(0, 600);
    expect(range.startIndex).toBe(0);
    expect(range.endIndex).toBeGreaterThan(0);
    expect(range.endIndex).toBeLessThan(1000);
    expect(range.topPadding).toBe(0);
    expect(range.bottomPadding).toBeGreaterThan(0);
    expect(range.blocks.length).toBe(range.endIndex - range.startIndex);
  });

  it("should return correct visible range when scrolled", () => {
    const blocks = makeBlocks(1000);
    virtualizer.setBlocks(blocks);

    const totalHeight = virtualizer.getTotalHeight();
    const scrollTop = totalHeight / 2;
    const range = virtualizer.getVisibleRange(scrollTop, 600);

    expect(range.startIndex).toBeGreaterThan(0);
    expect(range.endIndex).toBeGreaterThan(range.startIndex);
    expect(range.topPadding).toBeGreaterThan(0);
    expect(range.blocks.length).toBeGreaterThan(0);
  });

  it("should handle scrolling to end", () => {
    const blocks = makeBlocks(100);
    virtualizer.setBlocks(blocks);

    const totalHeight = virtualizer.getTotalHeight();
    const range = virtualizer.getVisibleRange(totalHeight - 600, 600);

    // endIndex is clamped to block count (overscan can't exceed array bounds)
    expect(range.endIndex).toBe(100);
  });

  it("should insert blocks correctly", () => {
    const blocks = makeBlocks(10);
    virtualizer.setBlocks(blocks);
    const heightBefore = virtualizer.getTotalHeight();

    virtualizer.insertBlock(5, makeBlock("new-block"));
    expect(virtualizer.getBlockCount()).toBe(11);
    expect(virtualizer.getTotalHeight()).toBeGreaterThan(heightBefore);
  });

  it("should remove blocks correctly", () => {
    const blocks = makeBlocks(10);
    virtualizer.setBlocks(blocks);
    const heightBefore = virtualizer.getTotalHeight();

    virtualizer.removeBlock(5);
    expect(virtualizer.getBlockCount()).toBe(9);
    expect(virtualizer.getTotalHeight()).toBeLessThan(heightBefore);
  });

  it("should update blocks correctly", () => {
    const blocks = makeBlocks(10);
    virtualizer.setBlocks(blocks);

    const longBlock = makeBlock("block-5", "paragraph", "A".repeat(500));
    virtualizer.updateBlock(5, longBlock);

    // Long text should be taller
    expect(virtualizer.getBlockHeight(5)).toBeGreaterThan(
      virtualizer.getBlockHeight(0),
    );
  });

  it("should scroll to block by ID", () => {
    const blocks = makeBlocks(100);
    virtualizer.setBlocks(blocks);

    const offset = virtualizer.scrollToBlock("block-50");
    expect(offset).toBeGreaterThan(0);
    expect(offset).toBeLessThan(virtualizer.getTotalHeight());
  });

  it("should return 0 for unknown block ID", () => {
    virtualizer.setBlocks(makeBlocks(10));
    expect(virtualizer.scrollToBlock("nonexistent")).toBe(0);
  });

  it("should invalidate all blocks on width change", () => {
    const blocks = makeBlocks(10);
    virtualizer.setBlocks(blocks);
    const heightAt800 = virtualizer.getTotalHeight();

    virtualizer.setContainerWidth(400);
    const heightAt400 = virtualizer.getTotalHeight();

    // Narrower container should produce taller total (more line wrapping)
    expect(heightAt400).toBeGreaterThanOrEqual(heightAt800);
  });

  it("should destroy cleanly", () => {
    virtualizer.setBlocks(makeBlocks(100));
    virtualizer.destroy();
    expect(virtualizer.destroyed).toBe(true);
    expect(virtualizer.getBlockCount()).toBe(0);
  });

  describe("performance", () => {
    it("should measure 10K blocks in under 500ms", () => {
      const blocks = makeBlocks(10000);
      const start = performance.now();
      virtualizer.setBlocks(blocks);
      const elapsed = performance.now() - start;

      expect(elapsed).toBeLessThan(500);
      expect(virtualizer.getBlockCount()).toBe(10000);
    });

    it("should calculate visible range in under 1ms", () => {
      const blocks = makeBlocks(10000);
      virtualizer.setBlocks(blocks);

      const start = performance.now();
      for (let i = 0; i < 100; i++) {
        virtualizer.getVisibleRange(
          Math.random() * virtualizer.getTotalHeight(),
          600,
        );
      }
      const avgMs = (performance.now() - start) / 100;
      expect(avgMs).toBeLessThan(1);
    });
  });
});
