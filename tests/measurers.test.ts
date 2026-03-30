import { describe, it, expect } from "vitest";
import { paragraphMeasurer } from "../src/measurers/paragraph.js";
import { headingMeasurer } from "../src/measurers/heading.js";
import { codeMeasurer } from "../src/measurers/code.js";
import { imageMeasurer } from "../src/measurers/image.js";
import { tableMeasurer } from "../src/measurers/table.js";
import { listMeasurer } from "../src/measurers/list.js";
import { embedMeasurer } from "../src/measurers/embed.js";
import { dividerMeasurer } from "../src/measurers/divider.js";
import type { Block, FontConfig } from "../src/types.js";

const font: FontConfig = {
  family: "Inter, sans-serif",
  size: 16,
  lineHeight: 1.5,
  weight: 400,
};

const WIDTH = 800;

function block(type: string, content: Record<string, unknown> = {}): Block {
  return { id: "test", type, content: content as any };
}

describe("paragraphMeasurer", () => {
  it("should measure a short paragraph", () => {
    const b = block("paragraph", { text: "Hello world" });
    const h = paragraphMeasurer.measure(b, WIDTH, font);
    expect(h).toBeGreaterThan(0);
    expect(h).toBeLessThan(100);
  });

  it("should measure a long paragraph (wrapping)", () => {
    const b = block("paragraph", { text: "A".repeat(1000) });
    const h = paragraphMeasurer.measure(b, WIDTH, font);
    expect(h).toBeGreaterThan(48); // should be multi-line
  });

  it("should measure empty paragraph", () => {
    const b = block("paragraph", { text: "" });
    const h = paragraphMeasurer.measure(b, WIDTH, font);
    expect(h).toBeGreaterThan(0); // still has padding
  });

  it("should handle string content", () => {
    const b: Block = { id: "test", type: "paragraph", content: "Direct string" };
    const h = paragraphMeasurer.measure(b, WIDTH, font);
    expect(h).toBeGreaterThan(0);
  });
});

describe("headingMeasurer", () => {
  it("should measure h1 taller than paragraph", () => {
    const text = "Hello world";
    const paraH = paragraphMeasurer.measure(
      block("paragraph", { text }),
      WIDTH,
      font,
    );
    const h1H = headingMeasurer.measure(
      block("heading", { text, level: 1 }),
      WIDTH,
      font,
    );
    expect(h1H).toBeGreaterThan(paraH);
  });

  it("should measure h1 > h2 > h3", () => {
    const text = "Heading text";
    const h1 = headingMeasurer.measure(
      block("heading", { text, level: 1 }),
      WIDTH,
      font,
    );
    const h2 = headingMeasurer.measure(
      block("heading", { text, level: 2 }),
      WIDTH,
      font,
    );
    const h3 = headingMeasurer.measure(
      block("heading", { text, level: 3 }),
      WIDTH,
      font,
    );
    expect(h1).toBeGreaterThan(h2);
    expect(h2).toBeGreaterThan(h3);
  });
});

describe("codeMeasurer", () => {
  it("should measure single-line code", () => {
    const b = block("code", { text: "const x = 1;" });
    const h = codeMeasurer.measure(b, WIDTH, font);
    expect(h).toBeGreaterThan(0);
  });

  it("should measure multi-line code by newlines", () => {
    const code = Array.from({ length: 20 }, (_, i) => `line ${i}`).join("\n");
    const b = block("code", { text: code });
    const h = codeMeasurer.measure(b, WIDTH, font);

    const singleLine = codeMeasurer.measure(
      block("code", { text: "x" }),
      WIDTH,
      font,
    );
    expect(h).toBeGreaterThan(singleLine * 5);
  });
});

describe("imageMeasurer", () => {
  it("should scale image to container width", () => {
    const b = block("image", { width: 1600, height: 900 });
    const h = imageMeasurer.measure(b, 800, font);
    // 900/1600 * 800 = 450 + margin
    expect(h).toBeCloseTo(450 + 16, 0);
  });

  it("should use default height when dimensions unknown", () => {
    const b = block("image", {});
    const h = imageMeasurer.measure(b, WIDTH, font);
    expect(h).toBe(300 + 16);
  });
});

describe("tableMeasurer", () => {
  it("should measure a simple 2x2 table", () => {
    const b = block("table", {
      rows: [
        ["A", "B"],
        ["C", "D"],
      ],
    });
    const h = tableMeasurer.measure(b, WIDTH, font);
    expect(h).toBeGreaterThan(0);
  });

  it("should return header height for empty table", () => {
    const b = block("table", { rows: [] });
    const h = tableMeasurer.measure(b, WIDTH, font);
    expect(h).toBe(40 + 16); // header + margin
  });
});

describe("listMeasurer", () => {
  it("should measure a flat list item", () => {
    const b: Block = {
      id: "test",
      type: "list",
      content: { text: "Item text" },
    };
    const h = listMeasurer.measure(b, WIDTH, font);
    expect(h).toBeGreaterThan(0);
  });

  it("should handle nested list items", () => {
    const b: Block = {
      id: "test",
      type: "list",
      content: { text: "Parent" },
      children: [
        { id: "child-1", type: "list", content: { text: "Child 1" } },
        { id: "child-2", type: "list", content: { text: "Child 2" } },
      ],
    };
    const flat: Block = {
      id: "test",
      type: "list",
      content: { text: "Parent" },
    };
    const nestedH = listMeasurer.measure(b, WIDTH, font);
    const flatH = listMeasurer.measure(flat, WIDTH, font);
    expect(nestedH).toBeGreaterThan(flatH);
  });
});

describe("embedMeasurer", () => {
  it("should use default height", () => {
    const b = block("embed", {});
    const h = embedMeasurer.measure(b, WIDTH, font);
    expect(h).toBe(400 + 16);
  });

  it("should use custom height from props", () => {
    const b: Block = { id: "test", type: "embed", content: "", props: { height: 200 } };
    const h = embedMeasurer.measure(b, WIDTH, font);
    expect(h).toBe(200 + 16);
  });
});

describe("dividerMeasurer", () => {
  it("should return fixed height", () => {
    const b = block("divider", {});
    const h = dividerMeasurer.measure(b, WIDTH, font);
    expect(h).toBe(33);
  });
});
