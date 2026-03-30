// Types
export type {
  Block,
  BlockContent,
  FontConfig,
  BlockMeasurer,
  BlockVirtualizerOptions,
  VisibleRange,
  VirtualizedEditorProps,
  EditorAdapter,
} from "./types.js";

export { DEFAULT_FONT, BLOCK_PADDING_X, BLOCK_PADDING_Y } from "./types.js";

// Core
export { BlockVirtualizer } from "./core/BlockVirtualizer.js";
export { HeightEstimator } from "./core/HeightEstimator.js";
export { calculateVisibleRange } from "./core/VisibleRange.js";
export { BlockTypeRegistry } from "./core/BlockTypeRegistry.js";

// Measurers
export {
  paragraphMeasurer,
  headingMeasurer,
  codeMeasurer,
  imageMeasurer,
  tableMeasurer,
  listMeasurer,
  embedMeasurer,
  dividerMeasurer,
  builtinMeasurers,
} from "./measurers/index.js";

// Hooks
export { useBlockVirtualizer } from "./hooks/useBlockVirtualizer.js";
export { useVisibleBlocks } from "./hooks/useVisibleBlocks.js";

// Adapters
export { createBlockNoteAdapter } from "./adapters/blocknote.js";
export { createTiptapAdapter } from "./adapters/tiptap.js";
export { createProseMirrorAdapter } from "./adapters/prosemirror.js";
export { createGenericAdapter } from "./adapters/generic.js";

// Components
export { VirtualizedEditor } from "./components/VirtualizedEditor.js";
export { BlockContainer } from "./components/BlockContainer.js";

// Utils
export { PrefixSumArray } from "./utils/prefixSum.js";
export { calculateScrollAdjustment } from "./utils/scrollSync.js";
