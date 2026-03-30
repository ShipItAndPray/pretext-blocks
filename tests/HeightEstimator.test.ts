import { describe, it, expect } from "vitest";
import { HeightEstimator } from "../src/core/HeightEstimator.js";
import { paragraphMeasurer } from "../src/measurers/paragraph.js";
import type { Block, FontConfig } from "../src/types.js";

const font: FontConfig = {
  family: "Inter, sans-serif",
  size: 16,
  lineHeight: 1.5,
};

describe("HeightEstimator", () => {
  it("should use fallback for unknown block types", () => {
    const estimator = new HeightEstimator([], 42);
    const block: Block = { id: "1", type: "unknown", content: "" };
    expect(estimator.measure(block, 800)).toBe(42);
  });

  it("should dispatch to registered measurer", () => {
    const estimator = new HeightEstimator([paragraphMeasurer]);
    const block: Block = {
      id: "1",
      type: "paragraph",
      content: { text: "Hello" },
    };
    const h = estimator.measure(block, 800, font);
    expect(h).toBeGreaterThan(0);
    expect(h).not.toBe(40); // not the fallback
  });

  it("should allow runtime registration", () => {
    const estimator = new HeightEstimator();
    const block: Block = {
      id: "1",
      type: "paragraph",
      content: { text: "Hello" },
    };

    // Before registration, falls back
    expect(estimator.measure(block, 800)).toBe(40);

    estimator.register(paragraphMeasurer);
    const h = estimator.measure(block, 800, font);
    expect(h).toBeGreaterThan(0);
  });

  it("should track accuracy", () => {
    const estimator = new HeightEstimator([paragraphMeasurer]);
    expect(estimator.getAccuracy("paragraph")).toBeNull();

    estimator.recordActual("paragraph", 48, 50);
    estimator.recordActual("paragraph", 48, 52);

    const accuracy = estimator.getAccuracy("paragraph");
    expect(accuracy).not.toBeNull();
    expect(accuracy!).toBe(3); // (2 + 4) / 2
  });
});
