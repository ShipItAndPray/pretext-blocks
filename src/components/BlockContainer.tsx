import React, { useRef, useEffect } from "react";
import type { Block } from "../types.js";

export interface BlockContainerProps {
  block: Block;
  index: number;
  children: React.ReactNode;
  onHeightChange?: (index: number, height: number) => void;
}

/**
 * Container for a single block that reports its actual rendered height.
 * This enables the virtualizer to correct its estimates after rendering.
 */
export const BlockContainer: React.FC<BlockContainerProps> = React.memo(
  ({ block, index, children, onHeightChange }) => {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (!ref.current || !onHeightChange) return;

      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
          onHeightChange(index, height);
        }
      });

      observer.observe(ref.current);
      return () => observer.disconnect();
    }, [index, onHeightChange]);

    return (
      <div
        ref={ref}
        data-block-id={block.id}
        data-block-type={block.type}
        data-block-index={index}
      >
        {children}
      </div>
    );
  },
);

BlockContainer.displayName = "BlockContainer";
