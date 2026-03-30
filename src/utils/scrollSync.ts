/**
 * Scroll position management.
 *
 * When blocks are inserted/removed above the viewport, the scroll position
 * must be adjusted to keep the same content visible.
 */
export interface ScrollAdjustment {
  delta: number;
  newScrollTop: number;
}

/**
 * Calculate scroll adjustment after a structural change.
 *
 * @param currentScrollTop - Current scroll position
 * @param changeIndex - Index where the change occurred
 * @param heightDelta - Height difference (positive = content added, negative = removed)
 * @param firstVisibleIndex - First currently visible block index
 */
export function calculateScrollAdjustment(
  currentScrollTop: number,
  changeIndex: number,
  heightDelta: number,
  firstVisibleIndex: number,
): ScrollAdjustment {
  // Only adjust if the change is above the visible area
  if (changeIndex < firstVisibleIndex) {
    const newScrollTop = Math.max(0, currentScrollTop + heightDelta);
    return { delta: heightDelta, newScrollTop };
  }
  return { delta: 0, newScrollTop: currentScrollTop };
}
