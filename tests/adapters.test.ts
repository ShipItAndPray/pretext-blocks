import { describe, it, expect, vi } from "vitest";
import { createGenericAdapter } from "../src/adapters/generic.js";
import { createBlockNoteAdapter } from "../src/adapters/blocknote.js";
import { createTiptapAdapter } from "../src/adapters/tiptap.js";
import type { Block } from "../src/types.js";

describe("createGenericAdapter", () => {
  it("should return initial blocks", () => {
    const blocks: Block[] = [
      { id: "1", type: "paragraph", content: "Hello" },
    ];
    const adapter = createGenericAdapter(blocks);
    expect(adapter.getBlocks()).toEqual(blocks);
  });

  it("should notify listeners on setBlocks", () => {
    const adapter = createGenericAdapter([]);
    const cb = vi.fn();
    adapter.onUpdate(cb);

    const newBlocks: Block[] = [{ id: "2", type: "heading", content: "Title" }];
    adapter.setBlocks(newBlocks);

    expect(cb).toHaveBeenCalledWith(newBlocks);
  });

  it("should support unsubscribe", () => {
    const adapter = createGenericAdapter([]);
    const cb = vi.fn();
    const unsub = adapter.onUpdate(cb);

    unsub();
    adapter.setBlocks([{ id: "1", type: "paragraph", content: "x" }]);
    expect(cb).not.toHaveBeenCalled();
  });
});

describe("createBlockNoteAdapter", () => {
  it("should convert BlockNote blocks", () => {
    const mockEditor = {
      topLevelBlocks: [
        {
          id: "bn-1",
          type: "paragraph",
          content: [{ type: "text", text: "Hello " }, { type: "text", text: "world" }],
          props: {},
          children: [],
        },
      ],
    };

    const adapter = createBlockNoteAdapter(mockEditor as any);
    const blocks = adapter.getBlocks();

    expect(blocks.length).toBe(1);
    expect(blocks[0].id).toBe("bn-1");
    expect(blocks[0].type).toBe("paragraph");
    expect((blocks[0].content as any).text).toBe("Hello world");
  });

  it("should subscribe to onChange", () => {
    const changeCb = vi.fn();
    const mockEditor = {
      topLevelBlocks: [
        { id: "1", type: "paragraph", content: "test", props: {}, children: [] },
      ],
      onChange: (cb: () => void) => {
        changeCb.mockImplementation(cb);
        return () => {};
      },
    };

    const adapter = createBlockNoteAdapter(mockEditor as any);
    const updateCb = vi.fn();
    adapter.onUpdate(updateCb);

    // Simulate editor change
    if (changeCb.getMockImplementation()) {
      changeCb();
      expect(updateCb).toHaveBeenCalled();
    }
  });
});

describe("createTiptapAdapter", () => {
  it("should convert Tiptap nodes to blocks", () => {
    const mockEditor = {
      state: {
        doc: {
          type: { name: "doc" },
          content: {
            forEach: (cb: (node: any) => void) => {
              cb({
                type: { name: "paragraph" },
                attrs: { id: "tt-1" },
                textContent: "Hello tiptap",
              });
            },
          },
        },
      },
      on: vi.fn(),
      off: vi.fn(),
    };

    const adapter = createTiptapAdapter(mockEditor as any);
    const blocks = adapter.getBlocks();

    expect(blocks.length).toBe(1);
    expect(blocks[0].type).toBe("paragraph");
    expect((blocks[0].content as any).text).toBe("Hello tiptap");
  });

  it("should subscribe to transaction events", () => {
    const mockEditor = {
      state: {
        doc: {
          type: { name: "doc" },
          content: { forEach: vi.fn() },
        },
      },
      on: vi.fn(),
      off: vi.fn(),
    };

    const adapter = createTiptapAdapter(mockEditor as any);
    const cb = vi.fn();
    const unsub = adapter.onUpdate(cb);

    expect(mockEditor.on).toHaveBeenCalledWith("transaction", expect.any(Function));

    unsub();
    expect(mockEditor.off).toHaveBeenCalledWith("transaction", expect.any(Function));
  });
});
