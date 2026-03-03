/**
 * Fix LaTeX formatting in dogar-ecat books (mathematics, physics, chemistry)
 *
 * Usage: npx tsx scripts/fix-latex.ts
 */

import "dotenv/config";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";

const EXPORT_DIR = process.env.EXPORT_DIR || "/home/yaseen/McqsData/mcq_exports";

const BOOKS_TO_FIX = [
  "dogar-ecat-mathematics",
  "dogar-ecat-physics",
  "dogar-ecat-chemistry",
];

function fixLatexInText(text: string): string {
  let result = text;

  // ========== STEP 1: Handle sqrt with nested content ==========
  // Use a function to recursively handle nested sqrt
  function replaceSqrt(match: string, inner: string): string {
    return `$\\sqrt{${fixLatexInText(inner)}}$`;
  }
  // Match sqrt( with balanced parentheses
  let prevResult;
  do {
    prevResult = result;
    result = result.replace(/sqrt\(([^()]+)\)/g, replaceSqrt);
  } while (result !== prevResult);
  // Handle remaining sqrt with nested parens
  result = result.replace(/sqrt\(([^)]+)\)/g, replaceSqrt);

  // ========== STEP 2: Handle powers on variables (x^2, x^n, etc.) ==========
  result = result.replace(/([a-zA-Z])\^(\d+)/g, (_, base, exp) => `$${base}^{${exp}}$`);
  result = result.replace(/([a-zA-Z])\^(-\d+)/g, (_, base, exp) => `$${base}^{-${exp}}$`);
  result = result.replace(/([a-zA-Z])\^\(([^)]+)\)/g, (_, base, exp) => `$${base}^{${exp}}$`);
  result = result.replace(/([a-zA-Z])\^\{([^}]+)\}/g, (_, base, exp) => `$${base}^{${exp}}$`);

  // ========== STEP 3: Handle standalone exponents ^n, ^(n), ^{n} ==========
  // But NOT on variables (already handled above)
  result = result.replace(/(?<![a-zA-Z])\^(\d+)/g, (_, exp) => `$^{${exp}}$`);
  result = result.replace(/(?<![a-zA-Z])\^(-\d+)/g, (_, exp) => `$^{-${exp}}$`);
  result = result.replace(/(?<![a-zA-Z])\^\(([^)]+)\)/g, (_, exp) => `$^{${exp}}$`);
  result = result.replace(/(?<![a-zA-Z])\^\{([^}]+)\}/g, (_, exp) => `$^{${exp}}$`);

  // ========== STEP 4: Handle 10^n for scientific notation ==========
  result = result.replace(/10\^(\d+)/g, (_, exp) => `$10^{${exp}}$`);
  result = result.replace(/10\^(-\d+)/g, (_, exp) => `$10^{-${exp}}$`);

  // ========== STEP 5: Handle scientific notation multiplier ==========
  // Number x 10 or Number × 10
  result = result.replace(/(\d+)\s*x\s*10/g, (_, num) => `$${num} \\times 10$`);
  result = result.replace(/(\d+)\s*×\s*10/g, (_, num) => `$${num} \\times 10$`);

  // ========== STEP 6: Handle simple fractions ==========
  result = result.replace(/(\d+)\/(\d+)/g, (_, num, den) => `$\\frac{${num}}{${den}}$`);

  // ========== STEP 7: Handle i^n for complex numbers ==========
  result = result.replace(/i\^(\d+)/g, (_, exp) => `$i^{${exp}}$`);
  result = result.replace(/i\^(\d+n)/g, (_, exp) => `$i^{${exp}}$`);

  // ========== STEP 8: Handle != ==========
  result = result.replace(/!=/g, "$\\neq$");

  // ========== STEP 9: Handle chemical formulas (only valid elements) ==========
  const elements = [
    "H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar",
    "K", "Ca", "Sc", "Ti", "V", "Cr", "Mn", "Fe", "Co", "Ni", "Cu", "Zn", "Ga", "Ge", "As", "Se", "Br", "Kr",
    "Rb", "Sr", "Y", "Zr", "Nb", "Mo", "Tc", "Ru", "Rh", "Pd", "Ag", "Cd", "In", "Sn", "Sb", "Te", "I", "Xe",
    "Cs", "Ba", "La", "Ce", "Pr", "Nd", "Pm", "Sm", "Eu", "Gd", "Tb", "Dy", "Ho", "Er", "Tm", "Yb", "Lu",
    "Hf", "Ta", "W", "Re", "Os", "Ir", "Pt", "Au", "Hg", "Tl", "Pb", "Bi", "Po", "At", "Rn", "Fr", "Ra",
    "Ac", "Th", "Pa", "U", "Np", "Pu", "Am", "Cm", "Bk", "Cf", "Es", "Fm", "Md", "No", "Lr"
  ];
  for (const elem of elements) {
    const regex = new RegExp(`\\b${elem}(\\d+)`, "g");
    result = result.replace(regex, `${elem}$_{$1}$`);
  }

  // ========== STEP 10: Cleanup adjacent dollar signs ==========
  result = result.replace(/\$\$/g, "$");
  result = result.replace(/\$\s+\$/g, "$");

  return result;
}

function fixQuestion(question: any) {
  if (question.questionText) {
    question.questionText = fixLatexInText(question.questionText);
  }
  if (question.explanation1) {
    question.explanation1 = fixLatexInText(question.explanation1);
  }
  if (question.explanation2) {
    question.explanation2 = fixLatexInText(question.explanation2);
  }
  if (question.options && Array.isArray(question.options)) {
    question.options = question.options.map((opt: any) => ({
      ...opt,
      text: fixLatexInText(opt.text),
    }));
  }
  return question;
}

function fixChapter(chapter: any) {
  if (chapter.questions && Array.isArray(chapter.questions)) {
    chapter.questions = chapter.questions.map((q: any) => fixQuestion(q));
  }
  return chapter;
}

function fixBook(bookData: any) {
  if (bookData.chapters && Array.isArray(bookData.chapters)) {
    bookData.chapters = bookData.chapters.map((ch: any) => fixChapter(ch));
  }
  return bookData;
}

function processBook(bookSlug: string) {
  const bookDir = join(EXPORT_DIR, bookSlug);
  const bookFile = join(bookDir, "book.json");

  if (!existsSync(bookFile)) {
    console.error(`Book file not found: ${bookFile}`);
    return false;
  }

  console.log(`\nProcessing: ${bookSlug}...`);

  const bookData = JSON.parse(readFileSync(bookFile, "utf-8"));
  const fixedBook = fixBook(bookData);

  writeFileSync(bookFile, JSON.stringify(fixedBook, null, 2), "utf-8");

  let questionCount = 0;
  for (const ch of fixedBook.chapters) {
    questionCount += ch.questions?.length || 0;
  }

  console.log(`  Fixed LaTeX in ${fixedBook.chapters.length} chapters with ${questionCount} questions`);
  return true;
}

async function main() {
  console.log("Fixing LaTeX formatting in dogar-ecat books...\n");

  let successCount = 0;
  for (const bookSlug of BOOKS_TO_FIX) {
    if (processBook(bookSlug)) {
      successCount++;
    }
  }

  console.log(`\n✅ Successfully processed ${successCount}/${BOOKS_TO_FIX.length} books!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
