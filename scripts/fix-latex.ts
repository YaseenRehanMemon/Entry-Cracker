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
  let result = "";
  let i = 0;

  while (i < text.length) {
    // Check for sqrt(
    if (text.substr(i, 5) === "sqrt(") {
      const start = i + 5;
      let depth = 1;
      let j = start;
      while (j < text.length && depth > 0) {
        if (text[j] === "(") depth++;
        if (text[j] === ")") depth--;
        j++;
      }
      const inner = text.substring(start, j - 1);
      result += `$\\sqrt{${fixLatexInText(inner)}}$`;
      i = j;
      continue;
    }

    // Check for x^n pattern (variable with exponent)
    const varWithExp = text.substr(i).match(/^([a-zA-Z])\^(\d+)/);
    if (varWithExp) {
      result += `$${varWithExp[1]}^{${varWithExp[2]}}$`;
      i += varWithExp[0].length;
      continue;
    }

    // Check for ^(n) pattern
    const parenExp = text.substr(i).match(/^\^\(([^)]+)\)/);
    if (parenExp) {
      result += `$^{${parenExp[1]}}$`;
      i += parenExp[0].length;
      continue;
    }

    // Check for ^{n} pattern
    const braceExp = text.substr(i).match(/^\^\{([^}]+)\}/);
    if (braceExp) {
      result += `$^{${braceExp[1]}}$`;
      i += braceExp[0].length;
      continue;
    }

    // Check for ^n pattern (standalone exponent)
    const standaloneExp = text.substr(i).match(/^\^(\d+)/);
    if (standaloneExp) {
      result += `$^{${standaloneExp[1]}}$`;
      i += standaloneExp[0].length;
      continue;
    }

    // Check for 10^n pattern
    const sciNotation = text.substr(i).match(/^10\^(\d+)/);
    if (sciNotation) {
      result += `$10^{${sciNotation[1]}}$`;
      i += sciNotation[0].length;
      continue;
    }

    // Check for fraction n/n
    const fraction = text.substr(i).match(/^(\d+)\/(\d+)/);
    if (fraction) {
      result += `$\\frac{${fraction[1]}}{${fraction[2]}}$`;
      i += fraction[0].length;
      continue;
    }

    // Check for "x 10" (scientific notation multiplier)
    const timesTen = text.substr(i).match(/^(\d+)\s*x\s*10/);
    if (timesTen) {
      result += `$${timesTen[1]} \\times 10$`;
      i += timesTen[0].length;
      continue;
    }

    // Check for Greek letters
    const greekWords = ["mu", "lambda", "theta", "alpha", "beta", "gamma", "pi", "delta", "sigma", "phi", "psi", "omega"];
    let matchedGreek = false;
    for (const letter of greekWords) {
      const regex = new RegExp(`^\\b${letter}\\b`);
      const match = text.substr(i).match(regex);
      if (match) {
        result += `$\\${letter}$`;
        i += match[0].length;
        matchedGreek = true;
        break;
      }
    }
    if (matchedGreek) continue;

    // Check for special symbols
    // Note: "times" and "div" are tricky - they only apply in math contexts
    // So we only match them when they appear to be used mathematically
    const specialWords: Record<string, string> = {
      "leq": "\\leq",
      "geq": "\\geq",
      "neq": "\\neq",
      "infty": "\\infty",
      // "times" and "div" removed - handled separately for scientific notation only
      "angle": "\\angle",
      "triangle": "\\triangle",
    };
    for (const [word, latex] of Object.entries(specialWords)) {
      const regex = new RegExp(`^\\b${word}\\b`);
      const match = text.substr(i).match(regex);
      if (match) {
        result += `$${latex}$`;
        i += match[0].length;
        matchedGreek = true;
        break;
      }
    }
    if (matchedGreek) continue;

    // Check for !=
    if (text.substr(i, 2) === "!=") {
      result += "$\\neq$";
      i += 2;
      continue;
    }

    // Check for i^n (complex number)
    const iExp = text.substr(i).match(/^i\^(\d+)/);
    if (iExp) {
      result += `$i^{${iExp[1]}}$`;
      i += iExp[0].length;
      continue;
    }

    // Check for chemical formula (Element followed by number)
    // Only match valid chemical elements (not "mo", "no", etc. which are common word parts)
    const chemElements = ["H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar", "K", "Ca", "Sc", "Ti", "V", "Cr", "Mn", "Fe", "Co", "Ni", "Cu", "Zn", "Ga", "Ge", "As", "Se", "Br", "Kr", "Rb", "Sr", "Y", "Zr", "Nb", "Mo", "Tc", "Ru", "Rh", "Pd", "Ag", "Cd", "In", "Sn", "Sb", "Te", "I", "Xe", "Cs", "Ba", "La", "Ce", "Pr", "Nd", "Pm", "Sm", "Eu", "Gd", "Tb", "Dy", "Ho", "Er", "Tm", "Yb", "Lu", "Hf", "Ta", "W", "Re", "Os", "Ir", "Pt", "Au", "Hg", "Tl", "Pb", "Bi", "Po", "At", "Rn", "Fr", "Ra", "Ac", "Th", "Pa", "U", "Np", "Pu", "Am", "Cm", "Bk", "Cf", "Es", "Fm", "Md", "No", "Lr"];
    for (const elem of chemElements) {
      const regex = new RegExp(`^${elem}(\\d+)`);
      const match = text.substr(i).match(regex);
      if (match) {
        result += `${elem}$_{${match[1]}}$`;
        i += match[0].length;
        matchedGreek = true;
        break;
      }
    }
    if (matchedGreek) continue;

    // No match, just copy the character
    result += text[i];
    i++;
  }

  // Cleanup: merge adjacent dollar signs
  // $...$$...$ -> $...$...$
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
