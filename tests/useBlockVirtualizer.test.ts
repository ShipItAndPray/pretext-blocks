import { describe, it, expect } from "vitest";
import { BlockVirtualizer } from "../src/core/BlockVirtualizer.js";
import { builtinMeasurers } from "../src/measurers/index.js";
import type { Block } from "../src/types.js";

/**
 * Since we can't easily test React hooks in a pure vitest environment
 * without jsdom + renderHook, we test the core virtualizer behavior
 * that the hook wraps. The hook is a thin wrapper that manages state.
 */

function makeBlocks(count: number, type = "paragraph"): Block[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `block-${i}`,
    type,
    content: { text: `Block ${i} with some content for measurement.` },
  }));
}

describe("useBlockVirtualizer (core behavior)", () => {
  it("should only render visible blocks for 1000 block document", () => {
    const virtualizer = new BlockVirtualizer({
      containerWidth: 800,
      measurers: builtinMeasurers,
      overscan: 5,
    });

    const blocks = makeBlocks(1000);
    virtualizer.setBlocks(blocks);

    const range = virtualizer.getVisibleRange(0, 600);

    // With 600px viewport and ~48px blocks, we should see about
    // 12-15 blocks + 5 overscan on each side = ~22-25 rendered
    expect(range.blocks.length).toBeLessThan(50);
    expect(range.blocks.length).toBeGreaterThan(5);
  });

  it("should handle mixed block types", () => {
    const virtualizer = new BlockVirtualizer({
      containerWidth: 800,
      measurers: builtinMeasurers,
      overscan: 3,
    });

    const blocks: Block[] = [
      { id: "h1", type: "heading", content: { text: "Title", level: 1 } },
      { id: "p1", type: "paragraph", content: { text: "Some text" } },
      {
        id: "code1",
        type: "code",
        content: { text: "const x = 1;\nconst y = 2;\nconst z = 3;" },
      },
      {
        id: "img1",
        type: "image",
        content: { src: "test.jpg", width: 1200, height: 800 },
      },
      { id: "div1", type: "divider", content: "" },
      {
        id: "table1",
        type: "table",
        content: {
          rows: [
            ["A", "B", "C"],
            ["1", "2", "3"],
          ],
        },
      },
      {
        id: "list1",
        type: "list",
        content: { text: "Item 1" },
        children: [
          { id: "list1-1", type: "list", content: { text: "Sub-item" } },
        ],
      },
    ];

    virtualizer.setBlocks(blocks);
    const totalHeight = virtualizer.getTotalHeight();
    expect(totalHeight).toBeGreaterThan(0);

    // Each block type should have a distinct height
    const heights = blocks.map((_, i) => virtualizer.getBlockHeight(i));
    expect(new Set(heights).size).toBeGreaterThan(1); // not all the same
  });

  it("should handle incremental updates without full rebuild", () => {
    const virtualizer = new BlockVirtualizer({
      containerWidth: 800,
      measurers: builtinMeasurers,
    });

    const blocks = makeBlocks(100);
    virtualizer.setBlocks(blocks);

    const heightBefore = virtualizer.getTotalHeight();

    // Insert a heading in the middle
    virtualizer.insertBlock(50, {
      id: "new-heading",
      type: "heading",
      content: { text: "New Section", level: 1 },
    });

    expect(virtualizer.getBlockCount()).toBe(101);
    expect(virtualizer.getTotalHeight()).toBeGreaterThan(heightBefore);

    // Remove it
    virtualizer.removeBlock(50);
    expect(virtualizer.getBlockCount()).toBe(100);
    expect(virtualizer.getTotalHeight()).toBeCloseTo(heightBefore, 5);
  });

  it("should handle scroll position stability", () => {
    const virtualizer = new BlockVirtualizer({
      containerWidth: 800,
      measurers: builtinMeasurers,
      overscan: 5,
    });

    const blocks = makeBlocks(100);
    virtualizer.setBlocks(blocks);

    // Scroll to middle
    const scrollTop = virtualizer.getTotalHeight() / 2;
    const rangeBefore = virtualizer.getVisibleRange(scrollTop, 600);

    // Insert block above viewport
    const heightOfNewBlock = 48; // approximate
    virtualizer.insertBlock(0, {
      id: "inserted-top",
      type: "paragraph",
      content: { text: "Inserted at top" },
    });

    // Calculate adjusted scroll position
    const adjustment = virtualizer.getScrollAdjustment(
      scrollTop,
      0,
      virtualizer.getBlockHeight(0),
    );

    // The adjustment should compensate for the inserted block
    expect(adjustment.delta).toBeGreaterThan(0);
    expect(adjustment.newScrollTop).toBeGreaterThan(scrollTop);
  });
});
