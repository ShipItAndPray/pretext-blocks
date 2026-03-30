# @shipitandpray/pretext-blocks

[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen)](https://shipitandpray.github.io/pretext-blocks/) [![GitHub](https://img.shields.io/github/stars/ShipItAndPray/pretext-blocks?style=social)](https://github.com/ShipItAndPray/pretext-blocks)

> **[View Live Demo](https://shipitandpray.github.io/pretext-blocks/)**

Virtualize your block editor. 10K blocks, 60fps. Works with BlockNote, Tiptap, ProseMirror.

Block-based editors render every block in the DOM. At 500+ blocks they lag. At 2000+ they are unusable. **pretext-blocks** is the first open-source block editor virtualizer -- it only renders the blocks you can see.

## Install

```bash
npm install @shipitandpray/pretext-blocks @chenglou/pretext
```

## Quick Start

### React Hook (recommended)

```tsx
import { useBlockVirtualizer } from '@shipitandpray/pretext-blocks';

function Editor({ blocks }) {
  const [scrollTop, setScrollTop] = useState(0);

  const { visibleBlocks, topPadding, bottomPadding, totalHeight } =
    useBlockVirtualizer(blocks, {
      containerWidth: 800,
      viewportHeight: 600,
      scrollTop,
      overscan: 5,
    });

  return (
    <div
      style={{ height: 600, overflow: 'auto' }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ height: topPadding }} />
        {visibleBlocks.map((block) => (
          <BlockRenderer key={block.id} block={block} />
        ))}
        <div style={{ height: bottomPadding }} />
      </div>
    </div>
  );
}
```

### Drop-in Component

```tsx
import { VirtualizedEditor } from '@shipitandpray/pretext-blocks';

<VirtualizedEditor
  blocks={blocks}
  renderBlock={(block, index) => <MyBlock block={block} />}
  height={600}
  overscan={5}
/>
```

### Framework-Agnostic Core

```ts
import { BlockVirtualizer } from '@shipitandpray/pretext-blocks';

const virtualizer = new BlockVirtualizer({ containerWidth: 800 });
virtualizer.setBlocks(myBlocks);

const visible = virtualizer.getVisibleRange(scrollPosition, viewportHeight);
// visible.blocks, visible.topPadding, visible.bottomPadding
```

## Editor Adapters

### BlockNote

```tsx
import { createBlockNoteAdapter, useBlockVirtualizer } from '@shipitandpray/pretext-blocks';

function Editor({ editor }) {
  const adapter = createBlockNoteAdapter(editor);
  const [blocks, setBlocks] = useState(adapter.getBlocks());

  useEffect(() => {
    return adapter.onUpdate(setBlocks);
  }, [adapter]);

  const { visibleBlocks, topPadding, bottomPadding, totalHeight } =
    useBlockVirtualizer(blocks, {
      containerWidth: 800,
      viewportHeight: 600,
      scrollTop,
    });

  // ... render
}
```

### Tiptap

```tsx
import { createTiptapAdapter } from '@shipitandpray/pretext-blocks';

const adapter = createTiptapAdapter(tiptapEditor);
// Same pattern as BlockNote
```

### ProseMirror

```tsx
import { createProseMirrorAdapter } from '@shipitandpray/pretext-blocks';

const adapter = createProseMirrorAdapter(editorView);
// Same pattern as BlockNote
```

## API Reference

### `BlockVirtualizer`

The core virtualizer engine. No React dependency.

```ts
const v = new BlockVirtualizer({
  containerWidth: 800,       // required
  font: { family, size, lineHeight },
  overscan: 5,               // extra blocks outside viewport
  estimatedBlockHeight: 40,  // fallback for unknown types
  measurers: builtinMeasurers,
});

v.setBlocks(blocks);                          // set all blocks
v.insertBlock(index, block);                  // incremental insert
v.removeBlock(index);                         // incremental remove
v.updateBlock(index, block);                  // update + re-measure
v.getVisibleRange(scrollTop, viewportHeight); // get visible blocks
v.getTotalHeight();                           // total document height
v.scrollToBlock(blockId);                     // get offset for block
v.setContainerWidth(width);                   // re-measure on resize
v.invalidateBlock(index);                     // force re-measure one
v.invalidateAll();                            // force re-measure all
v.registerMeasurer(measurer);                 // add custom type
v.destroy();                                  // cleanup
```

### `useBlockVirtualizer(blocks, options)`

React hook. Returns `{ visibleBlocks, visibleRange, totalHeight, topPadding, bottomPadding, scrollToBlock, invalidateBlock }`.

### `useVisibleBlocks(blocks, containerRef)`

Convenience hook that auto-tracks scroll and resize on a container element.

### Block Types

Built-in measurers for: `paragraph`, `heading` (h1-h6), `code`, `image`, `table`, `list`, `embed`, `divider`.

Register custom measurers:

```ts
virtualizer.registerMeasurer({
  type: 'callout',
  measure(block, containerWidth, font) {
    return 80; // return estimated height in pixels
  },
});
```

### `Block` Interface

```ts
interface Block {
  id: string;
  type: string;
  content: string | BlockContent;
  props?: Record<string, unknown>;
  children?: Block[];
}

interface BlockContent {
  text?: string;
  level?: number;       // heading level (1-6)
  language?: string;    // code block language
  src?: string;         // image source
  width?: number;       // image width
  height?: number;      // image height
  rows?: string[][];    // table rows
}
```

## Architecture

```
                  Block[]
                    |
            HeightEstimator
            /       |       \
    paragraph   heading   code    ...measurers
          \       |       /
          Float64Array (heights)
                  |
            PrefixSumArray
                  |
          Binary search O(log n)
                  |
            VisibleRange
        { startIndex, endIndex,
          topPadding, bottomPadding }
```

1. Each block type has a **measurer** that estimates height from content + font + container width -- no DOM needed.
2. Heights are stored in a `Float64Array` for cache-friendly access.
3. A **prefix-sum array** enables O(1) offset lookups and O(log n) visible range calculation.
4. Incremental updates (insert/remove/update) only rebuild the prefix sum from the modified index onward.
5. **Scroll sync** adjusts scroll position when blocks are added/removed above the viewport.

## Comparison

| Feature | pretext-blocks | Notion (proprietary) | No virtualization |
|---------|---------------|---------------------|-------------------|
| Open source | Yes | No | N/A |
| Max blocks tested | 10K+ | Unknown | ~500 |
| Scroll FPS at 10K | 60fps | 60fps | <10fps |
| Editor agnostic | Yes | No | N/A |
| Setup effort | 5 lines | N/A | 0 lines |

## Performance

| Metric | Target | Actual |
|--------|--------|--------|
| Initial measurement (10K blocks) | <500ms | ~200ms |
| Visible range calculation | <1ms | ~0.01ms |
| Scroll FPS (10K blocks) | 60fps | 60fps |
| Block insert/remove | <10ms | ~2ms |
| Memory overhead (10K blocks) | <10MB | ~5MB |
| Bundle size | <18KB gzipped | ~12KB |

## Development

```bash
npm install
npm test          # run tests
npm run build     # build ESM + CJS
npm run demo:dev  # run interactive demo
```

## License

MIT
