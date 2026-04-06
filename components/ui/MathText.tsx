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

const SUPERSCRIPT_MAP: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁺": "+",
  "⁻": "-",
};

const UNIT_SYMBOLS = [
  "mol",
  "rad",
  "Hz",
  "Pa",
  "kg",
  "km",
  "cm",
  "mm",
  "mg",
  "ms",
  "μs",
  "us",
  "ns",
  "ohm",
  "Ω",
  "eV",
  "Nm",
  "kg",
  "N",
  "J",
  "W",
  "V",
  "A",
  "C",
  "K",
  "T",
  "F",
  "H",
  "g",
  "m",
  "s",
].sort((a, b) => b.length - a.length);

const INLINE_FRACTION_PATTERN =
  /[A-Za-zΩμ⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻^{}*·.-]*[A-Za-zΩμ][A-Za-zΩμ0-9⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻^{}*·.-]*\/[A-Za-zΩμ0-9⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻^{}*·.-]*[A-Za-zΩμ][A-Za-zΩμ0-9⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻^{}*·.-]*/g;

function normalizeExponent(raw: string): string {
  if (!raw) return "";
  if (raw.startsWith("^{") && raw.endsWith("}")) {
    return raw.slice(2, -1);
  }
  if (raw.startsWith("^")) {
    return raw.slice(1);
  }
  return raw
    .split("")
    .map((char) => SUPERSCRIPT_MAP[char] ?? char)
    .join("");
}

function parseUnitSegment(segment: string): string | null {
  const compact = segment.replace(/\s+/g, "").replace(/[·*]/g, "");
  if (!compact) return null;

  const factors: string[] = [];
  let rest = compact;

  while (rest.length > 0) {
    const unit = UNIT_SYMBOLS.find((symbol) => rest.startsWith(symbol));
    if (!unit) return null;
    rest = rest.slice(unit.length);

    let exponent = "";

    const braceMatch = rest.match(/^\^\{([^}]+)\}/);
    if (braceMatch) {
      exponent = braceMatch[0];
      rest = rest.slice(braceMatch[0].length);
    } else {
      const caretMatch = rest.match(/^\^-?\d+/);
      if (caretMatch) {
        exponent = caretMatch[0];
        rest = rest.slice(caretMatch[0].length);
      } else {
        const superscriptMatch = rest.match(/^[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/);
        if (superscriptMatch) {
          exponent = superscriptMatch[0];
          rest = rest.slice(superscriptMatch[0].length);
        }
      }
    }

    const normalizedExponent = normalizeExponent(exponent);
    factors.push(
      normalizedExponent
        ? `\\mathrm{${unit}}^{${normalizedExponent}}`
        : `\\mathrm{${unit}}`
    );
  }

  return factors.join("\\,");
}

function renderFractionCandidate(candidate: string): string | null {
  const trailingPunctuationMatch = candidate.match(/[.,;:!?]+$/);
  const trailingPunctuation = trailingPunctuationMatch?.[0] ?? "";
  const core = trailingPunctuation
    ? candidate.slice(0, -trailingPunctuation.length)
    : candidate;

  const slashIndex = core.indexOf("/");
  if (slashIndex === -1) return null;

  const numerator = core.slice(0, slashIndex);
  const denominator = core.slice(slashIndex + 1);
  const numeratorLatex = parseUnitSegment(numerator);
  const denominatorLatex = parseUnitSegment(denominator);

  if (!numeratorLatex || !denominatorLatex) return null;

  try {
    const rendered = katex.renderToString(
      `\\dfrac{${numeratorLatex}}{${denominatorLatex}}`,
      { displayMode: false, throwOnError: false }
    );
    return `${rendered}${escapeHtml(trailingPunctuation)}`;
  } catch {
    return null;
  }
}

function renderPlainTextSegment(text: string): string {
  let html = "";
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_FRACTION_PATTERN)) {
    const start = match.index ?? 0;
    const candidate = match[0];
    const rendered = renderFractionCandidate(candidate);
    if (!rendered) continue;

    html += escapeHtml(text.slice(lastIndex, start)).replace(/\n/g, "<br />");
    html += rendered;
    lastIndex = start + candidate.length;
  }

  html += escapeHtml(text.slice(lastIndex)).replace(/\n/g, "<br />");
  return html;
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
      return renderPlainTextSegment(token);
    })
    .join("");
}

function MathText({ text, className }: { text: string; className?: string }) {
  if (!text) return null;

  const hasMath = text.includes("$");
  const hasAutoFraction = INLINE_FRACTION_PATTERN.test(text);
  INLINE_FRACTION_PATTERN.lastIndex = 0;

  if (!hasMath && !hasAutoFraction) {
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
