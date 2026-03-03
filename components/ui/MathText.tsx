"use client";

import { memo } from "react";
import "katex/dist/katex.min.css";
import katex from "katex";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

function renderMath(text: string): string {
  // Split into alternating plain-text and math-expression tokens
  const tokens = text.split(/(\$\$[\s\S]+?\$\$|\$[^\$]+?\$)/g);

  return tokens
    .map((token, i) => {
      // Odd-indexed tokens are captured math expressions
      if (i % 2 === 1) {
        const isDisplay = token.startsWith("$$");
        const math = isDisplay ? token.slice(2, -2).trim() : token.slice(1, -1).trim();
        try {
          return katex.renderToString(math, { displayMode: isDisplay, throwOnError: false });
        } catch {
          return `<span class="text-error">${escapeHtml(math)}</span>`;
        }
      }
      // Even-indexed tokens are plain text — escape to prevent XSS
      return escapeHtml(token).replace(/\n/g, "<br />");
    })
    .join("");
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
