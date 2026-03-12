import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const API_KEYS = process.env.GEMINI_API_KEYS 
  ? JSON.parse(process.env.GEMINI_API_KEYS) 
  : [
    "AIzaSyDH8ockY2ggihExybLGmpyUGzxySeTU6AU",
    "AIzaSyAV4dk-jwsVEYNuMRm2FuBwGDUxRFViQqg",
    "AIzaSyBJeCg1Qeuxsq_BvYhkg-2jSfqv9r1VLnw",
    "AIzaSyBPwzHyxg122kfqkVkzE0QF6c34a4hTehM",
    "AIzaSyAyDAgWwLFtfCDu3lzbazHE4T-QttyaNa0",
    "AIzaSyCj5TlEJLkv9Y0jGXDmDk5Jx7D-TBmPKlc",
    "AIzaSyBNH6nXCakzD-y-6LqDLna9JjwJy96l_7U",
    "AIzaSyDpOdLSGMW6Nenw-ZOxF7i-H85PFsOkq40",
    "AIzaSyCl3BPNomaPvh-lJZYkzeDQJa9XcCDFjOA",
    "AIzaSyC23oBHxE-PFkvPGol4qSjdiSib8yXReBE",
    "AIzaSyDMI-AwdZQVRIprtlC57w6Ph_PZF9tqG3E",
    "AIzaSyDZBgC_LAeRwT9Ar8deZOgTXbWFGxzAKQU",
    "AIzaSyDwsH2rUig_KeFHqvycRH_hFUChX453RJk",
    "AIzaSyAqAssqpo9RaBmf_HB0rA1hNtmX3Owv0sE",
    "AIzaSyDexcyAUSropwdksRjxZJEWSWo-5uehnoc",
    "AIzaSyATMv5Hjln4OYk_4-rQk1jHuXtuO0y1J8c"
  ];

const MODEL = "gemini-2.5-flash"; // Stable model (gemini-3-flash-preview has high demand)
const BASE_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

// Simple key rotation
let currentKeyIndex = 0;
function getNextKey() {
  const key = API_KEYS[currentKeyIndex];
  currentKeyIndex = (currentKeyIndex + 1) % API_KEYS.length;
  return key;
}

async function callGemini(prompt: string): Promise<any> {
  // Try up to 3 different keys
  for (let attempt = 0; attempt < 3; attempt++) {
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
        console.log(`Key ${key.substring(0, 10)}... quota/busy, trying next...`);
        continue;
      }
      
      throw new Error(data.error?.message || "Gemini API error");
    } catch (e) {
      console.error(`Key ${key.substring(0, 10)}... failed:`, e);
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
You are an expert MCQ quality assurance bot for MDCAT/ECAT entry tests.
Analyze ${batchReports.length} reports and return corrected JSON.

${batchReports.map((r, i) => `
Report ${i + 1}:
ID: ${r.question.id}
Q: ${r.question.questionText}
Options: ${r.question.options.map((o: any) => `${o.key}:${o.text}${o.isCorrect ? '(CORRECT)' : ''}`).join('; ')}
Explanation: ${r.question.explanation1 || 'None'}
Issue: ${r.report.issueType} - ${r.report.description || 'No details'}
`).join('\n---\n')}

Rules:
- Fix typos and correct answers (exactly ONE isCorrect per question)
- Use LaTeX for math formulas
- Keep original if correct, explain in aiAnalysis

Return ONLY this JSON structure:
{"results":[{"questionId":"id","questionText":"text","explanation1":"explanation","options":[{"key":"A","text":"text","isCorrect":true}],"aiAnalysis":"summary"}]}
`;

    const result = await callGemini(prompt);
    return NextResponse.json(result);

  } catch (error: any) {
    console.error("[BulkAISolve] Error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}