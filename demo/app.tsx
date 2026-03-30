import React, { useState, useRef, useCallback, useEffect } from "react";
import { createRoot } from "react-dom/client";
import type { Block, BlockContent } from "../src/types.js";
import { BlockVirtualizer } from "../src/core/BlockVirtualizer.js";
import { builtinMeasurers } from "../src/measurers/index.js";
import "./styles.css";

// --- Block Generation ---

const LOREM = [
  "The quick brown fox jumps over the lazy dog.",
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
  "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
  "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.",
  "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit.",
  "At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium.",
  "Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit.",
  "Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet.",
];

const CODE_SAMPLES = [
  `function fibonacci(n) {\n  if (n <= 1) return n;\n  return fibonacci(n - 1) + fibonacci(n - 2);\n}`,
  `const result = await fetch('/api/data')\n  .then(res => res.json())\n  .catch(err => console.error(err));`,
  `class VirtualList {\n  constructor(items, viewportHeight) {\n    this.items = items;\n    this.viewport = viewportHeight;\n    this.scrollTop = 0;\n  }\n\n  getVisibleRange() {\n    // Binary search for start index\n    return { start: 0, end: 10 };\n  }\n}`,
  `import { useEffect, useState } from 'react';\n\nexport function useDebounce(value, delay) {\n  const [debounced, setDebounced] = useState(value);\n  useEffect(() => {\n    const timer = setTimeout(() => setDebounced(value), delay);\n    return () => clearTimeout(timer);\n  }, [value, delay]);\n  return debounced;\n}`,
];

function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateBlocks(count: number): Block[] {
  const blocks: Block[] = [];
  let sectionIndex = 0;

  for (let i = 0; i < count; i++) {
    const roll = Math.random();

    if (i % 200 === 0) {
      sectionIndex++;
      blocks.push({
        id: `block-${i}`,
        type: "heading",
        content: { text: `Section ${sectionIndex}: ${randomPick(["Architecture", "Performance", "API Design", "Testing", "Deployment", "Security"])}`, level: 1 },
      });
    } else if (i % 50 === 0) {
      blocks.push({
        id: `block-${i}`,
        type: "heading",
        content: { text: `${randomPick(["Overview", "Implementation", "Best Practices", "Examples", "Benchmarks"])}`, level: 2 },
      });
    } else if (i % 30 === 0) {
      blocks.push({
        id: `block-${i}`,
        type: "heading",
        content: { text: randomPick(["Key Concepts", "Usage Notes", "Configuration", "Troubleshooting"]), level: 3 },
      });
    } else if (roll < 0.05) {
      blocks.push({
        id: `block-${i}`,
        type: "code",
        content: { text: randomPick(CODE_SAMPLES), language: "javascript" },
      });
    } else if (roll < 0.08) {
      blocks.push({
        id: `block-${i}`,
        type: "image",
        content: { width: 800, height: 300 + Math.floor(Math.random() * 200), src: `placeholder-${i}.jpg` },
      });
    } else if (roll < 0.1) {
      blocks.push({
        id: `block-${i}`,
        type: "divider",
        content: "",
      });
    } else if (roll < 0.13) {
      blocks.push({
        id: `block-${i}`,
        type: "table",
        content: {
          rows: [
            ["Property", "Type", "Default"],
            ["overscan", "number", "5"],
            ["height", "number", "600"],
          ],
        },
      });
    } else if (roll < 0.18) {
      blocks.push({
        id: `block-${i}`,
        type: "list",
        content: { text: randomPick(LOREM).slice(0, 60) },
        children: [
          { id: `block-${i}-a`, type: "list", content: { text: "First sub-item with detail" } },
          { id: `block-${i}-b`, type: "list", content: { text: "Second sub-item" } },
        ],
      });
    } else {
      // Paragraphs with varying length
      const sentences = Math.floor(Math.random() * 3) + 1;
      const text = Array.from({ length: sentences }, () => randomPick(LOREM)).join(" ");
      blocks.push({
        id: `block-${i}`,
        type: "paragraph",
        content: { text },
      });
    }
  }
  return blocks;
}

// --- Block Renderer ---

function renderBlockContent(block: Block, index: number): React.ReactNode {
  const content = typeof block.content === "string" ? block.content : (block.content as BlockContent);
  const text = typeof content === "string" ? content : content?.text ?? "";

  switch (block.type) {
    case "heading": {
      const level = typeof content === "object" ? content?.level ?? 1 : 1;
      return (
        <div className={`block block-heading-${level}`} style={{ position: "relative" }}>
          <span className="block-index">{index}</span>
          {text}
        </div>
      );
    }
    case "code":
      return (
        <div style={{ position: "relative" }}>
          <span className="block-index" style={{ top: 12 }}>{index}</span>
          <pre className="block-code">{text}</pre>
        </div>
      );
    case "image": {
      const h = typeof content === "object" ? content?.height ?? 300 : 300;
      return (
        <div style={{ position: "relative" }}>
          <span className="block-index">{index}</span>
          <div className="block-image" style={{ height: Math.min(h, 400) }}>
            Image placeholder ({typeof content === "object" ? content?.width : "?"}x{h})
          </div>
        </div>
      );
    }
    case "divider":
      return (
        <div style={{ position: "relative" }}>
          <span className="block-index">{index}</span>
          <hr className="block-divider" />
        </div>
      );
    case "table": {
      const rows = typeof content === "object" ? content?.rows ?? [] : [];
      return (
        <div style={{ position: "relative" }}>
          <span className="block-index">{index}</span>
          <table className="block-table">
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    ri === 0 ? <th key={ci}>{cell}</th> : <td key={ci}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "list":
      return (
        <div style={{ position: "relative" }}>
          <span className="block-index">{index}</span>
          <div className="block-list">
            - {text}
            {block.children?.map((child) => (
              <div key={child.id} style={{ paddingLeft: 20 }}>
                - {typeof child.content === "string" ? child.content : (child.content as BlockContent)?.text}
              </div>
            ))}
          </div>
        </div>
      );
    default:
      return (
        <div className="block block-paragraph" style={{ position: "relative" }}>
          <span className="block-index">{index}</span>
          {text}
        </div>
      );
  }
}

// --- App ---

function App() {
  const [blockCount, setBlockCount] = useState(10000);
  const [virtualized, setVirtualized] = useState(true);
  const [blocks, setBlocks] = useState<Block[]>(() => generateBlocks(blockCount));
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [fps, setFps] = useState(60);
  const [renderedCount, setRenderedCount] = useState(0);

  // Virtualizer instance
  const virtualizerRef = useRef<BlockVirtualizer | null>(null);
  if (!virtualizerRef.current) {
    virtualizerRef.current = new BlockVirtualizer({
      containerWidth: 800,
      measurers: builtinMeasurers,
      overscan: 5,
    });
  }

  const virtualizer = virtualizerRef.current;

  useEffect(() => {
    const newBlocks = generateBlocks(blockCount);
    setBlocks(newBlocks);
    virtualizer.setBlocks(newBlocks);
  }, [blockCount]);

  useEffect(() => {
    virtualizer.setBlocks(blocks);
  }, [blocks]);

  // FPS counter
  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let animId: number;

    const tick = () => {
      frameCount++;
      const now = performance.now();
      if (now - lastTime >= 1000) {
        setFps(frameCount);
        frameCount = 0;
        lastTime = now;
      }
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  // Get visible range
  const viewportHeight = typeof window !== "undefined" ? window.innerHeight * 0.7 : 600;
  const range = virtualizer.getVisibleRange(scrollTop, viewportHeight);

  useEffect(() => {
    setRenderedCount(virtualized ? range.blocks.length : blocks.length);
  }, [virtualized, range.blocks.length, blocks.length]);

  return (
    <div className="app">
      <div className="header">
        <h1>pretext-blocks</h1>
        <p>Block editor virtualization engine. Smooth scrolling with 10K+ blocks.</p>
      </div>

      <div className="controls">
        <button
          className={blockCount === 1000 ? "active" : ""}
          onClick={() => setBlockCount(1000)}
        >
          1K Blocks
        </button>
        <button
          className={blockCount === 5000 ? "active" : ""}
          onClick={() => setBlockCount(5000)}
        >
          5K Blocks
        </button>
        <button
          className={blockCount === 10000 ? "active" : ""}
          onClick={() => setBlockCount(10000)}
        >
          10K Blocks
        </button>
        <button
          className={virtualized ? "active" : ""}
          onClick={() => setVirtualized(!virtualized)}
        >
          {virtualized ? "Virtualized: ON" : "Virtualized: OFF"}
        </button>
      </div>

      <div className="stats">
        <div className="stat">
          <span className="stat-label">Total blocks:</span>
          <span className="stat-value">{blocks.length.toLocaleString()}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Rendered:</span>
          <span className="stat-value">{renderedCount}</span>
        </div>
        <div className="stat">
          <span className="stat-label">FPS:</span>
          <span className="stat-value">{fps}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Total height:</span>
          <span className="stat-value">{Math.round(virtualizer.getTotalHeight()).toLocaleString()}px</span>
        </div>
        <div className="stat">
          <span className="stat-label">Scroll:</span>
          <span className="stat-value">{Math.round(scrollTop)}px</span>
        </div>
      </div>

      <div className="editor-container">
        <div
          ref={scrollRef}
          className="editor-scroll"
          onScroll={handleScroll}
        >
          {virtualized ? (
            <div style={{ height: virtualizer.getTotalHeight(), position: "relative" }}>
              <div style={{ height: range.topPadding }} />
              {range.blocks.map((block, i) => (
                <div key={block.id}>
                  {renderBlockContent(block, range.startIndex + i)}
                </div>
              ))}
              <div style={{ height: range.bottomPadding }} />
            </div>
          ) : (
            <div>
              {blocks.map((block, i) => (
                <div key={block.id}>
                  {renderBlockContent(block, i)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Mount ---
const root = document.getElementById("root");
if (root) {
  createRoot(root).render(<App />);
}
