import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// API keys must be configured via environment variable
// GEMINI_API_KEYS should be a JSON array of API key strings
function getApiKeys(): string[] {
  if (!process.env.GEMINI_API_KEYS) {
    throw new Error("GEMINI_API_KEYS environment variable is not configured");
  }
  try {
    const keys = JSON.parse(process.env.GEMINI_API_KEYS);
    if (!Array.isArray(keys) || keys.length === 0) {
      throw new Error("GEMINI_API_KEYS must be a non-empty JSON array");
    }
    return keys;
  } catch (e) {
    throw new Error("GEMINI_API_KEYS must be a valid JSON array of API keys");
  }
}

// Cache keys at module level to avoid re-parsing
let cachedKeys: string[] | null = null;
function getApiKeysCached(): string[] {
  if (!cachedKeys) {
    cachedKeys = getApiKeys();
  }
  return cachedKeys;
}

const MODEL = "gemini-2.5-flash"; // Stable model (gemini-3-flash-preview has high demand)
const BASE_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

// Simple key rotation
let currentKeyIndex = 0;
function getNextKey(): string {
  const keys = getApiKeysCached();
  const key = keys[currentKeyIndex];
  currentKeyIndex = (currentKeyIndex + 1) % keys.length;
  return key;
}

async function callGemini(prompt: string): Promise<unknown> {
  const keys = getApiKeysCached();
  // Try up to 3 different keys
  for (let attempt = 0; attempt < Math.min(3, keys.length); attempt++) {
    const key = getNextKey();
    try {
      const response = await fetch(`${BASE_URL}?key=${key}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            response_mime_type: "application/json",
          }
        }),
      });

      const data = await response.json();
      
      if (response.ok && data.candidates) {
        return JSON.parse(data.candidates[0].content.parts[0].text);
      }
      
      // If quota exceeded or high demand, try next key
      if (data.error?.message?.includes("quota") || data.error?.message?.includes("high demand")) {
        // Log without exposing the full key
        console.log(`[AISolve] API key quota/busy, trying next key...`);
        continue;
      }
      
      throw new Error(data.error?.message || "Gemini API error");
    } catch (e) {
      // Log error without exposing sensitive data
      console.error(`[AISolve] API call failed:`, e instanceof Error ? e.message : 'Unknown error');
    }
  }
  throw new Error("All API keys failed");
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reports } = await request.json();

    if (!Array.isArray(reports) || reports.length === 0) {
      return NextResponse.json({ error: "No reports provided" }, { status: 400 });
    }

    // Limit to 50 reports per batch
    const batchReports = reports.slice(0, 50);

    const prompt = `
You are an expert MCQ Quality Assurance Bot for entry tests. 
Your task is to fix reported issues AND perform an automatic quality check on LaTeX formatting.

${batchReports.map((r, i) => `
Report ${i + 1}:
ID: ${r.question.id}
Q: ${r.question.questionText}
Options: ${r.question.options.map((o: any) => `${o.key}:${o.text}${o.isCorrect ? '(CORRECT)' : ''}`).join('; ')}
Explanation: ${r.question.explanation1 || 'None'}
User Issue: ${r.report.issueType} - ${r.report.description || 'No details'}
`).join('\n---\n')}

STRICT INSTRUCTIONS:
1. SOLVE USER ISSUE: Address the specific problem reported by the user.
2. AUTO-FIX LATEX: Even if the user didn't mention it, you MUST ensure all mathematical symbols, units, and formulas are wrapped in LaTeX ($...$).
   - BAD: "20 m/s", "x^2", "alpha", "H2SO4"
   - GOOD: "$20\\text{ m/s}$", "$x^2$", "$\\alpha$", "$H_2SO_4$"
3. VERIFY CORRECTNESS: Ensure exactly ONE option is "isCorrect: true" and it matches the correct scientific answer.
4. IMPROVE EXPLANATION: Write a professional explanation using step-by-step logic and clear LaTeX.

Return ONLY this JSON:
{"results":[{"questionId":"id","questionText":"text","explanation1":"explanation","options":[{"key":"A","text":"text","isCorrect":true}],"aiAnalysis":"summary of user issue fix + latex audit result"}]}
`;

    const result = await callGemini(prompt);
    return NextResponse.json(result);

  } catch (error: any) {
    console.error("[BulkAISolve] Error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}