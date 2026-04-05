export interface PublicGuideSection {
  title: string;
  paragraphs: string[];
}

export interface PublicGuide {
  slug: string;
  title: string;
  description: string;
  eyebrow: string;
  readingTime: string;
  examFocus: string;
  sections: PublicGuideSection[];
}

export const PUBLIC_GUIDES: PublicGuide[] = [
  {
    slug: "mdcat-preparation-guide",
    title: "How To Prepare For MDCAT Effectively",
    description: "A practical MDCAT preparation guide covering chapter-wise MCQ practice, revision structure, subject priorities, and how to avoid random prep.",
    eyebrow: "MDCAT Guide",
    readingTime: "7 min read",
    examFocus: "MDCAT",
    sections: [
      {
        title: "Start with syllabus clarity",
        paragraphs: [
          "The strongest MDCAT preparation starts with knowing exactly what you are preparing for. Students lose time when they jump between random books, random PDFs, and social media tips without building a stable chapter order.",
          "A better approach is to map Biology, Chemistry, Physics, and English chapter by chapter, then practice MCQs after finishing each concept block. That makes your revision measurable instead of emotional.",
        ],
      },
      {
        title: "Use chapter-wise practice instead of random MCQs",
        paragraphs: [
          "Random MCQ solving can feel productive, but it often hides weak fundamentals. Chapter-wise practice shows whether you actually understand one topic before moving to the next.",
          "For MDCAT, chapter-wise practice is especially useful because Biology and Chemistry have many recurring conceptual traps. If you solve topic-wise first, full-length practice later becomes much more effective.",
        ],
      },
      {
        title: "Review mistakes aggressively",
        paragraphs: [
          "The biggest score improvement usually comes from reviewing wrong questions. A wrong attempt tells you exactly where your understanding or recall failed.",
          "Keep a repeat-review system for your mistakes. Return to weak chapters, note the patterns, and re-solve those questions until the errors stop repeating.",
        ],
      },
      {
        title: "Make revision part of daily prep",
        paragraphs: [
          "Many students prepare hard but revise badly. The solution is to build daily revision into the schedule rather than waiting for the final weeks.",
          "A stable pattern is: learn, practice chapter-wise, review mistakes, and revisit previously weak chapters every few days.",
        ],
      },
    ],
  },
  {
    slug: "ecat-preparation-guide",
    title: "How To Prepare For ECAT With Better Speed And Accuracy",
    description: "A focused ECAT strategy for Mathematics, Physics, Chemistry, and English with emphasis on speed, negative marking, and targeted practice.",
    eyebrow: "ECAT Guide",
    readingTime: "6 min read",
    examFocus: "ECAT",
    sections: [
      {
        title: "ECAT rewards disciplined solving",
        paragraphs: [
          "ECAT is not only about concepts. It also tests speed, decision-making, and how calmly you solve under time pressure.",
          "That means practice should include both concept-building and time-managed MCQ sessions. If you only study theory, the paper will still feel fast and uncomfortable.",
        ],
      },
      {
        title: "Prioritize Mathematics and Physics correctly",
        paragraphs: [
          "For most ECAT students, Mathematics and Physics carry the heaviest preparation pressure. These subjects need repetition, not one-time reading.",
          "The best structure is to finish concept review first, then solve topic-wise problem sets, then move into timed mixed practice.",
        ],
      },
      {
        title: "Train for negative marking",
        paragraphs: [
          "Negative marking changes exam behavior. Students who guess carelessly often lose more than they gain.",
          "During practice, learn how to leave low-confidence questions, narrow options, and protect your score. Speed is important, but disciplined selection is equally important.",
        ],
      },
      {
        title: "Build exam stamina before the real paper",
        paragraphs: [
          "Timed chapter tests and mock-style sessions help convert preparation into exam performance. They expose slow topics early.",
          "If you cannot maintain concentration and accuracy across a timed block, you do not yet have exam-ready preparation even if you know the theory.",
        ],
      },
    ],
  },
  {
    slug: "net-preparation-guide",
    title: "A Cleaner NET Preparation Strategy For Engineering Students",
    description: "A NET preparation guide built around topic sequencing, mixed practice, and regular mock-style sessions for engineering aspirants.",
    eyebrow: "NET Guide",
    readingTime: "6 min read",
    examFocus: "NET",
    sections: [
      {
        title: "Prepare in layers, not chaos",
        paragraphs: [
          "NET preparation becomes weak when students mix every topic at once. You need a sequence: fundamentals first, then chapter-wise practice, then full mixed papers.",
          "This is especially important for Mathematics and Physics, where weak foundations create repeated MCQ mistakes later.",
        ],
      },
      {
        title: "Use mixed practice only after topic control",
        paragraphs: [
          "Full mixed tests are useful, but only after you have enough control over individual topics. Otherwise, scores remain noisy and you do not know what to fix.",
          "Topic-wise practice gives diagnosis. Mixed practice gives performance. You need both, in the right order.",
        ],
      },
      {
        title: "Mock tests should expose weak zones",
        paragraphs: [
          "A mock test is not just a score. It is a diagnostic tool. It should tell you where your time is leaking, where you panic, and which areas still collapse under pressure.",
          "Review every mock test by chapter or section instead of just celebrating or worrying about the total result.",
        ],
      },
      {
        title: "Consistency beats last-minute intensity",
        paragraphs: [
          "Students often try to compensate with long study bursts near the exam. A more reliable approach is to keep daily solving active throughout the preparation window.",
          "Even short but structured daily practice can outperform irregular marathon sessions.",
        ],
      },
    ],
  },
  {
    slug: "why-chapter-wise-mcq-practice-works",
    title: "Why Chapter-Wise MCQ Practice Works Better Than Random Solving",
    description: "A public guide on why chapter-wise MCQ practice improves retention, diagnosis, and revision quality for entry-test students.",
    eyebrow: "Study Method",
    readingTime: "5 min read",
    examFocus: "All Entry Tests",
    sections: [
      {
        title: "Random solving feels good, but hides weakness",
        paragraphs: [
          "Random MCQs can create the illusion of productivity. You stay busy, but you do not always know which chapter is weak or why your score is unstable.",
          "Chapter-wise practice makes improvement measurable because the performance is tied to a specific concept area.",
        ],
      },
      {
        title: "It improves revision quality",
        paragraphs: [
          "When practice is chapter-wise, revision becomes easier. You can return to weak chapters with a clear purpose instead of restarting everything.",
          "That gives students a better path to systematic improvement, especially close to exams.",
        ],
      },
      {
        title: "It supports better analytics",
        paragraphs: [
          "If attempts are tied to chapters, you can track weak zones, wrong patterns, and progress trends. That is much more useful than a vague overall score.",
          "For serious entry-test prep, this kind of structure matters because time is limited and weak topics need to be prioritized fast.",
        ],
      },
    ],
  },
  {
    slug: "mdcat-biology-preparation-strategy",
    title: "MDCAT Biology Preparation Strategy For Better Retention",
    description: "A Biology-specific MDCAT strategy covering chapter sequencing, high-volume recall, and mistake review.",
    eyebrow: "Biology Strategy",
    readingTime: "5 min read",
    examFocus: "MDCAT Biology",
    sections: [
      {
        title: "Treat Biology as a high-volume recall subject",
        paragraphs: [
          "Biology in MDCAT is not just about reading. It is about repeated exposure, active recall, and careful MCQ revision.",
          "Students usually improve faster when they combine short theory review with immediate chapter-wise MCQ practice.",
        ],
      },
      {
        title: "Return to weak chapters more often",
        paragraphs: [
          "Because Biology has a wide syllabus, many students forget early chapters while covering later ones. The fix is not more panic; it is more planned revision.",
          "Use a loop: finish chapter, solve MCQs, review mistakes, revisit after a few days, then check whether recall is stable.",
        ],
      },
      {
        title: "Use explanations to improve precision",
        paragraphs: [
          "Biology mistakes often come from subtle wording. Good explanations help students separate similar concepts that otherwise look identical under exam pressure.",
          "This improves not only memory but also answer selection accuracy.",
        ],
      },
    ],
  },
  {
    slug: "ecat-mathematics-preparation-strategy",
    title: "ECAT Mathematics Preparation Strategy For Speed Under Pressure",
    description: "A practical ECAT Mathematics guide focused on speed training, formula recall, and reducing careless loss.",
    eyebrow: "Mathematics Strategy",
    readingTime: "5 min read",
    examFocus: "ECAT Mathematics",
    sections: [
      {
        title: "Speed comes from repetition, not only understanding",
        paragraphs: [
          "In Mathematics, understanding is necessary but not sufficient. ECAT rewards students who can move quickly through familiar patterns without losing control.",
          "That only happens after repeated solving and formula familiarity.",
        ],
      },
      {
        title: "Practice should include timing early",
        paragraphs: [
          "If students wait too long to add timing, they discover exam-speed problems late. Timed chapter sets expose slow chapters while there is still time to fix them.",
          "This is especially important in calculus and algebra-heavy sections.",
        ],
      },
      {
        title: "Review careless errors separately",
        paragraphs: [
          "Not every wrong answer comes from weak concepts. Some come from sign errors, rushed arithmetic, or skipping a condition in the question.",
          "Track these separately. Reducing careless mistakes can lift scores faster than re-studying everything.",
        ],
      },
    ],
  },
  {
    slug: "mdcat-chemistry-preparation-strategy",
    title: "MDCAT Chemistry Preparation Strategy For Cleaner Accuracy",
    description: "A practical MDCAT Chemistry guide on balancing organic, inorganic, and physical chemistry with better mistake review.",
    eyebrow: "Chemistry Strategy",
    readingTime: "5 min read",
    examFocus: "MDCAT Chemistry",
    sections: [
      {
        title: "Do not treat all Chemistry chapters the same way",
        paragraphs: [
          "Organic, inorganic, and physical chemistry usually need different revision styles. Students who use one flat method for every chapter often waste time.",
          "The better approach is to match practice to the type of chapter, then use MCQs to confirm whether understanding is stable.",
        ],
      },
      {
        title: "Review why the wrong option felt tempting",
        paragraphs: [
          "Chemistry mistakes often come from similar-looking options, not total confusion. That means explanation review matters more than many students expect.",
          "If you can identify why the wrong option looked believable, your next attempt becomes much more precise.",
        ],
      },
      {
        title: "Build recall with repetition, not panic revision",
        paragraphs: [
          "Chemistry improves through repeated contact with reactions, trends, formulas, and concepts. The students who keep revisiting weak areas usually stabilize faster.",
          "That makes chapter-wise practice especially useful close to the exam.",
        ],
      },
    ],
  },
  {
    slug: "mdcat-physics-preparation-strategy",
    title: "MDCAT Physics Preparation Strategy For Better Question Handling",
    description: "A Physics-specific guide for MDCAT students who need stronger chapter control, formula recall, and error review.",
    eyebrow: "Physics Strategy",
    readingTime: "5 min read",
    examFocus: "MDCAT Physics",
    sections: [
      {
        title: "Physics needs more than reading confidence",
        paragraphs: [
          "Many students feel comfortable with Physics theory until MCQs force them to apply it quickly. That is where weak formula handling and rushed setup start costing marks.",
          "Practice should therefore include both concept review and repeated application-style questions.",
        ],
      },
      {
        title: "Use chapter-wise practice to locate exact failure points",
        paragraphs: [
          "A mixed Physics score can hide whether the real problem is mechanics, electromagnetism, optics, or thermal physics. Chapter-wise solving makes the weak unit visible quickly.",
          "That gives you a better revision target than general frustration after a low score.",
        ],
      },
      {
        title: "Review careless and conceptual errors separately",
        paragraphs: [
          "Some Physics mistakes come from weak concepts. Others come from sign errors, unit confusion, or skipping one detail in the question.",
          "You improve faster when those two error types are reviewed separately.",
        ],
      },
    ],
  },
  {
    slug: "ecat-physics-preparation-strategy",
    title: "ECAT Physics Preparation Strategy For Speed And Precision",
    description: "A practical ECAT Physics guide focused on timed solving, chapter diagnosis, and reducing careless loss.",
    eyebrow: "Physics Strategy",
    readingTime: "5 min read",
    examFocus: "ECAT Physics",
    sections: [
      {
        title: "Timing changes the subject",
        paragraphs: [
          "In ECAT, Physics is not the same subject it feels like in untimed preparation. Time pressure changes decision quality and exposes weak setup habits.",
          "That is why timed chapter sets are useful long before the final revision stage.",
        ],
      },
      {
        title: "Let timed tests expose slow chapters",
        paragraphs: [
          "Some chapters stay conceptually fine but practically slow. Students usually find these only when they start solving against the clock.",
          "Once the slow chapters are visible, revision becomes much sharper.",
        ],
      },
      {
        title: "Protect marks by reviewing avoidable loss",
        paragraphs: [
          "Physics score loss is not always about difficult questions. It often comes from avoidable arithmetic slips, skipped units, or overconfident guessing.",
          "A disciplined review loop reduces this loss noticeably over time.",
        ],
      },
    ],
  },
  {
    slug: "how-to-revise-mcqs-before-entry-test",
    title: "How To Revise MCQs Before An Entry Test Without Getting Lost",
    description: "A public guide on how to revise MCQs, wrong attempts, and weak chapters before MDCAT, ECAT, or NET.",
    eyebrow: "Revision Guide",
    readingTime: "6 min read",
    examFocus: "All Entry Tests",
    sections: [
      {
        title: "Revision should be filtered, not endless",
        paragraphs: [
          "The last phase before an entry test is where many students lose structure. They start revising everything at once and end up retaining less.",
          "A better system is to revise in layers: weak chapters first, then repeated wrong MCQs, then selected mixed review.",
        ],
      },
      {
        title: "Wrong attempts deserve priority",
        paragraphs: [
          "A wrong MCQ is stronger revision material than a random familiar one because it points directly to a past failure.",
          "That makes wrong-attempt review one of the highest-value activities close to the exam.",
        ],
      },
      {
        title: "Do not abandon timing during revision",
        paragraphs: [
          "Late revision should still include some timed work. Otherwise students become comfortable again but not exam-ready.",
          "Even short timed blocks help keep the pressure realistic.",
        ],
      },
    ],
  },
  {
    slug: "how-to-use-mock-tests-effectively",
    title: "How To Use Mock Tests Effectively Instead Of Just Chasing Scores",
    description: "A guide on how mock tests should be reviewed and used as diagnostic tools during entry-test prep.",
    eyebrow: "Mock-Test Guide",
    readingTime: "5 min read",
    examFocus: "All Entry Tests",
    sections: [
      {
        title: "A mock test is a diagnostic tool first",
        paragraphs: [
          "Students often treat mock tests as emotional events instead of analytical ones. The real value of a mock is in what it exposes, not just in the score it produces.",
          "A good review should tell you which chapters slowed you down, which sections collapsed, and which errors were avoidable.",
        ],
      },
      {
        title: "Review by weakness, not only by chronology",
        paragraphs: [
          "Going through a mock test from question one to the end is not always the best review method. It is usually better to group mistakes by chapter, concept, or error type.",
          "That lets the next study session attack the real problem directly.",
        ],
      },
      {
        title: "Use mocks to shape the next week",
        paragraphs: [
          "Every serious mock should change your next few study sessions. If nothing changes afterward, the test was mostly wasted.",
          "Mock tests become powerful when they actively reshape the routine.",
        ],
      },
    ],
  },
  {
    slug: "how-to-fix-wrong-mcqs-and-weak-chapters",
    title: "How To Fix Wrong MCQs And Weak Chapters More Systematically",
    description: "A public guide on turning wrong attempts and weak chapters into a focused revision system.",
    eyebrow: "Mistake Review",
    readingTime: "5 min read",
    examFocus: "All Entry Tests",
    sections: [
      {
        title: "Weak chapters need a return system",
        paragraphs: [
          "Most students know which chapters feel weak, but fewer have a proper system for returning to them. That is why the same errors repeat for weeks.",
          "A stronger approach is to log weak chapters and revisit them on a planned loop instead of only when panic appears.",
        ],
      },
      {
        title: "Wrong MCQs should become revision assets",
        paragraphs: [
          "Every wrong attempt can become useful if it is reviewed with enough clarity. The aim is not just to see the answer, but to understand what failed in your thinking.",
          "That turns mistakes into high-value revision material.",
        ],
      },
      {
        title: "Improvement comes from closing loops",
        paragraphs: [
          "Performance rises when the same chapter is not allowed to stay weak for too long. Review, re-solve, and retest the chapter until it becomes stable.",
          "This loop is more reliable than constantly moving forward with unresolved gaps.",
        ],
      },
    ],
  },
];

export function getPublicGuide(slug: string) {
  return PUBLIC_GUIDES.find((guide) => guide.slug === slug) ?? null;
}
