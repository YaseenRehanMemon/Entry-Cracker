export interface NoteMappingEntry {
  noteSlug: string;
  label: string;
  chapterSlugs: string[];
  notesBookSlug?: string;
}

export const TEACHER_NOTES_MAP: Record<string, NoteMappingEntry[]> = {
  "sir-zohaib-physics-mcqs": [
    {
      noteSlug: "unit-1",
      label: "Unit 1: Units, Dimensions & Scalars, Vectors",
      chapterSlugs: ["units-and-vectors"],
      notesBookSlug: "sir-zohaib-physics-notes",
    },
    {
      noteSlug: "unit-2",
      label: "Unit 2: Motion and Force",
      chapterSlugs: ["motion-in-1d-2d", "force"],
      notesBookSlug: "sir-zohaib-physics-notes",
    },
    {
      noteSlug: "unit-3",
      label: "Unit 3: Torque, Work, Power and Energy",
      chapterSlugs: ["torque", "work"],
      notesBookSlug: "sir-zohaib-physics-notes",
    },
    {
      noteSlug: "unit-4",
      label: "Unit 4: SHM, Waves and Sound",
      chapterSlugs: ["shm", "waves"],
      notesBookSlug: "sir-zohaib-physics-notes",
    },
    {
      noteSlug: "unit-5",
      label: "Unit 5: Fluid Statics and Fluid Dynamics",
      chapterSlugs: ["fluid-dynamics"],
      notesBookSlug: "sir-zohaib-physics-notes",
    },
    {
      noteSlug: "unit-6",
      label: "Unit 6: Heat and Thermodynamics",
      chapterSlugs: ["heat", "thermodynamics"],
      notesBookSlug: "sir-zohaib-physics-notes",
    },
    {
      noteSlug: "unit-7",
      label: "Unit 7: Electrostatics, Current Electricity and Electromagnetism",
      chapterSlugs: [
        "electrostatics",
        "current-electricity",
        "electromagnetic-induction",
        "electromagnetism",
      ],
      notesBookSlug: "sir-zohaib-physics-notes",
    },
    {
      noteSlug: "unit-8",
      label: "Unit 8: Alternating Current and Instruments",
      chapterSlugs: ["electrical-measuring-instruments"],
      notesBookSlug: "sir-zohaib-physics-notes",
    },
    {
      noteSlug: "unit-9",
      label: "Unit 9: Modern Physics and Electronics",
      chapterSlugs: [
        "photoelectric-effect",
        "modern-physics",
        "nuclear-physics",
        "atomic-spectra",
        "electronics",
        "electromagnetic-waves",
      ],
      notesBookSlug: "sir-zohaib-physics-notes",
    },
    {
      noteSlug: "unit-10",
      label: "Unit 10: Nature of Light and Geometrical Optics",
      chapterSlugs: ["nature-of-light", "optics"],
      notesBookSlug: "sir-zohaib-physics-notes",
    },
  ],
  "sir-zohaib-physics-notes": [
    {
      noteSlug: "unit-1",
      label: "Unit 1: Units, Dimensions & Scalars, Vectors",
      chapterSlugs: ["units-and-vectors"],
    },
    {
      noteSlug: "unit-2",
      label: "Unit 2: Motion and Force",
      chapterSlugs: ["motion-in-1d-2d", "force"],
    },
    {
      noteSlug: "unit-3",
      label: "Unit 3: Torque, Work, Power and Energy",
      chapterSlugs: ["torque", "work"],
    },
    {
      noteSlug: "unit-4",
      label: "Unit 4: SHM, Waves and Sound",
      chapterSlugs: ["shm", "waves"],
    },
    {
      noteSlug: "unit-5",
      label: "Unit 5: Fluid Statics and Fluid Dynamics",
      chapterSlugs: ["fluid-dynamics"],
    },
    {
      noteSlug: "unit-6",
      label: "Unit 6: Heat and Thermodynamics",
      chapterSlugs: ["heat", "thermodynamics"],
    },
    {
      noteSlug: "unit-7",
      label: "Unit 7: Electrostatics, Current Electricity and Electromagnetism",
      chapterSlugs: [
        "electrostatics",
        "current-electricity",
        "electromagnetic-induction",
        "electromagnetism",
      ],
    },
    {
      noteSlug: "unit-8",
      label: "Unit 8: Alternating Current and Instruments",
      chapterSlugs: ["electrical-measuring-instruments"],
    },
    {
      noteSlug: "unit-9",
      label: "Unit 9: Modern Physics and Electronics",
      chapterSlugs: [
        "photoelectric-effect",
        "modern-physics",
        "nuclear-physics",
        "atomic-spectra",
        "electronics",
        "electromagnetic-waves",
      ],
    },
    {
      noteSlug: "unit-10",
      label: "Unit 10: Nature of Light and Geometrical Optics",
      chapterSlugs: ["nature-of-light", "optics"],
    },
  ],
};

export function getBookNoteMappings(bookSlug: string) {
  return TEACHER_NOTES_MAP[bookSlug] ?? [];
}

export function getChapterNoteMapping(bookSlug: string, chapterSlug: string) {
  return getBookNoteMappings(bookSlug).find((entry) => entry.chapterSlugs.includes(chapterSlug)) ?? null;
}

export function getNoteMappingBySlug(bookSlug: string, noteSlug: string) {
  return getBookNoteMappings(bookSlug).find((entry) => entry.noteSlug === noteSlug) ?? null;
}
