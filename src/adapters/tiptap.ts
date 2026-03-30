import type { Block, EditorAdapter } from "../types.js";

/**
 * Tiptap editor adapter.
 *
 * Walks Tiptap's ProseMirror document tree and converts nodes to Blocks.
 * Subscribes to Tiptap's onTransaction for updates.
 */

interface TiptapNode {
  type: { name: string };
  attrs?: Record<string, unknown>;
  textContent?: string;
  content?: { forEach: (cb: (node: TiptapNode) => void) => void };
}

interface TiptapEditor {
  state: { doc: TiptapNode };
  on: (event: string, callback: () => void) => void;
  off: (event: string, callback: () => void) => void;
}

let blockIdCounter = 0;

function convertNode(node: TiptapNode): Block {
  return {
    id: (node.attrs?.id as string) ?? `tiptap-${blockIdCounter++}`,
    type: node.type.name,
    content: { text: node.textContent ?? "" },
    props: node.attrs as Record<string, unknown>,
  };
}

export function createTiptapAdapter(editor: TiptapEditor): EditorAdapter {
  return {
    getBlocks(): Block[] {
      const blocks: Block[] = [];
      editor.state.doc.content?.forEach((node) => {
        blocks.push(convertNode(node));
      });
      return blocks;
    },
    onUpdate(callback: (blocks: Block[]) => void) {
      const handler = () => {
        callback(this.getBlocks());
      };
      editor.on("transaction", handler);
      return () => {
        editor.off("transaction", handler);
      };
    },
  };
}
