import type { Block, EditorAdapter } from "../types.js";

/**
 * ProseMirror adapter.
 *
 * Direct ProseMirror EditorView integration.
 * Uses view.state.doc.forEach() to extract blocks.
 */

interface PMNode {
  type: { name: string };
  attrs?: Record<string, unknown>;
  textContent?: string;
}

interface PMDoc {
  forEach: (cb: (node: PMNode, offset: number, index: number) => void) => void;
}

interface PMEditorView {
  state: { doc: PMDoc };
  dispatch: (tr: unknown) => void;
  dom: unknown;
}

let pmBlockId = 0;

function convertNode(node: PMNode): Block {
  return {
    id: (node.attrs?.id as string) ?? `pm-${pmBlockId++}`,
    type: node.type.name,
    content: { text: node.textContent ?? "" },
    props: node.attrs as Record<string, unknown>,
  };
}

export function createProseMirrorAdapter(view: PMEditorView): EditorAdapter {
  let originalDispatch = view.dispatch;
  let listeners = new Set<(blocks: Block[]) => void>();

  const getBlocks = (): Block[] => {
    const blocks: Block[] = [];
    view.state.doc.forEach((node) => {
      blocks.push(convertNode(node));
    });
    return blocks;
  };

  return {
    getBlocks,
    onUpdate(callback: (blocks: Block[]) => void) {
      listeners.add(callback);

      // Intercept dispatch to detect changes
      if (listeners.size === 1) {
        const origDispatch = view.dispatch.bind(view);
        view.dispatch = (tr: unknown) => {
          origDispatch(tr);
          const blocks = getBlocks();
          for (const cb of listeners) {
            cb(blocks);
          }
        };
      }

      return () => {
        listeners.delete(callback);
        if (listeners.size === 0) {
          view.dispatch = originalDispatch;
        }
      };
    },
  };
}
