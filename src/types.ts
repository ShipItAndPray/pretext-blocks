/** A single block in a block-based editor. */
export interface Block {
  id: string;
  type: string;
  content: string | BlockContent;
  props?: Record<string, unknown>;
  children?: Block[];
}

/** Structured content for typed blocks. */
export interface BlockContent {
  text?: string;
  level?: number;
  language?: string;
  src?: string;
  width?: number;
  height?: number;
  rows?: string[][];
}

/** Font configuration used by measurers. */
export interface FontConfig {
  family: string;
  size: number;
  lineHeight: number;
  weight?: number | string;
}

/** A measurer that can estimate the height of a specific block type. */
export interface BlockMeasurer {
  type: string;
  measure(block: Block, containerWidth: number, font: FontConfig): number;
}

/** Options for creating a BlockVirtualizer. */
export interface BlockVirtualizerOptions {
  containerWidth: number;
  font?: FontConfig;
  overscan?: number;
  estimatedBlockHeight?: number;
  measurers?: BlockMeasurer[];
}

/** The visible range returned by getVisibleRange. */
export interface VisibleRange {
  startIndex: number;
  endIndex: number;
  blocks: Block[];
  topPadding: number;
  bottomPadding: number;
}

/** Props for the VirtualizedEditor React component. */
export interface VirtualizedEditorProps {
  blocks: Block[];
  renderBlock: (block: Block, index: number) => React.ReactNode;
  containerWidth?: number;
  height?: number | string;
  font?: FontConfig;
  overscan?: number;
  onScroll?: (scrollTop: number) => void;
  className?: string;
}

/** Adapter interface for editor integrations. */
export interface EditorAdapter {
  getBlocks: () => Block[];
  onUpdate: (callback: (blocks: Block[]) => void) => () => void;
}

/** Default font config. */
export const DEFAULT_FONT: FontConfig = {
  family: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
  size: 16,
  lineHeight: 1.5,
  weight: 400,
};

/** Default block padding in pixels. */
export const BLOCK_PADDING_Y = 4;
export const BLOCK_PADDING_X = 0;
