import { prisma } from "../lib/db";

const API_KEYS = [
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

const PRIMARY_MODEL = "gemini-3-flash-preview";
const FALLBACK_MODEL = "gemini-2.5-flash";

// Global state for workers
let keyIndex = 0;
const getNextKey = () => {
  const key = API_KEYS[keyIndex];
  keyIndex = (keyIndex + 1) % API_KEYS.length;
  return key;
};

async function callGemini(prompt: string, key: string, model: string): Promise<any> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { response_mime_type: "application/json" }
    }),
  });

  const data = await response.json();
  if (response.ok && data.candidates) {
    return JSON.parse(data.candidates[0].content.parts[0].text);
  }
  throw new Error(data.error?.message || "API Error");
}

async function solveBatch(batch: any[], batchLabel: string) {
  const key = getNextKey();
  let model = PRIMARY_MODEL;
  
  try {
    const prompt = `
Task: Fix LaTeX and scientific accuracy for these ${batch.length} MCQs. Wrap math/units in $...$.
Structure: {"results":[{"questionId":"id","questionText":"text","explanation1":"explanation","options":[{"key":"A","text":"text","isCorrect":true}]}]}

${batch.map((q) => `ID: ${q.id}\nQ: ${q.questionText}\nOptions: ${q.options.map((o: any) => `${o.key}:${o.text}${o.isCorrect ? '(CORRECT)' : ''}`).join('; ')}`).join('\n---\n')}
`;

    let result;
    try {
      result = await callGemini(prompt, key, PRIMARY_MODEL);
    } catch (e: any) {
      if (e.message.includes("demand") || e.message.includes("not found")) {
        console.log(`  [${batchLabel}] ${PRIMARY_MODEL} busy, falling back to ${FALLBACK_MODEL}...`);
        result = await callGemini(prompt, key, FALLBACK_MODEL);
      } else throw e;
    }

    for (const res of result.results) {
      await prisma.question.update({
        where: { id: res.questionId },
        data: { questionText: res.questionText, explanation1: res.explanation1 }
      });
      const existingOptions = await prisma.option.findMany({ where: { questionId: res.questionId } });
      for (const opt of res.options) {
        const existingOpt = existingOptions.find(o => o.key === opt.key);
        if (existingOpt) {
          await prisma.option.update({
            where: { id: existingOpt.id },
            data: { text: opt.text, isCorrect: opt.isCorrect }
          });
        }
      }
    }
    console.log(`  ✅ ${batchLabel} completed.`);
  } catch (err: any) {
    console.error(`  ❌ ${batchLabel} failed:`, err.message);
  }
}

async function run() {
  const chapters = [
    // Math (Remaining)
    { id: 'cmmb31vvh1imasrm34fvzbuzx', name: 'Fundamentals of Trigonometry' },
    { id: 'cmmb31vvh1imbsrm3hqnxhu76', name: 'Trigonometric Identities' },
    { id: 'cmmb31vvh1imcsrm3ejjk55b4', name: 'Trigonometric Functions and Graphs' },
    { id: 'cmmb31vvh1imdsrm3yixah2td', name: 'Application of Trigonometry' },
    { id: 'cmmb31vvh1imesrm36elsmtyc', name: 'Inverse Trigonometric Functions and Trig Equations' },
    { id: 'cmmb31vvh1imfsrm33o4jr8q3', name: 'Functions and Limits' },
    { id: 'cmmb31vvh1imgsrm3mwl7xvdr', name: 'Differentiation' },
    { id: 'cmmb31vvh1imhsrm3cihg3hw6', name: 'Integration' },
    { id: 'cmmb31vvh1imisrm32ti6mzi0', name: 'Introduction to Analytic Geometry' },
    { id: 'cmmb31vvh1imjsrm3gnxv1kv6', name: 'Linear Inequalities and Linear Programming' },
    { id: 'cmmb31vvh1imksrm3ubxcsak6', name: 'Conic Sections' },
    { id: 'cmmb31vvh1imlsrm3v607dwve', name: 'Vectors' },
    // Physics (All)
    { id: 'cmmb3240f1prusrm3larkvyol', name: 'Measurements' },
    { id: 'cmmb3240f1prvsrm3s5uuqlmh', name: 'Vectors and Scalars' },
    { id: 'cmmb3240f1prwsrm3ubw9407s', name: 'Work and Energy' },
    { id: 'cmmb3240f1prxsrm3c1uwyyes', name: 'Circular Motion' },
    { id: 'cmmb3240f1prysrm3c5aq4h6f', name: 'Fluid Dynamics' },
    { id: 'cmmb3240f1przsrm352fnj8lz', name: 'Oscillations' },
    { id: 'cmmb3240f1ps0srm3p0r5qghm', name: 'Waves' },
    { id: 'cmmb3240f1ps1srm3d9xxdcj2', name: 'Light and Optics' },
    { id: 'cmmb3240f1ps2srm3nlglywe1', name: 'Optics' },
    { id: 'cmmb3240f1ps3srm3fqh8cssf', name: 'Heat and Thermodynamics' },
    { id: 'cmmb3240f1ps4srm3kkzcd0in', name: 'Electrostatics' },
    { id: 'cmmb3240f1ps5srm3qd7axore', name: 'Current Electricity' },
    { id: 'cmmb3240f1ps6srm3ejp9xh7r', name: 'Electromagnetism' },
    { id: 'cmmb3240f1ps7srm3vmtarcjw', name: 'Electromagnetic Induction' },
    { id: 'cmmb3240f1ps8srm3xv16sxro', name: 'Alternating Current' },
    { id: 'cmmb3240f1ps9srm3yoe6349g', name: 'Physics of Solids' },
    { id: 'cmmb3240f1psasrm364ilasph', name: 'Electronics' },
    { id: 'cmmb3240f1psbsrm329rmjx1h', name: 'Modern Physics' },
    { id: 'cmmb3240f1pscsrm32d1gflse', name: 'Atomic Spectra' },
    { id: 'cmmb3240f1psdsrm3qkzcvdvh', name: 'Nuclear Physics' }
  ];

  const WORKER_COUNT = 5;
  const BATCH_SIZE = 25;

  for (const ch of chapters) {
    console.log(`\n🚀 Starting Chapter: ${ch.name}`);
    const questions = await prisma.question.findMany({
      where: { chapterId: ch.id },
      include: { options: true },
      orderBy: { sourceId: "asc" }
    });

    const batches = [];
    for (let i = 0; i < questions.length; i += BATCH_SIZE) {
      batches.push(questions.slice(i, i + BATCH_SIZE));
    }

    // Run batches in parallel using Worker pattern
    for (let i = 0; i < batches.length; i += WORKER_COUNT) {
      const activeBatches = batches.slice(i, i + WORKER_COUNT);
      await Promise.all(activeBatches.map((batch, idx) => 
        solveBatch(batch, `Batch ${i + idx + 1}/${batches.length}`)
      ));
    }
    console.log(`✅ Chapter ${ch.name} finished.`);
  }
}

run();
