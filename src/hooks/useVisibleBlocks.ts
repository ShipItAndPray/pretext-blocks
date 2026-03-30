import { useState, useEffect, useRef } from "react";
import type { Block } from "../types.js";
import { useBlockVirtualizer } from "./useBlockVirtualizer.js";

/**
 * Convenience hook that attaches to a container ref and manages scroll state.
 * Returns visible blocks + padding values.
 */
export function useVisibleBlocks(
  blocks: Block[],
  containerRef: React.RefObject<HTMLElement>,
): {
  visibleBlocks: Block[];
  topPadding: number;
  bottomPadding: number;
} {
  const [scrollTop, setScrollTop] = useState(0);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Initial dimensions
    setDimensions({
      width: el.clientWidth,
      height: el.clientHeight,
    });

    const handleScroll = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        setScrollTop(el.scrollTop);
      });
    };

    const handleResize = () => {
      setDimensions({
        width: el.clientWidth,
        height: el.clientHeight,
      });
    };

    el.addEventListener("scroll", handleScroll, { passive: true });
    const observer = new ResizeObserver(handleResize);
    observer.observe(el);

    return () => {
      el.removeEventListener("scroll", handleScroll);
      observer.disconnect();
      cancelAnimationFrame(rafRef.current);
    };
  }, [containerRef]);

  const { visibleBlocks, topPadding, bottomPadding } = useBlockVirtualizer(
    blocks,
    {
      containerWidth: dimensions.width,
      viewportHeight: dimensions.height,
      scrollTop,
    },
  );

  return { visibleBlocks, topPadding, bottomPadding };
}
