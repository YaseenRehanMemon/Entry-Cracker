"use client";

import { memo } from "react";
import "katex/dist/katex.min.css";
import katex from "katex";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderMath(text: string): string {
  // Display math: $$...$$
  let result = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, math) => {
    try {
      return katex.renderToString(math.trim(), { displayMode: true, throwOnError: false });
    } catch {
      return `<span class="text-error">${escapeHtml(math)}</span>`;
    }
  });

  // Inline math: $...$
  result = result.replace(/\$([^\$]+?)\$/g, (_, math) => {
    try {
      return katex.renderToString(math.trim(), { displayMode: false, throwOnError: false });
    } catch {
      return `<span class="text-error">${escapeHtml(math)}</span>`;
    }
  });

  return result;
}

function MathText({ text, className }: { text: string; className?: string }) {
  if (!text) return null;

  const hasMath = text.includes("$");
  if (!hasMath) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: renderMath(text) }}
    />
  );
}

export default memo(MathText);
