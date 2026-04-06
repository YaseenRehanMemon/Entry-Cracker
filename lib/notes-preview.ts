export type NoteBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "bullet_list"; title: string | null; items: string[] }
  | { type: "definition"; title: string; text: string }
  | { type: "formula"; title: string | null; latex: string; explanation: string | null }
  | { type: "example"; title: string | null; problem: string; solution: string }
  | { type: "tip"; text: string }
  | { type: "warning"; text: string }
  | { type: "summary"; text: string };

export interface ChapterNotePreview {
  title: string;
  subject: string;
  exam: string;
  chapter: string;
  chapterSlug: string;
  teacherName: string;
  sourceType: "teacher_pdf_notes";
  blocks: NoteBlock[];
  sourceIssues: string[];
}

export const unitOneNotePreview: ChapterNotePreview = {
  title: "Unit, Dimensions & Scalars, Vectors",
  subject: "Physics",
  exam: "MDCAT & ECAT",
  chapter: "Unit, Dimensions & Scalars, Vectors",
  chapterSlug: "unit-dimensions-scalars-vectors",
  teacherName: "Engr. Zuhaib Ahmed Bhatti",
  sourceType: "teacher_pdf_notes",
  blocks: [
    { type: "heading", text: "Shortcut tricks & key points" },
    {
      type: "paragraph",
      text: "Physics is a branch of physical science that deals with matter, energy and their mutual interaction.",
    },
    {
      type: "bullet_list",
      title: "Branches of Physics",
      items: [
        "Classical Physics comprises Mechanics, Heat, Electricity, Thermodynamics, Electromagnetism, and Light (Optics).",
        "Modern Physics comprises Atomic and Molecular Physics, Nuclear Physics, Particle Physics, and Relativity Physics.",
        "Twentieth century Physics is called the century of Physics.",
        "Modern Physics is also called Quantum Physics.",
      ],
    },
    {
      type: "definition",
      title: "Physical Quantity",
      text: "All measurable quantities are called physical quantities, or quantities in terms of which laws of Physics can be expressed.",
    },
    {
      type: "formula",
      title: "Physical quantity relation",
      latex: "Q = nu",
      explanation: "Here, $n$ is the numerical value and $u$ is the unit. Thus, for the same quantity, $n_1u_1 = n_2u_2$.",
    },
    {
      type: "definition",
      title: "Fundamental and Derived Quantities",
      text: "Fundamental (base) quantities are those which are independent of others. Those physical quantities which are derived from fundamental quantities are called derived quantities.",
    },
    {
      type: "bullet_list",
      title: "Important points",
      items: [
        "There are two supplementary quantities. They have units but no dimensions.",
        "Plane angle $\\theta$: $s = r\\theta$, S.I. unit radian.",
        "Solid angle $\\Omega$: $A = r^2\\Omega$, S.I. unit steradian $(\\mathrm{sr})$.",
        "All accurately known digits and the first doubtful digit are known as significant figures.",
        "Light year $(\\mathrm{Ly})$, parsec, astronomical unit $(\\mathrm{AU})$, angstrom, yard, foot, micron, meter, kilometer, fermi $(\\mathrm{fm})$, and mile are units of length.",
        "Order of larger to smaller length units: parsec $>$ light year $>$ AU $>$ mile $>$ km $>$ meter $>$ yard $>$ foot $>$ micron $>$ angstrom $>$ fm.",
        "Earth has both orbital and spin motion.",
        "Earth completes one revolution around the Sun in one year, where $1\\text{ year} = 3.15 \\times 10^7\\,\\text{s}$.",
        "The time period of Earth about its own axis is 24 hours, which is called universal time.",
      ],
    },
    {
      type: "definition",
      title: "Dimensions",
      text: "Dimensions are the powers to which the fundamental or base quantities are raised. They denote the nature of a physical quantity.",
    },
    {
      type: "bullet_list",
      title: "Important dimensions",
      items: [
        "Force: $[MLT^{-2}]$",
        "Energy or work: $[ML^2T^{-2}]$",
        "Pressure: $[ML^{-1}T^{-2}]$",
        "Coefficient of viscosity: $[ML^{-1}T^{-1}]$",
        "Universal gravitational constant: $[M^{-1}L^3T^{-2}]$",
        "Planck's constant: $[ML^2T^{-1}]$",
        "Electric charge: $[AT]$",
        "Frequency: $[M^0L^0T^{-1}]$",
      ],
    },
    {
      type: "definition",
      title: "Principle of Homogeneity",
      text: "We can add, subtract, and equate only the same kind or nature of physical quantities. For example, if $A + B = C$, then $A$, $B$, and $C$ must have the same dimensions.",
    },
    { type: "heading", text: "Percentage error" },
    {
      type: "formula",
      title: "Relative uncertainty",
      latex: "\\frac{\\Delta x}{x}",
      explanation: "This is also called fractional error.",
    },
    {
      type: "formula",
      title: "Percentage uncertainty",
      latex: "\\frac{\\Delta x}{x} \\times 100\\%",
      explanation: "This gives percentage error or percentage uncertainty.",
    },
    {
      type: "example",
      title: "Example 01",
      problem: "If percentage uncertainty in the radius of a sphere is $4\\%$, calculate the percentage uncertainty in the volume of the sphere.",
      solution: "For a sphere, $V = \\frac{4}{3}\\pi r^3$. Therefore, $\\frac{\\Delta V}{V} \\times 100\\% = 3\\left(\\frac{\\Delta r}{r} \\times 100\\%\\right) = 3 \\times 4\\% = 12\\%$.",
    },
    {
      type: "example",
      title: "Example 02",
      problem: "If $P = \\frac{A^2B}{\\sqrt{D}}$, find percentage error in $P$. Given that the percentage errors in $A$, $B$, and $D$ are $2\\%$, $4\\%$, and $6\\%$ respectively.",
      solution: "Using powers in percentage error, $\\frac{\\Delta P}{P}\\% = 2\\left(\\frac{\\Delta A}{A}\\%\\right) + \\frac{\\Delta B}{B}\\% + \\frac{1}{2}\\left(\\frac{\\Delta D}{D}\\%\\right)$. Hence, $\\frac{\\Delta P}{P}\\% = 2(2\\%) + 4\\% + \\frac{1}{2}(6\\%) = 11\\%$.",
    },
    { type: "heading", text: "Scalars and vectors" },
    { type: "definition", title: "Scalar Quantity", text: "A scalar quantity is a quantity that has only magnitude." },
    { type: "definition", title: "Vector Quantity", text: "A vector quantity is a quantity that has both magnitude and direction." },
    {
      type: "bullet_list",
      title: "Examples",
      items: [
        "Scalar quantities: length, area, volume, speed, mass, density, temperature, pressure, energy, entropy, work, power.",
        "Vector quantities: displacement, direction, velocity, acceleration, momentum, force, electric field, magnetic field.",
      ],
    },
    {
      type: "definition",
      title: "Resolution of a Vector",
      text: "Resolution is the process of splitting a vector into its rectangular (perpendicular) components.",
    },
    {
      type: "formula",
      title: "Rectangular components of a vector",
      latex: "A_x = A\\cos\\theta, \\quad A_y = A\\sin\\theta",
      explanation: "For a vector $A$ making an angle $\\theta$ with the x-axis.",
    },
    {
      type: "formula",
      title: "Magnitude from components",
      latex: "A = \\sqrt{A_x^2 + A_y^2}",
      explanation: "This gives the magnitude of the vector in two dimensions.",
    },
    {
      type: "formula",
      title: "Direction from components",
      latex: "\\theta = \\tan^{-1}\\left(\\frac{A_y}{A_x}\\right)",
      explanation: "This gives the direction of the vector.",
    },
    {
      type: "formula",
      title: "Vector in space",
      latex: "\\vec{A} = A_x\\hat{i} + A_y\\hat{j} + A_z\\hat{k}",
      explanation: "This is the component form of a vector in three-dimensional space.",
    },
    {
      type: "formula",
      title: "Unit vector of $\\vec{A}$",
      latex: "\\hat{a} = \\frac{\\vec{A}}{A} = \\frac{A_x\\hat{i} + A_y\\hat{j} + A_z\\hat{k}}{\\sqrt{A_x^2 + A_y^2 + A_z^2}}",
      explanation: "Unit vector in the direction of $\\vec{A}$.",
    },
    {
      type: "formula",
      title: "Magnitude of a three-dimensional vector",
      latex: "A = \\sqrt{A_x^2 + A_y^2 + A_z^2}",
      explanation: null,
    },
    {
      type: "formula",
      title: "Direction cosines",
      latex: "\\cos\\alpha = \\frac{A_x}{A}, \\quad \\cos\\beta = \\frac{A_y}{A}, \\quad \\cos\\gamma = \\frac{A_z}{A}",
      explanation: "These are the cosines of the angles made by the vector with the coordinate axes.",
    },
    {
      type: "definition",
      title: "Position Vector",
      text: "A position vector specifies the position of any point with respect to the origin.",
    },
    {
      type: "formula",
      title: "Position vector",
      latex: "\\vec{r} = x\\hat{i} + y\\hat{j} + z\\hat{k}, \\quad r = \\sqrt{x^2 + y^2 + z^2}",
      explanation: null,
    },
    {
      type: "formula",
      title: "Resultant of two vectors by cosine law",
      latex: "R = \\left|\\vec{A} + \\vec{B}\\right| = \\sqrt{A^2 + B^2 + 2AB\\cos\\theta}",
      explanation: "Used to find the magnitude of the resultant of two vectors $A$ and $B$.",
    },
    {
      type: "formula",
      title: "Magnitude of difference of two vectors",
      latex: "R = \\left|\\vec{P} - \\vec{Q}\\right| = \\sqrt{P^2 + Q^2 - 2PQ\\cos\\theta}",
      explanation: null,
    },
    {
      type: "bullet_list",
      title: "Important results from cosine law",
      items: [
        "If $\\theta = 0^\\circ$, then $R = A + B$.",
        "If $\\theta = 90^\\circ$, then $R = \\sqrt{A^2 + B^2}$.",
        "If $\\theta = 180^\\circ$, then $R = A - B$.",
        "If $A = B = R$, then $\\theta = 120^\\circ$.",
      ],
    },
    {
      type: "bullet_list",
      title: "Special cases for two equal vectors of magnitude $F$",
      items: [
        "If $\\theta = 0^\\circ$, then $R = 2F$.",
        "If $\\theta = 180^\\circ$, then $R = 0$.",
        "If $\\theta = 60^\\circ$, then $R = \\sqrt{3}F$.",
        "If $\\theta = 90^\\circ$, then $R = \\sqrt{2}F$.",
      ],
    },
    { type: "heading", text: "Dot product" },
    {
      type: "formula",
      title: "Dot product",
      latex: "\\vec{A} \\cdot \\vec{B} = AB\\cos\\theta",
      explanation: "The dot product of two vectors is a scalar quantity.",
    },
    {
      type: "bullet_list",
      title: "Examples of dot product",
      items: [
        "Work: $W = \\vec{F} \\cdot \\vec{d} = Fd\\cos\\theta$",
        "Power: $P = \\vec{F} \\cdot \\vec{v} = Fv\\cos\\theta$",
        "Electric flux: $\\phi_e = \\vec{E} \\cdot \\vec{A} = EA\\cos\\theta$",
        "Magnetic flux: $\\phi_m = \\vec{B} \\cdot \\vec{A} = BA\\cos\\theta$",
      ],
    },
    {
      type: "formula",
      title: "Projection of $\\vec{A}$ on the direction of $\\vec{B}$",
      latex: "A_B = \\frac{\\vec{A} \\cdot \\vec{B}}{B}",
      explanation: null,
    },
    {
      type: "formula",
      title: "Projection of $\\vec{B}$ on the direction of $\\vec{A}$",
      latex: "B_A = \\frac{\\vec{A} \\cdot \\vec{B}}{A}",
      explanation: null,
    },
    {
      type: "bullet_list",
      title: "Properties of dot product",
      items: [
        "The product quantity $\\vec{A} \\cdot \\vec{B}$ is always scalar.",
        "It is positive if the angle between vectors is acute $(\\theta < 90^\\circ)$ and negative if the angle is obtuse $(90^\\circ < \\theta < 180^\\circ)$.",
        "Scalar product is commutative: $\\vec{A} \\cdot \\vec{B} = \\vec{B} \\cdot \\vec{A}$.",
        "It obeys distributive law: $\\vec{A} \\cdot (\\vec{B} + \\vec{C}) = \\vec{A} \\cdot \\vec{B} + \\vec{A} \\cdot \\vec{C}$.",
        "The angle between two vectors is $\\theta = \\cos^{-1}\\left(\\frac{\\vec{A} \\cdot \\vec{B}}{AB}\\right)$.",
        "The scalar product is maximum when $\\theta = 0^\\circ$, so $(\\vec{A} \\cdot \\vec{B})_{\\max} = AB$.",
        "The scalar product is minimum when $\\theta = 180^\\circ$, so $(\\vec{A} \\cdot \\vec{B})_{\\min} = -AB$.",
        "If two vectors are perpendicular, then $\\vec{A} \\cdot \\vec{B} = 0$, because $\\cos 90^\\circ = 0$.",
        "The scalar product of a vector with itself is called self-dot product: $\\vec{A} \\cdot \\vec{A} = A^2$.",
        "Magnitude or norm of vector $\\vec{A}$ is $|\\vec{A}| = A = \\sqrt{\\vec{A} \\cdot \\vec{A}}$.",
        "For unit vectors, $\\hat{i} \\cdot \\hat{i} = 1$, $\\hat{j} \\cdot \\hat{j} = 1$, $\\hat{k} \\cdot \\hat{k} = 1$.",
        "For orthogonal unit vectors, $\\hat{i} \\cdot \\hat{j} = \\hat{j} \\cdot \\hat{k} = \\hat{k} \\cdot \\hat{i} = 0$.",
      ],
    },
    {
      type: "formula",
      title: "Dot product in component form",
      latex: "\\vec{A} \\cdot \\vec{B} = (A_x\\hat{i} + A_y\\hat{j} + A_z\\hat{k}) \\cdot (B_x\\hat{i} + B_y\\hat{j} + B_z\\hat{k}) = A_xB_x + A_yB_y + A_zB_z",
      explanation: "All cross terms become zero due to orthogonality of unit vectors.",
    },
    {
      type: "formula",
      title: "Magnitude in component form",
      latex: "|\\vec{A}| = A = \\sqrt{A_x^2 + A_y^2 + A_z^2}",
      explanation: null,
    },
    { type: "tip", text: "Two vectors are orthogonal if their dot product is zero." },
    { type: "heading", text: "Law of sine" },
    {
      type: "formula",
      title: "Law of sine",
      latex: "\\frac{a}{\\sin\\alpha} = \\frac{b}{\\sin\\beta} = \\frac{c}{\\sin\\gamma}",
      explanation: null,
    },
    { type: "heading", text: "Vector product / cross product" },
    {
      type: "definition",
      title: "Cross Product",
      text: "The vector product of two vectors is another vector whose direction is perpendicular to the plane containing the two vectors.",
    },
    {
      type: "bullet_list",
      title: "Examples of vector product",
      items: [
        "Torque: $\\vec{\\tau} = \\vec{r} \\times \\vec{F}$, where $\\vec{F}$ is force and $\\vec{r}$ is the position vector.",
        "Angular momentum: $\\vec{L} = \\vec{r} \\times \\vec{p}$, where $\\vec{p}$ is linear momentum.",
        "Linear velocity: $\\vec{v} = \\vec{\\omega} \\times \\vec{r}$, where $\\vec{\\omega}$ is angular velocity.",
      ],
    },
    {
      type: "formula",
      title: "Magnitude of cross product",
      latex: "|\\vec{A} \\times \\vec{B}| = AB\\sin\\theta",
      explanation: "Its magnitude equals the area of the parallelogram formed by the two vectors.",
    },
    {
      type: "formula",
      title: "Area formulas from cross product",
      latex: "|\\vec{A} \\times \\vec{B}| = \\text{Area of parallelogram}, \\quad \\frac{1}{2}|\\vec{A} \\times \\vec{B}| = \\text{Area of triangle}",
      explanation: null,
    },
    {
      type: "bullet_list",
      title: "Properties of cross product",
      items: [
        "The vector product of two vectors is always perpendicular to the plane containing the vectors.",
        "The vector product is not commutative: $\\vec{A} \\times \\vec{B} = -\\,\\vec{B} \\times \\vec{A}$.",
        "However, the magnitudes are equal: $|\\vec{A} \\times \\vec{B}| = |\\vec{B} \\times \\vec{A}| = AB\\sin\\theta$.",
        "The vector product is maximum when $\\sin\\theta = 1$, i.e. when $\\theta = 90^\\circ$. Thus, $(\\vec{A} \\times \\vec{B})_{\\max} = AB\\hat{n}$.",
        "The vector product is minimum when $|\\sin\\theta| = 0$, i.e. when $\\theta = 0^\\circ$ or $180^\\circ$. Thus, $(\\vec{A} \\times \\vec{B})_{\\min} = 0$.",
        "The self-cross product of a vector with itself is zero: $\\vec{A} \\times \\vec{A} = AA\\sin 0^\\circ\\,\\hat{n} = \\vec{0}$.",
        "Therefore, self-vector products of unit vectors are zero: $\\hat{i} \\times \\hat{i} = \\hat{j} \\times \\hat{j} = \\hat{k} \\times \\hat{k} = \\vec{0}$.",
        "For orthogonal unit vectors in a right-handed system: $\\hat{i} \\times \\hat{j} = \\hat{k}$, $\\hat{j} \\times \\hat{k} = \\hat{i}$, $\\hat{k} \\times \\hat{i} = \\hat{j}$.",
        "Reversing order changes sign: $\\hat{j} \\times \\hat{i} = -\\hat{k}$, $\\hat{k} \\times \\hat{j} = -\\hat{i}$, $\\hat{i} \\times \\hat{k} = -\\hat{j}$.",
      ],
    },
    {
      type: "example",
      title: "Cross product example",
      problem: "Two vectors are given as $\\vec{r} = 2\\hat{i} + 3\\hat{j} + \\hat{k}$ and $\\vec{F} = 3\\hat{i} - 2\\hat{j} + 4\\hat{k}$. Find $\\vec{\\tau} = \\vec{r} \\times \\vec{F}$.",
      solution: "Using determinant expansion, $\\vec{\\tau} = \\begin{vmatrix} \\hat{i} & \\hat{j} & \\hat{k} \\\\ 2 & 3 & 1 \\\\ 3 & -2 & 4 \\end{vmatrix} = (12 - (-2))\\hat{i} + (3 - 8)\\hat{j} + (-4 - 9)\\hat{k} = 14\\hat{i} - 5\\hat{j} - 13\\hat{k}$.",
    },
  ],
  sourceIssues: [
    "Page 1 contains embedded tables for base quantities, SI units, prefixes, common unit expressions, trigonometric values, and mensuration formulas. Much of this small tabular text is not fully readable from the parsed text, so it was not extracted completely.",
    "Page 2 includes a visual table of types of vectors, but some entries are image-based and partially unreadable. Only clearly readable vector concepts were extracted.",
    "The page 2 law of sine appears mainly as a boxed formula without extended explanatory text.",
    "Page 3 contains a worked example image for cross product. The first vector is partially unclear in the OCR/image, especially the coefficient of $\\hat{k}$.",
    "Page 3 also includes an orthogonality check example with vectors $\\vec{A}, \\vec{B}, \\vec{C}, \\vec{D}$, but the exact component text is not fully legible, so it was omitted.",
    "Some OCR inconsistencies were corrected cautiously, including capitalization, spelling, and mathematical formatting.",
  ],
};
