import React, { useRef, useState, useCallback } from "react";
import type { VirtualizedEditorProps } from "../types.js";
import { useBlockVirtualizer } from "../hooks/useBlockVirtualizer.js";

/**
 * Ready-to-use React component that virtualizes a block editor.
 *
 * Provide blocks + renderBlock, and this component handles scroll tracking,
 * virtualization, and spacer divs automatically.
 */
export const VirtualizedEditor: React.FC<VirtualizedEditorProps> = ({
  blocks,
  renderBlock,
  containerWidth: containerWidthProp,
  height = 600,
  font,
  overscan = 5,
  onScroll,
  className,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [measuredWidth, setMeasuredWidth] = useState(0);

  const containerWidth = containerWidthProp ?? measuredWidth ?? 800;
  const viewportHeight = typeof height === "number" ? height : 600;

  const {
    visibleBlocks,
    visibleRange,
    totalHeight,
    topPadding,
    bottomPadding,
  } = useBlockVirtualizer(blocks, {
    containerWidth,
    viewportHeight,
    scrollTop,
    font,
    overscan,
  });

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const st = e.currentTarget.scrollTop;
      setScrollTop(st);
      onScroll?.(st);
    },
    [onScroll],
  );

  // Measure container width on mount
  const containerRefCallback = useCallback(
    (node: HTMLDivElement | null) => {
      if (node) {
        setMeasuredWidth(node.clientWidth);
        (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = node;

        const observer = new ResizeObserver((entries) => {
          for (const entry of entries) {
            setMeasuredWidth(entry.contentRect.width);
          }
        });
        observer.observe(node);
      }
    },
    [],
  );

  return (
    <div
      ref={containerRefCallback}
      className={className}
      onScroll={handleScroll}
      style={{
        height,
        overflow: "auto",
        position: "relative",
      }}
    >
      <div style={{ height: totalHeight, position: "relative" }}>
        <div style={{ height: topPadding, pointerEvents: "none" }} />
        {visibleBlocks.map((block, i) => (
          <div key={block.id} data-virtual-index={visibleRange.start + i}>
            {renderBlock(block, visibleRange.start + i)}
          </div>
        ))}
        <div style={{ height: bottomPadding, pointerEvents: "none" }} />
      </div>
    </div>
  );
};

VirtualizedEditor.displayName = "VirtualizedEditor";
