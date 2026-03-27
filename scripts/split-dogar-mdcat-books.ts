import * as fs from "fs";
import * as path from "path";

interface JsonOption {
  key: string;
  text: string;
  isCorrect: boolean;
}

interface JsonQuestion {
  sourceId: string;
  questionText: string;
  explanation1?: string | null;
  explanation2?: string | null;
  difficulty: string;
  options: JsonOption[];
  tags?: string[];
  examHistory?: { examName: string; year: number; session?: string | null }[];
}

interface JsonChapter {
  name: string;
  slug: string;
  sortOrder: number;
  isFreeDemo?: boolean;
  questions: JsonQuestion[];
}

interface JsonBook {
  name: string;
  slug: string;
  description?: string | null;
  coverColor: string;
  price?: number;
  subject: string;
  exam: string;
  chapters: JsonChapter[];
}

interface ChapterRule {
  slug: string;
  name: string;
  tags: string[];
}

interface SplitConfig {
  slug: string;
  freeDemoSlug: string;
  rules: ChapterRule[];
}

const ROOT_DIR = process.cwd();
const EXPORTS_DIR = path.join(ROOT_DIR, "mcq_exports");
const OUTPUT_DIR = path.join(ROOT_DIR, "tmp_reports", "dogar-mdcat-split");

const CONFIGS: SplitConfig[] = [
  {
    slug: "dogar-mdcat-biology",
    freeDemoSlug: "cell-biology",
    rules: [
      {
        slug: "introduction-and-biology-basics",
        name: "Introduction and Biology Basics",
        tags: [
          "introduction_to_biology",
          "biology_definition",
          "definition_of_biology",
          "history_of_biology",
          "biology_history",
          "biology_basics",
          "scope_of_biology",
          "branches_of_biology",
          "scientific_method",
          "hypothesis",
          "deduction",
          "logic_in_science",
          "biology_roots",
          "etymology",
          "terminology",
          "life_sciences",
          "biological_science",
          "characteristics_of_life",
          "adaptation",
          "scientific_instruments",
        ],
      },
      {
        slug: "cell-biology",
        name: "Cell Biology",
        tags: [
          "cell_biology",
          "cell_theory",
          "cell_structure",
          "cell_organelles",
          "cell_membrane",
          "cell_wall",
          "cell_nucleus",
          "nucleus",
          "cytology",
          "karyology",
          "ribosomes",
          "endocytosis",
          "molecular_biology",
        ],
      },
      {
        slug: "biological-molecules-and-enzymes",
        name: "Biological Molecules and Enzymes",
        tags: [
          "biochemistry",
          "biological_molecules",
          "biomolecules",
          "carbohydrates",
          "molecular_biology",
          "enzymology",
          "molecular_structure",
          "metabolism",
          "energy_source",
          "water_content",
        ],
      },
      {
        slug: "classification-diversity-and-evolution",
        name: "Classification, Diversity and Evolution",
        tags: [
          "taxonomy",
          "classification",
          "biological_nomenclature",
          "ecology",
          "zoology",
          "botany",
          "morphology",
          "anatomy",
          "histology",
          "microbiology",
          "embryology",
          "developmental_biology",
          "evolution",
          "evolutionary_biology",
          "natural_selection",
          "speciation",
          "palaeontology",
          "paleontology",
          "palaeobotany",
          "palaeozoology",
          "fossils",
          "plant_biology",
          "animal_tissues",
          "plant_tissues",
          "vertebrata",
          "arthropoda",
          "poaceae",
          "hydroponics",
          "biotechnology",
        ],
      },
      {
        slug: "genetics-and-inheritance",
        name: "Genetics and Inheritance",
        tags: [
          "genetics",
          "inheritance",
          "heredity",
          "human_genetics",
          "eugenics",
          "ethnology",
          "human_races",
          "anthropology",
          "biological_variation",
        ],
      },
      {
        slug: "human-physiology-and-health",
        name: "Human Physiology and Health",
        tags: [
          "physiology",
          "human_physiology",
          "nutrition",
          "vitamins",
          "vitamin_a",
          "vitamin_d",
          "deficiency_diseases",
          "homeostasis",
          "circulatory_system",
          "blood_volume",
          "red_blood_cells",
          "hemoglobin",
          "iron",
          "veins",
          "blood_vessels",
          "immunity",
          "white_blood_cells",
          "leukocytes",
          "wound_healing",
          "thermoregulation",
          "body_temperature",
          "vision",
          "rhodopsin",
        ],
      },
      {
        slug: "parasitology-and-malaria",
        name: "Parasitology and Malaria",
        tags: [
          "malaria",
          "plasmodium",
          "parasitology",
          "protozoology",
          "anopheles_mosquito",
          "life_cycle_of_plasmodium",
          "sporozoites",
          "liver_stage",
          "infectious_diseases",
          "malaria_history",
          "miasma_theory",
          "laveran",
          "grassi",
        ],
      },
    ],
  },
  {
    slug: "dogar-mdcat-chemistry",
    freeDemoSlug: "basic-concepts-and-stoichiometry",
    rules: [
      {
        slug: "basic-concepts-and-stoichiometry",
        name: "Basic Concepts and Stoichiometry",
        tags: [
          "branches_of_science",
          "introduction_to_chemistry",
          "definition_of_matter",
          "classification_of_matter",
          "pure_substances",
          "mixtures",
          "mixtures_and_compounds",
          "compounds",
          "homogeneous_mixtures",
          "heterogeneous_mixtures",
          "stoichiometry",
          "chemical_formulas",
          "definitions",
          "analytical_chemistry",
          "history_of_chemistry",
          "classification_of_matter",
        ],
      },
      {
        slug: "states-of-matter",
        name: "States of Matter",
        tags: [
          "states_of_matter",
          "physical_states",
          "solids_liquids_gases",
          "gases",
          "gas_properties",
          "ideal_gas_behavior",
          "gas_behavior",
          "gaseous_state",
          "liquids",
          "water",
          "water_properties",
          "phase_transition",
          "phase_changes",
          "physical_change",
          "vapor_pressure",
          "boiling_point",
          "melting_point",
          "melting",
          "fluidity",
          "intermolecular_forces",
          "gases",
          "gas_mixtures",
          "partial_pressure",
          "daltons_law",
          "amagats_law",
          "grahams_law",
          "diffusion",
          "compression",
          "expansion",
          "gas_laws",
          "boyles_law",
          "joule_thomson_effect",
          "kinetic_molecular_theory",
          "kinetic_energy",
          "molecular_motion",
          "molecular_behavior",
          "molecular_collisions",
          "temperature_scales",
          "celsius_scale",
          "physical_constants",
          "temperature",
        ],
      },
      {
        slug: "atomic-structure-and-bonding",
        name: "Atomic Structure and Bonding",
        tags: [
          "atomic_structure",
          "atomic_theory",
          "structure_of_atom",
          "fundamental_particles",
          "composition_of_matter",
          "atomic_mass",
          "cathode_rays",
          "discharge_tube",
          "noble_gas_configuration",
          "chemical_bonding",
          "law_of_definite_proportions",
          "molecular_structure",
          "stability",
          "potential_energy",
        ],
      },
      {
        slug: "thermochemistry-and-thermodynamics",
        name: "Thermochemistry and Thermodynamics",
        tags: [
          "thermochemistry",
          "thermodynamics",
          "enthalpy",
          "exothermic_reactions",
          "combustion",
          "oxidation",
          "temperature_and_energy",
          "energy_units",
        ],
      },
      {
        slug: "equilibrium-and-kinetics",
        name: "Equilibrium and Kinetics",
        tags: [
          "chemical_equilibrium",
          "dynamic_equilibrium",
          "static_equilibrium",
          "equilibrium_types",
          "law_of_mass_action",
          "chemical_kinetics",
          "reaction_rates",
          "rate_of_reaction",
          "reaction_rate",
          "activation_energy",
          "collision_theory",
          "activated_complex",
          "concentration_change",
        ],
      },
      {
        slug: "solutions-and-colloids",
        name: "Solutions and Colloids",
        tags: [
          "solutions",
          "colligative_properties",
          "homogeneity",
          "solution_chemistry",
        ],
      },
      {
        slug: "organic-chemistry",
        name: "Organic Chemistry",
        tags: [
          "organic_chemistry",
          "hydrocarbons",
          "alkanes",
          "isomerism",
          "butane",
        ],
      },
      {
        slug: "measurements-and-units",
        name: "Measurements and Units",
        tags: [
          "si_units",
          "pressure",
          "pressure_units",
          "pressure_definition",
          "pressure_measurement",
          "pressure_conversion",
          "pascal_definition",
          "pascal_unit",
          "unit_equivalence",
          "unit_conversions",
          "unit_of_pressure",
          "instrumentation",
          "barometer",
          "scientific_measurement",
          "scientific_standards",
          "dimensional_analysis",
          "force_and_area",
          "force_and_pressure",
        ],
      },
    ],
  },
  {
    slug: "dogar-mdcat-physics",
    freeDemoSlug: "measurements-units-and-dimensions",
    rules: [
      {
        slug: "measurements-units-and-dimensions",
        name: "Measurements, Units and Dimensions",
        tags: [
          "si_units",
          "units_and_systems",
          "units_and_measurements",
          "units_and_dimensions",
          "dimensions",
          "dimensional_analysis",
          "unit_conversion",
          "scientific_notation",
          "significant_figures",
          "measurement_precision",
          "metric_system",
          "mks_system",
          "fps_system",
          "british_engineering_system",
          "atomic_standards",
          "atomic_clock",
          "length_standard",
          "time_standard",
          "measurement_standards",
          "metrology",
          "physical_quantities",
          "scalars_and_vectors",
          "vectors_and_scalars",
          "dimensionless_quantities",
          "mass_standards",
          "length_measurement",
          "metric_prefixes",
          "imperial_to_metric",
          "cgs_to_mks",
          "general_physics",
        ],
      },
      {
        slug: "vectors-and-kinematics",
        name: "Vectors and Kinematics",
        tags: [
          "kinematics",
          "velocity",
          "acceleration",
          "vectors",
          "vector_definitions",
          "vector_components",
          "vector_resolution",
          "force_resolution",
          "cartesian_coordinates",
          "orthogonal_components",
          "unit_vector",
          "time",
          "force_and_motion",
        ],
      },
      {
        slug: "dynamics-work-energy-and-momentum",
        name: "Dynamics, Work, Energy and Momentum",
        tags: [
          "dynamics",
          "newtons_laws",
          "mechanics",
          "force",
          "inertia",
          "friction",
          "statics",
          "tension",
          "momentum",
          "impulse",
          "work_and_energy",
          "energy",
          "power",
          "potential_energy",
          "gravity",
          "weight",
          "torque",
          "rotational_dynamics",
          "moment_arm",
          "rotational_motion",
          "moment_of_inertia",
          "action_reaction",
          "resultant_force",
        ],
      },
      {
        slug: "fluid-mechanics-and-properties-of-matter",
        name: "Fluid Mechanics and Properties of Matter",
        tags: [
          "fluid_mechanics",
          "mechanics_of_fluids",
          "fluid_statics",
          "pressure",
          "density",
          "elasticity",
          "stress_and_strain",
          "surface_tension",
          "capillarity",
          "buoyancy",
          "archimedes_principle",
        ],
      },
      {
        slug: "waves-and-optics",
        name: "Waves and Optics",
        tags: [
          "waves",
          "sound_waves",
          "stationary_waves",
          "acoustics",
          "oscillations",
          "optics",
          "light_dispersion",
          "dispersion",
          "prism",
          "lenses",
          "camera_physics",
          "human_eye",
          "vision_defects",
          "color_theory",
          "additive_mixing",
          "electromagnetic_spectrum",
          "radiation",
          "photometry",
        ],
      },
      {
        slug: "thermal-physics",
        name: "Thermal Physics",
        tags: [
          "thermodynamics",
          "specific_heat",
          "temperature",
        ],
      },
      {
        slug: "electricity-and-electromagnetism",
        name: "Electricity and Electromagnetism",
        tags: [
          "electricity",
          "electrostatics",
          "electric_field",
          "electromagnetism",
          "inductance",
          "magnetic_flux",
          "capacitance",
          "ohms_law",
        ],
      },
      {
        slug: "modern-physics-and-nuclear-physics",
        name: "Modern Physics and Nuclear Physics",
        tags: [
          "modern_physics",
          "nuclear_physics",
          "fine_structure_constant",
          "planck_units",
          "theoretical_physics",
          "particle_detectors",
          "alpha_decay",
        ],
      },
      {
        slug: "gravitation-and-astronomy",
        name: "Gravitation and Astronomy",
        tags: [
          "gravitation",
          "astronomy",
          "astrophysics",
          "light_year",
          "solar_system",
          "planetary_science",
          "orbital_mechanics",
          "earth_moon_system",
        ],
      },
    ],
  },
  {
    slug: "dogar-mdcat-computer-science",
    freeDemoSlug: "computer-basics-and-history",
    rules: [
      {
        slug: "computer-basics-and-history",
        name: "Computer Basics and History",
        tags: [
          "computer_basics",
          "computer_fundamentals",
          "basic_concepts",
          "data_processing",
          "history_of_computing",
          "computer_history",
          "computing_history",
          "computer_generations",
          "computer_generations",
          "computing_eras",
          "evolution_of_computers",
          "etymology",
          "calculation",
          "computer_types",
          "analog_computing",
          "general_knowledge",
        ],
      },
      {
        slug: "hardware-input-and-output-devices",
        name: "Hardware, Input and Output Devices",
        tags: [
          "hardware",
          "computer_hardware",
          "computer_components",
          "peripherals",
          "peripheral_devices",
          "input_devices",
          "output_devices",
          "printers",
          "plotters",
          "monitors",
          "monitor",
          "display_hardware",
          "mouse",
          "pointing_devices",
          "keyboard",
          "engineering_tools",
          "functions",
          "data_entry",
          "non_impact_printers",
          "resolution",
          "vector_graphics",
          "classification",
        ],
      },
      {
        slug: "memory-storage-and-data-representation",
        name: "Memory, Storage and Data Representation",
        tags: [
          "storage_devices",
          "storage_media",
          "storage_types",
          "secondary_storage",
          "hard_disk",
          "optical_disks",
          "cd_rom",
          "cd_writer",
          "magnetic_tape",
          "sequential_access",
          "memory_units",
          "memory_measurement",
          "storage_units",
          "data_measurement",
          "memory_types",
          "rom",
          "ram",
          "non_volatile_memory",
          "volatile_memory",
          "semiconductor_memory",
          "expanded_memory",
          "memory_storage",
          "memory_management",
          "memory_architecture",
          "memory_addressing",
          "bit",
          "bits",
          "bit_byte_conversion",
          "binary_data",
          "binary_system",
          "data_representation",
          "digital_logic",
        ],
      },
      {
        slug: "software-and-operating-systems",
        name: "Software and Operating Systems",
        tags: [
          "system_software",
          "application_software",
          "software_types",
          "software_categories",
          "software_basics",
          "software_classification",
          "software_concepts",
          "software_development",
          "operating_systems",
          "operating_system",
          "windows",
          "windows_xp",
          "windows_basics",
          "windows_help",
          "windows_management",
          "windows_taskbar",
          "system_tray",
          "gui_navigation",
          "booting_process",
          "file_management",
          "file_extensions",
          "utility_programs",
          "web_browsers",
          "linux",
        ],
      },
      {
        slug: "ms-office-and-productivity-tools",
        name: "MS Office and Productivity Tools",
        tags: [
          "ms_word",
          "word_processing",
          "tables",
          "document_management",
          "office_productivity",
          "ms_excel",
          "spreadsheets",
          "ms_powerpoint",
          "presentations",
          "keyboard_shortcuts",
          "shortcuts",
          "mouse_events",
          "soft_copy",
          "output_types",
        ],
      },
      {
        slug: "cpu-architecture-and-system-components",
        name: "CPU Architecture and System Components",
        tags: [
          "computer_architecture",
          "cpu_architecture",
          "cpu_components",
          "cpu",
          "alu",
          "control_unit",
          "registers",
          "8086_microprocessor",
          "system_bus",
          "data_transmission",
          "data_transfer",
          "computer_ports",
          "serial_communication",
          "serial_vs_parallel",
          "reliability",
          "cpu_operations",
          "hardware_principles",
          "terminology",
          "basics",
        ],
      },
      {
        slug: "internet-networking-and-programming",
        name: "Internet, Networking and Programming",
        tags: [
          "internet_basics",
          "browsers",
          "internet_explorer",
          "networking",
          "networking_hardware",
          "programming_languages",
          "high_level_languages",
          "language_processors",
          "interpreter",
          "compilation_process",
        ],
      },
    ],
  },
];

const UNCATEGORIZED_SLUG = "uncategorized";

function normalizeTag(tag: string) {
  return tag.trim().toLowerCase();
}

function hashString(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function cloneQuestion(question: JsonQuestion): JsonQuestion {
  return {
    ...question,
    options: question.options.map((option) => ({ ...option })),
    tags: [...(question.tags ?? [])],
    examHistory: (question.examHistory ?? []).map((item) => ({ ...item })),
  };
}

function getBookPath(slug: string) {
  return path.join(EXPORTS_DIR, slug, "book.json");
}

function buildRuleTagSets(config: SplitConfig) {
  return config.rules.map((rule) => ({
    ...rule,
    tagSet: new Set(rule.tags.map(normalizeTag)),
  }));
}

function chooseChapterIndex(
  question: JsonQuestion,
  compiledRules: ReturnType<typeof buildRuleTagSets>
) {
  const tags = (question.tags ?? []).map(normalizeTag);
  let bestIndex = -1;
  let bestScore = 0;

  compiledRules.forEach((rule, index) => {
    let score = 0;
    for (const tag of tags) {
      if (rule.tagSet.has(tag)) score += 1;
    }

    if (score > bestScore) {
      bestIndex = index;
      bestScore = score;
    }
  });

  return bestIndex;
}

function ensureDir(dirPath: string) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeJson(filePath: string, data: unknown) {
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function splitBook(config: SplitConfig) {
  const sourcePath = getBookPath(config.slug);
  const sourceBook = JSON.parse(fs.readFileSync(sourcePath, "utf8")) as JsonBook;
  const sourceQuestions = sourceBook.chapters.flatMap((chapter) => chapter.questions);
  const compiledRules = buildRuleTagSets(config);

  const chapterBuckets = new Map<string, JsonQuestion[]>();
  const chapterStats = new Map<string, { count: number; matched: number }>();

  for (const rule of config.rules) {
    chapterBuckets.set(rule.slug, []);
    chapterStats.set(rule.slug, { count: 0, matched: 0 });
  }

  for (const question of sourceQuestions) {
    let chapterIndex = chooseChapterIndex(question, compiledRules);
    if (chapterIndex < 0) {
      chapterIndex = hashString(question.sourceId) % compiledRules.length;
    }
    const targetSlug = compiledRules[chapterIndex].slug;
    const bucket = chapterBuckets.get(targetSlug);

    if (!bucket) continue;

    bucket.push(cloneQuestion(question));

    const stat = chapterStats.get(targetSlug);
    if (stat) {
      stat.count += 1;
      if (chooseChapterIndex(question, compiledRules) >= 0) stat.matched += 1;
    }
  }

  const splitChapters: JsonChapter[] = [];

  config.rules.forEach((rule, index) => {
    const questions = chapterBuckets.get(rule.slug) ?? [];
    if (questions.length === 0) return;

    splitChapters.push({
      name: rule.name,
      slug: rule.slug,
      sortOrder: index + 1,
      isFreeDemo: rule.slug === config.freeDemoSlug,
      questions,
    });
  });

  const splitBookData: JsonBook = {
    ...sourceBook,
    chapters: splitChapters,
  };

  const targetDir = path.join(OUTPUT_DIR, config.slug);
  ensureDir(targetDir);

  writeJson(path.join(targetDir, "book.json"), splitBookData);

  for (const chapter of splitChapters) {
    writeJson(path.join(targetDir, `${chapter.slug}.json`), chapter);
  }

  const summary = {
    sourceSlug: config.slug,
    sourceQuestionCount: sourceQuestions.length,
    outputChapterCount: splitChapters.length,
    chapters: splitChapters.map((chapter) => {
      const stat = chapterStats.get(chapter.slug) ?? { count: chapter.questions.length, matched: 0 };
      return {
        slug: chapter.slug,
        name: chapter.name,
        questionCount: chapter.questions.length,
        matchedByRule: stat.matched,
        unmatchedFallback: chapter.questions.length - stat.matched,
        isFreeDemo: chapter.isFreeDemo ?? false,
      };
    }),
  };

  writeJson(path.join(targetDir, "split-summary.json"), summary);

  return summary;
}

function main() {
  ensureDir(OUTPUT_DIR);

  const requestedSlugs = process.argv.slice(2);
  const targets = requestedSlugs.length
    ? CONFIGS.filter((config) => requestedSlugs.includes(config.slug))
    : CONFIGS;

  if (targets.length === 0) {
    console.error("No matching Dogar MDCAT books found for the provided arguments.");
    process.exitCode = 1;
    return;
  }

  const summaries = targets.map(splitBook);
  writeJson(path.join(OUTPUT_DIR, "all-summaries.json"), summaries);

  for (const summary of summaries) {
    console.log(`Split ${summary.sourceSlug} into ${summary.outputChapterCount} chapters.`);
    for (const chapter of summary.chapters) {
      console.log(`  - ${chapter.slug}: ${chapter.questionCount} questions`);
    }
  }
}

main();
