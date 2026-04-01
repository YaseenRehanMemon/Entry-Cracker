#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const DEFAULT_MODEL = "gemini-3-flash-preview";
const DEFAULT_PACKAGES_DIR = "/tmp/flp_review_packages";
const DEFAULT_TIMEOUT_MS = 120000;

function getApiKeys() {
  if (!process.env.GEMINI_API_KEYS) {
    throw new Error('GEMINI_API_KEYS is not set. Expected JSON array like ["key1","key2"].');
  }
  const keys = JSON.parse(process.env.GEMINI_API_KEYS);
  if (!Array.isArray(keys) || keys.length === 0) {
    throw new Error("GEMINI_API_KEYS must be a non-empty JSON array.");
  }
  return keys;
}

function readPackageDir(dir) {
  const prompt = fs.readFileSync(path.join(dir, "PROMPT.md"), "utf8");
  const input = fs.readFileSync(path.join(dir, "input.json"), "utf8");
  const metadata = JSON.parse(fs.readFileSync(path.join(dir, "metadata.json"), "utf8"));
  return { prompt, input, metadata };
}

function extractJsonBlock(text) {
  const trimmed = text.trim();
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    return trimmed;
  }
  const start = trimmed.indexOf("[");
  const end = trimmed.lastIndexOf("]");
  if (start !== -1 && end !== -1 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  throw new Error("Could not locate JSON array in model response.");
}

async function callGemini({ key, model, prompt, input, timeoutMs }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: controller.signal,
    body: JSON.stringify({
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
      },
      contents: [
        {
          parts: [
            {
              text: `${prompt}\n\ninput.json contents:\n${input}`,
            },
          ],
        },
      ],
    }),
  });

  const data = await response.json();
  clearTimeout(timeout);
  if (!response.ok) {
    throw new Error(data?.error?.message || `HTTP ${response.status}`);
  }

  const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "";
  if (!text.trim()) {
    throw new Error("Empty response text from Gemini.");
  }
  return { raw: data, text };
}

async function runPart(partDir, model, keys, timeoutMs) {
  const pkg = readPackageDir(partDir);
  let lastError = null;

  for (const key of keys) {
    try {
      const result = await callGemini({
        key,
        model,
        prompt: pkg.prompt,
        input: pkg.input,
        timeoutMs,
      });

      const rawPath = path.join(partDir, "response.raw.json");
      const textPath = path.join(partDir, "response.txt");
      const jsonPath = path.join(partDir, "response.fixed.json");

      fs.writeFileSync(rawPath, JSON.stringify(result.raw, null, 2));
      fs.writeFileSync(textPath, result.text);

      const parsedText = extractJsonBlock(result.text);
      const parsedJson = JSON.parse(parsedText);
      fs.writeFileSync(jsonPath, JSON.stringify(parsedJson, null, 2));

      return {
        ok: true,
        part: pkg.metadata.part_label,
        question_count: pkg.metadata.question_count,
        fixes_found: Array.isArray(parsedJson) ? parsedJson.length : null,
        response_file: jsonPath,
      };
    } catch (error) {
      lastError = error;
    }
  }

  return {
    ok: false,
    part: pkg.metadata.part_label,
    question_count: pkg.metadata.question_count,
    error: lastError ? String(lastError.message || lastError) : "Unknown error",
  };
}

async function main() {
  const packagesDir = process.argv[2] || DEFAULT_PACKAGES_DIR;
  const model = process.argv[3] || DEFAULT_MODEL;
  const requestedPart = process.argv[4] || "";
  const timeoutMs = Number(process.argv[5] || DEFAULT_TIMEOUT_MS);
  const keys = getApiKeys();

  let partDirs = fs
    .readdirSync(packagesDir)
    .filter((name) => /^part_\d+$/.test(name))
    .sort()
    .map((name) => path.join(packagesDir, name));

  if (requestedPart) {
    const normalized = requestedPart.startsWith("part_") ? requestedPart : `part_${requestedPart.padStart(2, "0")}`;
    partDirs = partDirs.filter((dir) => path.basename(dir) === normalized);
  }

  if (partDirs.length === 0) {
    throw new Error(`No part_* folders found in ${packagesDir}`);
  }

  const results = [];
  for (const partDir of partDirs) {
    const result = await runPart(partDir, model, keys, timeoutMs);
    results.push(result);
  }

  const summaryPath = path.join(packagesDir, "run_summary.json");
  fs.writeFileSync(summaryPath, JSON.stringify(results, null, 2));
  console.log(JSON.stringify({ model, packages_dir: packagesDir, results, summary_path: summaryPath }, null, 2));
}

main().catch((error) => {
  console.error(error.message || String(error));
  process.exit(1);
});
