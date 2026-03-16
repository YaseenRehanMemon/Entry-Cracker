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

const MODEL = "gemini-2.5-flash"; 
const BASE_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

let currentKeyIndex = 0;
function getNextKey() {
  const key = API_KEYS[currentKeyIndex];
  currentKeyIndex = (currentKeyIndex + 1) % API_KEYS.length;
  return key;
}

async function callGemini(prompt: string): Promise<any> {
  let attempts = 0;
  while (attempts < 20) {
    const key = getNextKey();
    try {
      const response = await fetch(`${BASE_URL}?key=${key}`, {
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
      
      console.log(`  [Key ${currentKeyIndex}] Failed: ${data.error?.message || "Unknown error"}`);
      await new Promise(r => setTimeout(r, 5000));
    } catch (e) {
      console.error(`  [Key ${currentKeyIndex}] Network error, retrying...`);
      await new Promise(r => setTimeout(r, 5000));
    }
    attempts++;
  }
  throw new Error("Failed after 20 attempts");
}

async function solveChapter(chapterId: string, chapterName: string) {
  console.log(`\n🚀 Chapter: ${chapterName}`);

  const questions = await prisma.question.findMany({
    where: { chapterId },
    include: { options: true },
    orderBy: { sourceId: "asc" }
  });

  const batchSize = 10; // Smaller batches for better reliability
  for (let i = 0; i < questions.length; i += batchSize) {
    const batch = questions.slice(i, i + batchSize);
    process.stdout.write(`  Batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(questions.length / batchSize)}... `);

    const prompt = `
Task: Fix LaTeX formatting and scientific accuracy. Wrap math in $...$.
Structure: {"results":[{"questionId":"id","questionText":"text","explanation1":"explanation","options":[{"key":"A","text":"text","isCorrect":true}]}]}

${batch.map((q) => `
ID: ${q.id}
Q: ${q.questionText}
Options: ${q.options.map((o: any) => `${o.key}:${o.text}${o.isCorrect ? '(CORRECT)' : ''}`).join('; ')}
`).join('\n---\n')}
`;

    try {
      const aiData = await callGemini(prompt);
      
      for (const result of aiData.results) {
        await prisma.question.update({
          where: { id: result.questionId },
          data: {
            questionText: result.questionText,
            explanation1: result.explanation1,
          }
        });

        const existingOptions = await prisma.option.findMany({ where: { questionId: result.questionId } });
        for (const opt of result.options) {
          const existingOpt = existingOptions.find(o => o.key === opt.key);
          if (existingOpt) {
            await prisma.option.update({
              where: { id: existingOpt.id },
              data: { text: opt.text, isCorrect: opt.isCorrect }
            });
          }
        }
      }
      console.log("✅");
      await new Promise(r => setTimeout(r, 2000));
    } catch (err) {
      console.log("❌");
    }
  }
  console.log(`  ✅ Finished: ${chapterName}`);
}

async function run() {
  // Skipping the first 2 chapters of Math as requested
  const mathChapters = [
    { id: 'cmmb31vvh1im4srm3wv9bd95o', name: 'Matrices and Determinants' },
    { id: 'cmmb31vvh1im5srm38lfo8qvk', name: 'Quadratic Equations' },
    { id: 'cmmb31vvh1im6srm32jj0rlys', name: 'Partial Fractions' },
    { id: 'cmmb31vvh1im7srm350a6ju6f', name: 'Sequences and Series' },
    { id: 'cmmb31vvh1im8srm3wlicn1pq', name: 'Permutations Combinations and Probability' },
    { id: 'cmmb31vvh1im9srm3pkx43tbc', name: 'Mathematical Induction and Binomial Theorem' },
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
    { id: 'cmmb31vvh1imlsrm3v607dwve', name: 'Vectors' }
  ];

  const physicsChapters = [
    { name: 'Measurements', id: 'cmmb3240f1prusrm3larkvyol' },
    { name: 'Vectors and Scalars', id: 'cmmb3240f1prvsrm3s5uuqlmh' },
    { name: 'Work and Energy', id: 'cmmb3240f1prwsrm3ubw9407s' },
    { name: 'Circular Motion', id: 'cmmb3240f1prxsrm3c1uwyyes' },
    { name: 'Fluid Dynamics', id: 'cmmb3240f1prysrm3c5aq4h6f' },
    { name: 'Oscillations', id: 'cmmb3240f1przsrm352fnj8lz' },
    { name: 'Waves', id: 'cmmb3240f1ps0srm3p0r5qghm' },
    { name: 'Light and Optics', id: 'cmmb3240f1ps1srm3d9xxdcj2' },
    { name: 'Optics', id: 'cmmb3240f1ps2srm3nlglywe1' },
    { name: 'Heat and Thermodynamics', id: 'cmmb3240f1ps3srm3fqh8cssf' },
    { name: 'Electrostatics', id: 'cmmb3240f1ps4srm3kkzcd0in' },
    { name: 'Current Electricity', id: 'cmmb3240f1ps5srm3qd7axore' },
    { name: 'Electromagnetism', id: 'cmmb3240f1ps6srm3ejp9xh7r' },
    { name: 'Electromagnetic Induction', id: 'cmmb3240f1ps7srm3vmtarcjw' },
    { name: 'Alternating Current', id: 'cmmb3240f1ps8srm3xv16sxro' },
    { name: 'Physics of Solids', id: 'cmmb3240f1ps9srm3yoe6349g' },
    { name: 'Electronics', id: 'cmmb3240f1psasrm364ilasph' },
    { name: 'Modern Physics', id: 'cmmb3240f1psbsrm329rmjx1h' },
    { name: 'Atomic Spectra', id: 'cmmb3240f1pscsrm32d1gflse' },
    { name: 'Nuclear Physics', id: 'cmmb3240f1psdsrm3qkzcvdvh' }
  ];

  console.log("STARTING...");
  for (const ch of mathChapters) await solveChapter(ch.id, ch.name);
  for (const ch of physicsChapters) await solveChapter(ch.id, ch.name);
}

run();
