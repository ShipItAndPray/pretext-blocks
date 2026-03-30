import type { Block, BlockMeasurer, FontConfig } from "../types.js";
import { DEFAULT_FONT } from "../types.js";

/**
 * HeightEstimator dispatches to registered measurers by block type.
 * Falls back to estimatedBlockHeight for unregistered types.
 */
export class HeightEstimator {
  private measurers = new Map<string, BlockMeasurer>();
  private fallbackHeight: number;
  private _accuracyTracker = new Map<
    string,
    { totalError: number; count: number }
  >();

  constructor(
    measurers: BlockMeasurer[] = [],
    fallbackHeight = 40,
  ) {
    for (const m of measurers) {
      this.measurers.set(m.type, m);
    }
    this.fallbackHeight = fallbackHeight;
  }

  register(measurer: BlockMeasurer): void {
    this.measurers.set(measurer.type, measurer);
  }

  measure(block: Block, containerWidth: number, font?: FontConfig): number {
    const f = font ?? DEFAULT_FONT;
    const measurer = this.measurers.get(block.type);
    if (measurer) {
      return measurer.measure(block, containerWidth, f);
    }
    return this.fallbackHeight;
  }

  /** Record actual height for accuracy tracking (dev mode). */
  recordActual(blockType: string, estimated: number, actual: number): void {
    const tracker = this._accuracyTracker.get(blockType) ?? {
      totalError: 0,
      count: 0,
    };
    tracker.totalError += Math.abs(estimated - actual);
    tracker.count += 1;
    this._accuracyTracker.set(blockType, tracker);

    if (
      process.env.NODE_ENV !== "production" &&
      tracker.count > 10 &&
      tracker.totalError / tracker.count > estimated * 0.1
    ) {
      console.warn(
        `[pretext-blocks] Measurer for "${blockType}" is off by >10% on average (${(tracker.totalError / tracker.count).toFixed(1)}px). Consider improving the measurer.`,
      );
    }
  }

  getAccuracy(blockType: string): number | null {
    const tracker = this._accuracyTracker.get(blockType);
    if (!tracker || tracker.count === 0) return null;
    return tracker.totalError / tracker.count;
  }
}
