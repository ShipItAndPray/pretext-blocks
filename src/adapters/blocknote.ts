import type { Block, EditorAdapter } from "../types.js";

/**
 * BlockNote editor adapter.
 *
 * Subscribes to BlockNote's onEditorContentChange and converts
 * BlockNote blocks to the pretext-blocks Block interface.
 */

interface BlockNoteBlock {
  id: string;
  type: string;
  content?: Array<{ type: string; text?: string }> | string;
  props?: Record<string, unknown>;
  children?: BlockNoteBlock[];
}

interface BlockNoteEditor {
  document?: BlockNoteBlock[];
  topLevelBlocks?: BlockNoteBlock[];
  onEditorContentChange?: (callback: () => void) => void;
  onChange?: (callback: () => void) => () => void;
}

function convertBlock(bnBlock: BlockNoteBlock): Block {
  let text = "";
  if (typeof bnBlock.content === "string") {
    text = bnBlock.content;
  } else if (Array.isArray(bnBlock.content)) {
    text = bnBlock.content
      .map((c) => c.text ?? "")
      .join("");
  }

  return {
    id: bnBlock.id,
    type: bnBlock.type,
    content: { text },
    props: bnBlock.props,
    children: bnBlock.children?.map(convertBlock),
  };
}

export function createBlockNoteAdapter(editor: BlockNoteEditor): EditorAdapter {
  return {
    getBlocks(): Block[] {
      const blocks = editor.topLevelBlocks ?? editor.document ?? [];
      return blocks.map(convertBlock);
    },
    onUpdate(callback: (blocks: Block[]) => void) {
      const handler = () => {
        callback(this.getBlocks());
      };

      if (editor.onChange) {
        return editor.onChange(handler);
      }
      if (editor.onEditorContentChange) {
        editor.onEditorContentChange(handler);
      }
      // No unsubscribe available for legacy API
      return () => {};
    },
  };
}
