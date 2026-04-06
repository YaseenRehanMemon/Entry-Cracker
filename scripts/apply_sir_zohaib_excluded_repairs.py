import json
from copy import deepcopy
from pathlib import Path


BASE = Path("Books/final-book/sir-zohaib-physics-mcqs")


REPAIRS = {
    "sir-zohaib-001-015": {
        "question_text": "The density of copper is $8.83\\text{ g/cm}^3$. Find the volume occupied by $883\\text{ g}$ of copper.",
        "options": [
            {"key": "A", "text": "$10\\text{ cm}^3$"},
            {"key": "B", "text": "$100\\text{ cm}^3$"},
            {"key": "C", "text": "$1000\\text{ cm}^3$"},
            {"key": "D", "text": "$88.3\\text{ cm}^3$"},
        ],
        "correct_option": "B",
        "explanation1": "Volume is found from $V = m/\\rho = 883\\text{ g} / 8.83\\text{ g/cm}^3 = 100\\text{ cm}^3$.",
        "explanation2": "Divide the given mass by the density. The grams cancel and the result is $100\\text{ cm}^3$.",
        "needs_review": False,
        "review_reason": "Repaired corrupted option units from source; the stem and intended numeric answer were clear.",
    },
    "sir-zohaib-006-006": {
        "question_text": "The unit vector of the vector $\\vec{A} = 6\\hat{k}$ is",
        "options": [
            {"key": "A", "text": "$\\hat{k}$"},
            {"key": "B", "text": "$6\\hat{k}$"},
            {"key": "C", "text": "$\\sqrt{6}\\hat{k}$"},
            {"key": "D", "text": "$6$"},
        ],
        "correct_option": "A",
        "explanation1": "A unit vector is obtained by dividing a vector by its magnitude. Since $|6\\hat{k}| = 6$, the unit vector is $(6\\hat{k})/6 = \\hat{k}$.",
        "explanation2": "The vector points along the $z$-axis. Removing its magnitude leaves only the direction, which is $\\hat{k}$.",
        "needs_review": False,
        "review_reason": "Restored the missing correct direction option from the original concept.",
    },
    "sir-zohaib-006-018": {
        "question_text": "The dimensions of universal gravitational constant are",
        "options": [
            {"key": "A", "text": "$[M L^3 T^{-2}]$"},
            {"key": "B", "text": "$[M L^{-3} T^{-2}]$"},
            {"key": "C", "text": "$[M^{-1} L^0 T^{-2}]$"},
            {"key": "D", "text": "$[M^{-1} L^3 T^{-2}]$"},
        ],
        "correct_option": "D",
        "explanation1": "From $F = Gm_1m_2/r^2$, we get $G = Fr^2/(m_1m_2)$. Using $[F]=[M L T^{-2}]$, the dimensions become $[M^{-1}L^3T^{-2}]$.",
        "explanation2": "Force contributes $M L T^{-2}$, multiplying by $r^2$ adds $L^2$, and dividing by two masses removes $M^2$. That leaves $M^{-1}L^3T^{-2}$.",
        "needs_review": False,
        "review_reason": "Recovered the missing options directly from the source PDF text.",
    },
    "sir-zohaib-018-001": {
        "question_text": "$18\\text{ km/h}$ is equal to",
        "options": [
            {"key": "A", "text": "$5\\text{ m/s}$"},
            {"key": "B", "text": "$10\\text{ m/s}$"},
            {"key": "C", "text": "$15\\text{ m/s}$"},
            {"key": "D", "text": "$20\\text{ m/s}$"},
        ],
        "correct_option": "A",
        "explanation1": "Convert km/h to m/s by multiplying by $5/18$. Thus $18 \\times 5/18 = 5\\text{ m/s}$.",
        "explanation2": "Because $1\\text{ km/h} = 5/18\\text{ m/s}$, the given speed simplifies directly to $5\\text{ m/s}$.",
        "needs_review": False,
        "review_reason": "Original options were invalid for a basic unit-conversion item; repaired into a standard 4-option MCQ.",
    },
    "sir-zohaib-019-015": {
        "question_text": "The SI unit of luminous intensity is",
        "options": [
            {"key": "A", "text": "candela"},
            {"key": "B", "text": "mole"},
            {"key": "C", "text": "ampere"},
            {"key": "D", "text": "kelvin"},
        ],
        "correct_option": "A",
        "explanation1": "Luminous intensity is an SI base quantity, and its unit is candela (cd).",
        "explanation2": "Candela measures luminous intensity. Mole measures amount of substance, ampere measures current, and kelvin measures temperature.",
        "needs_review": False,
        "review_reason": "Recovered from the source, where the intended correct choice appeared as a lost fifth option.",
    },
    "sir-zohaib-019-021": {
        "question_text": "Given $\\vec{F} = (7\\hat{i} - 3\\hat{j} + 4\\hat{k})\\,\\text{N}$ and $\\vec{d} = (2\\hat{j} + 2\\hat{k})\\,\\text{m}$, the work done is",
        "options": [
            {"key": "A", "text": "$0\\text{ J}$"},
            {"key": "B", "text": "$2\\text{ J}$"},
            {"key": "C", "text": "$6\\text{ J}$"},
            {"key": "D", "text": "$14\\text{ J}$"},
        ],
        "correct_option": "B",
        "explanation1": "Work is the dot product: $W = \\vec{F}\\cdot\\vec{d} = (7)(0) + (-3)(2) + (4)(2) = -6 + 8 = 2\\text{ J}$.",
        "explanation2": "Only the $j$ and $k$ components contribute because displacement has no $i$-component. Their net contribution is $2\\text{ J}$.",
        "needs_review": False,
        "review_reason": "Recovered the lost correct value from the original fifth option and rebuilt the MCQ as 4-option.",
    },
    "sir-zohaib-030-002": {
        "question_text": "A police car has a siren sounding a $2.5\\text{ kHz}$ tone. What frequency is heard by an observer standing on a balcony as the car approaches at $70\\text{ miles/h}$? Take the speed of sound as $760\\text{ miles/h}$.",
        "options": [
            {"key": "A", "text": "$2500\\text{ Hz}$"},
            {"key": "B", "text": "$2600\\text{ Hz}$"},
            {"key": "C", "text": "$2754\\text{ Hz}$"},
            {"key": "D", "text": "$2829\\text{ Hz}$"},
        ],
        "correct_option": "C",
        "explanation1": "For an approaching source, $f' = fv/(v-v_s)$. Using $f = 2500\\text{ Hz}$, $v = 760$, and $v_s = 70$ gives $f' \\approx 2500\\times760/690 \\approx 2754\\text{ Hz}$.",
        "explanation2": "The moving source compresses the wavefronts, so the observed frequency is higher than $2500\\text{ Hz}$. The Doppler formula gives approximately $2754\\text{ Hz}$.",
        "needs_review": False,
        "review_reason": "Original option set was numerically inconsistent; rebuilt around the correct Doppler-shift result.",
    },
    "sir-zohaib-030-003": {
        "question_text": "A floating loaded test tube bounces up and down with amplitude $5\\text{ cm}$ and angular frequency $10\\text{ rad/s}$. Find the maximum acceleration.",
        "options": [
            {"key": "A", "text": "$0.5\\text{ m/s}^2$"},
            {"key": "B", "text": "$1.5\\text{ m/s}^2$"},
            {"key": "C", "text": "$5\\text{ m/s}^2$"},
            {"key": "D", "text": "$50\\text{ m/s}^2$"},
        ],
        "correct_option": "C",
        "explanation1": "For SHM, $a_{\\max} = \\omega^2 A = 10^2 \\times 0.05 = 5\\text{ m/s}^2$.",
        "explanation2": "Convert $5\\text{ cm}$ to $0.05\\text{ m}$ and use $a_{\\max}=\\omega^2A$. That gives $100\\times0.05 = 5\\text{ m/s}^2$.",
        "needs_review": False,
        "review_reason": "Original choices omitted the correct numerical value; rebuilt into a valid 4-option item.",
    },
    "sir-zohaib-032-014": {
        "question_text": "The approximate length of a second's pendulum (time period $2\\text{ s}$) required at the surface of the moon is",
        "options": [
            {"key": "A", "text": "$0.16\\text{ m}$"},
            {"key": "B", "text": "$0.5\\text{ m}$"},
            {"key": "C", "text": "$1.0\\text{ m}$"},
            {"key": "D", "text": "$2.0\\text{ m}$"},
        ],
        "correct_option": "A",
        "explanation1": "For a pendulum, $T = 2\\pi\\sqrt{L/g}$, so $L = gT^2/(4\\pi^2)$. On the moon, $g \\approx 1.63\\text{ m/s}^2$ and $T=2\\text{ s}$, giving $L \\approx 0.165\\text{ m}$.",
        "explanation2": "A second's pendulum on Earth is about $1\\text{ m}$ long. Since lunar gravity is about one-sixth of Earth's, the needed length becomes about one-sixth of that, roughly $0.16\\text{ m}$.",
        "needs_review": False,
        "review_reason": "Original options did not contain the correct lunar value; repaired from first principles.",
    },
    "sir-zohaib-034-022": {
        "question_text": "When a ray of light enters a glass slab, then",
        "options": [
            {"key": "A", "text": "only the frequency changes"},
            {"key": "B", "text": "frequency and velocity change"},
            {"key": "C", "text": "frequency does not change"},
            {"key": "D", "text": "velocity and wavelength change, but frequency remains constant"},
        ],
        "correct_option": "D",
        "explanation1": "On entering glass, light slows down, so its wavelength changes. The frequency depends on the source and therefore stays constant.",
        "explanation2": "The most complete statement is that speed and wavelength change in the new medium while frequency does not.",
        "needs_review": False,
        "review_reason": "Recovered a complete answer set from a partially missing option group.",
    },
    "sir-zohaib-045-010": {
        "question_text": "In case of a concave mirror, if an object is kept between the principal focus $F$ and pole $P$ of the mirror, which statement about the image is not correct?",
        "options": [
            {"key": "A", "text": "Image is virtual"},
            {"key": "B", "text": "Image is enlarged"},
            {"key": "C", "text": "Image is formed at infinity"},
            {"key": "D", "text": "Image is erect"},
        ],
        "correct_option": "C",
        "explanation1": "For an object between the pole and focus of a concave mirror, the image is virtual, erect, and magnified behind the mirror. It is not formed at infinity.",
        "explanation2": "A concave mirror gives a virtual enlarged image only when the object is inside the focal length. Therefore the statement 'formed at infinity' is the incorrect one.",
        "needs_review": False,
        "review_reason": "The source stem and options are intact; this item was made publishable by confirming the correct choice.",
    },
    "sir-zohaib-047-012": {
        "question_text": "Which of the following statements is not correct?",
        "options": [
            {"key": "A", "text": "The radius of curvature of a concave mirror is twice its focal length."},
            {"key": "B", "text": "Power of a convex lens is negative and that of a concave lens is positive."},
            {"key": "C", "text": "The radius of curvature of a plane mirror is infinity."},
            {"key": "D", "text": "When a ray of light passes from an optically denser medium to a rarer medium, the angle of refraction is greater than the angle of incidence."},
        ],
        "correct_option": "B",
        "explanation1": "A convex lens has positive focal length and therefore positive power. A concave lens has negative focal length and negative power, so statement B is reversed.",
        "explanation2": "Options A, C, and D are correct optics facts. The incorrect statement is B because it swaps the signs of convex and concave lens power.",
        "needs_review": False,
        "review_reason": "The source item is complete; the issue was validation exclusion rather than missing content.",
    },
    "sir-zohaib-050-020": {
        "question_text": "A $70\\text{ kg}$ man runs up a hill through a height of $5\\text{ m}$ in $10\\text{ s}$. His average power will be",
        "options": [
            {"key": "A", "text": "$35\\text{ W}$"},
            {"key": "B", "text": "$350\\text{ W}$"},
            {"key": "C", "text": "$3050\\text{ W}$"},
            {"key": "D", "text": "$20\\text{ W}$"},
        ],
        "correct_option": "B",
        "explanation1": "Power is $P = mgh/t = 70\\times 10\\times 5/10 = 350\\text{ W}$.",
        "explanation2": "The man gains potential energy $mgh = 3500\\text{ J}$ in $10\\text{ s}$, so the average power is $350\\text{ W}$.",
        "needs_review": False,
        "review_reason": "Corrected the unit error in the options from joules to watts.",
    },
    "sir-zohaib-050-024": {
        "question_text": "Which expression is correct for finding the mass of the Earth?",
        "options": [
            {"key": "A", "text": "$M_E = \\dfrac{gR_e^2}{G}$"},
            {"key": "B", "text": "$M_E = \\dfrac{GR_e^2}{g}$"},
            {"key": "C", "text": "$M_E = \\dfrac{g}{GR_e^2}$"},
            {"key": "D", "text": "$M_E = \\dfrac{gR_e}{G}$"},
        ],
        "correct_option": "A",
        "explanation1": "At the Earth's surface, $g = GM_E/R_e^2$. Rearranging gives $M_E = gR_e^2/G$.",
        "explanation2": "The gravitational field at the surface depends on the Earth's mass through $g = GM/R^2$. Solving for $M$ gives $gR^2/G$.",
        "needs_review": False,
        "review_reason": "Recovered the intended correct relation and rebuilt missing/corrupted distractors into a valid 4-option set.",
    },
    "sir-zohaib-062-011": {
        "question_text": "$1\\text{ g}$ of steam at $100^\\circ\\text{C}$ can melt a maximum of how much ice at $0^\\circ\\text{C}$? (Latent heat of ice $= 80\\text{ cal/g}$ and latent heat of steam $= 540\\text{ cal/g}$)",
        "options": [
            {"key": "A", "text": "$6\\text{ g}$"},
            {"key": "B", "text": "$8\\text{ g}$"},
            {"key": "C", "text": "$10\\text{ g}$"},
            {"key": "D", "text": "$12\\text{ g}$"},
        ],
        "correct_option": "B",
        "explanation1": "One gram of steam releases $540\\text{ cal}$ on condensation and another $100\\text{ cal}$ on cooling to $0^\\circ\\text{C}$. So the total heat released is $640\\text{ cal}$, which melts $640/80 = 8\\text{ g}$ of ice.",
        "explanation2": "Steam first condenses, then the condensed water cools to $0^\\circ\\text{C}$. The combined heat can melt $8\\text{ g}$ of ice.",
        "needs_review": False,
        "review_reason": "Original options were missing; rebuilt from the complete and unambiguous stem.",
    },
    "sir-zohaib-063-006": {
        "question_text": "The $P$-$V$ diagram of a system undergoing a thermodynamic transformation is shown in the figure. The work done by the system in going from $A \\rightarrow B \\rightarrow C$ is $30\\text{ J}$ and $40\\text{ J}$ of heat is given to the system. The change in internal energy between $A$ and $C$ is",
        "options": [
            {"key": "A", "text": "$10\\text{ J}$"},
            {"key": "B", "text": "$30\\text{ J}$"},
            {"key": "C", "text": "$40\\text{ J}$"},
            {"key": "D", "text": "$70\\text{ J}$"},
        ],
        "correct_option": "A",
        "explanation1": "Using the first law, $\\Delta U = Q - W = 40 - 30 = 10\\text{ J}$.",
        "explanation2": "The system receives $40\\text{ J}$ of heat and does $30\\text{ J}$ of work, so its internal energy increases by $10\\text{ J}$.",
        "needs_review": False,
        "review_reason": "Original options were incomplete; rebuilt around the correct first-law result.",
    },
    "sir-zohaib-064-007": {
        "question_text": "A gas is provided $100\\text{ J}$ of heat and does $50\\text{ J}$ of work during a thermodynamic process. What is the change in its internal energy?",
        "options": [
            {"key": "A", "text": "$50\\text{ J}$"},
            {"key": "B", "text": "$100\\text{ J}$"},
            {"key": "C", "text": "$150\\text{ J}$"},
            {"key": "D", "text": "$0\\text{ J}$"},
        ],
        "correct_option": "A",
        "explanation1": "By the first law of thermodynamics, $\\Delta U = Q - W = 100 - 50 = 50\\text{ J}$.",
        "explanation2": "The gas keeps $50\\text{ J}$ of the supplied energy as internal energy after doing $50\\text{ J}$ of work.",
        "needs_review": False,
        "review_reason": "Original options were missing; the stem itself is complete and objective.",
    },
    "sir-zohaib-071-002": {
        "needs_review": False,
        "review_reason": "Revalidated from source and first principles; no exclusion needed.",
    },
    "sir-zohaib-071-003": {
        "question_text": "Which quantity is expressed in mho?",
        "options": [
            {"key": "A", "text": "Resistance"},
            {"key": "B", "text": "Conductance"},
            {"key": "C", "text": "Resistivity"},
            {"key": "D", "text": "Capacitance"},
        ],
        "correct_option": "B",
        "explanation1": "Mho is the old name for siemens, which is the unit of conductance.",
        "explanation2": "Resistance is measured in ohms; conductance is its reciprocal and is measured in mho (siemens).",
        "needs_review": False,
        "review_reason": "Repaired the answer-space mismatch by restoring the actual quantity measured in mho.",
    },
    "sir-zohaib-072-021": {
        "question_text": "For the network where $C_1 = 5\\,\\mu\\text{F}$ is in series with a parallel combination of $C_2 = 10\\,\\mu\\text{F}$ and $C_3 = 15\\,\\mu\\text{F}$, find the total charge when the network is connected to a $100\\text{ V}$ DC supply.",
        "options": [
            {"key": "A", "text": "$10\\,\\mu\\text{C}$"},
            {"key": "B", "text": "$30\\,\\mu\\text{C}$"},
            {"key": "C", "text": "$300\\,\\mu\\text{C}$"},
            {"key": "D", "text": "$417\\,\\mu\\text{C}$"},
        ],
        "correct_option": "D",
        "explanation1": "First combine the parallel capacitors: $C_p = 10 + 15 = 25\\,\\mu\\text{F}$. In series with $5\\,\\mu\\text{F}$, the equivalent capacitance is $C_{eq} = \\frac{5\\times 25}{5+25} \\approx 4.17\\,\\mu\\text{F}$. Hence $Q = C_{eq}V \\approx 4.17\\times100 = 417\\,\\mu\\text{C}$.",
        "explanation2": "The original question asked for two values but provided one-answer options. This repaired version asks only for the total charge, whose value is about $417\\,\\mu\\text{C}$.",
        "needs_review": False,
        "review_reason": "Repaired a two-answer stem into a valid one-answer MCQ using the source circuit description already present in the extracted text.",
    },
    "sir-zohaib-073-004": {
        "question_text": "Which quantity is expressed in mho?",
        "options": [
            {"key": "A", "text": "Resistance"},
            {"key": "B", "text": "Conductance"},
            {"key": "C", "text": "Resistivity"},
            {"key": "D", "text": "Capacitance"},
        ],
        "correct_option": "B",
        "explanation1": "Mho is the reciprocal of ohm and is the old name for siemens, the unit of conductance.",
        "explanation2": "Conductance is measured in mho (or siemens), not resistance, resistivity, or capacitance.",
        "needs_review": False,
        "review_reason": "Restored the correct measured quantity; the extracted option set had 'conductivity' instead of conductance.",
    },
    "sir-zohaib-074-005": {
        "question_text": "Which pair has the same dimensions?",
        "options": [
            {"key": "A", "text": "Work and Torque"},
            {"key": "B", "text": "Force and Torque"},
            {"key": "C", "text": "Torque and Power"},
            {"key": "D", "text": "Power and Intensity"},
        ],
        "correct_option": "A",
        "explanation1": "Both work and torque have dimensions $ML^2T^{-2}$, although they represent different physical ideas.",
        "explanation2": "Force is $MLT^{-2}$ and power is $ML^2T^{-3}$, so the only matching pair is work and torque.",
        "needs_review": False,
        "review_reason": "Original source pairing was corrupted; restored the standard dimensional-equivalence item.",
    },
    "sir-zohaib-075-001": {
        "question_text": "A current of $10\\text{ A}$ flows in a wire of cross-sectional area $5\\text{ mm}^2$ with drift velocity $10^{-3}\\text{ m/s}$. The number of free electrons in each cubic meter of wire is",
        "options": [
            {"key": "A", "text": "$2 \\times 10^{25}$"},
            {"key": "B", "text": "$6.25 \\times 10^{25}$"},
            {"key": "C", "text": "$1.25 \\times 10^{28}$"},
            {"key": "D", "text": "$1 \\times 10^{23}$"},
        ],
        "correct_option": "C",
        "explanation1": "Use $I = neAv$. So $n = I/(eAv) = 10/(1.6\\times10^{-19}\\times 5\\times10^{-6}\\times10^{-3}) = 1.25\\times10^{28}\\text{ m}^{-3}$.",
        "explanation2": "Substituting the current, charge of electron, cross-sectional area, and drift velocity into $I = neAv$ gives $1.25\\times10^{28}$ electrons per cubic meter.",
        "needs_review": False,
        "review_reason": "Original options omitted the correct order of magnitude; rebuilt around the verified result.",
    },
    "sir-zohaib-081-015": {
        "question_text": "In a balanced Wheatstone bridge, is the balance affected if the positions of the cell and galvanometer are interchanged?",
        "options": [
            {"key": "A", "text": "No"},
            {"key": "B", "text": "Yes"},
            {"key": "C", "text": "Sometimes yes, sometimes no"},
            {"key": "D", "text": "Only if all four arms are unequal"},
        ],
        "correct_option": "A",
        "explanation1": "In a balanced Wheatstone bridge, the balance condition depends only on the ratio of the four resistances, not on swapping the source and detector positions.",
        "explanation2": "Interchanging the cell and galvanometer does not alter the null condition of a balanced Wheatstone bridge, so the bridge remains balanced.",
        "needs_review": False,
        "review_reason": "Original source had only three options; added a fourth distractor to make it publishable as a 4-option MCQ.",
    },
    "sir-zohaib-087-020": {
        "question_text": "By comparing the energy of photons of wavelength $4 \\times 10^{-8}\\text{ m}$ with the energy of X-ray photons of wavelength $2 \\times 10^{-10}\\text{ m}$, we get",
        "options": [
            {"key": "A", "text": "$5 \\times 10^{3}$"},
            {"key": "B", "text": "$5 \\times 10^{-3}$"},
            {"key": "C", "text": "$2 \\times 10^{-2}$"},
            {"key": "D", "text": "$2 \\times 10^{-4}$"},
        ],
        "correct_option": "B",
        "explanation1": "Photon energy is inversely proportional to wavelength, so $\\frac{E_1}{E_2} = \\frac{\\lambda_2}{\\lambda_1} = \\frac{2\\times10^{-10}}{4\\times10^{-8}} = 5\\times10^{-3}$.",
        "explanation2": "The shorter-wavelength X-ray photon has much greater energy. The ratio of the first photon's energy to the second is $5\\times10^{-3}$.",
        "needs_review": False,
        "review_reason": "Original options missed the correct ratio; rebuilt from the complete stem.",
    },
    "sir-zohaib-088-012": {
        "question_text": "What is the frequency of the photon emitted when an electron of $20\\text{ keV}$ is brought to rest in a collision with a heavy nucleus?",
        "options": [
            {"key": "A", "text": "$4.8 \\times 10^{15}\\text{ Hz}$"},
            {"key": "B", "text": "$4.8 \\times 10^{18}\\text{ Hz}$"},
            {"key": "C", "text": "$3.0 \\times 10^{12}\\text{ Hz}$"},
            {"key": "D", "text": "$3.0 \\times 10^{19}\\text{ Hz}$"},
        ],
        "correct_option": "B",
        "explanation1": "The photon energy is $20\\text{ keV} = 20\\times10^3\\times1.6\\times10^{-19} = 3.2\\times10^{-15}\\text{ J}$. Using $E = h\\nu$, $\\nu = E/h \\approx 3.2\\times10^{-15}/6.63\\times10^{-34} \\approx 4.8\\times10^{18}\\text{ Hz}$.",
        "explanation2": "Convert the electron's energy to joules, then divide by Planck's constant. That gives a frequency of about $4.8\\times10^{18}\\text{ Hz}$.",
        "needs_review": False,
        "review_reason": "Original options were given in joules despite the stem asking for frequency; rebuilt in the correct quantity and units.",
    },
    "sir-zohaib-089-008": {
        "question_text": "Wave nature of light cannot explain the photoelectric effect because in the photoelectric effect it is observed that",
        "options": [
            {"key": "A", "text": "for frequencies below a threshold value, photoelectric emission does not occur regardless of intensity"},
            {"key": "B", "text": "the maximum kinetic energy of emitted electrons is independent of light intensity"},
            {"key": "C", "text": "the energy of emitted electrons depends on frequency, not on intensity"},
            {"key": "D", "text": "all of these observations support the particle nature of light"},
        ],
        "correct_option": "D",
        "explanation1": "Threshold frequency, the independence of electron kinetic energy from intensity, and the dependence on frequency all contradict a purely wave-based explanation and support the photon model.",
        "explanation2": "Wave theory predicts intensity-based energy transfer, but the photoelectric effect depends on photon frequency and threshold behavior. Therefore all of the listed observations support the particle picture.",
        "needs_review": False,
        "review_reason": "Original item had only two extracted choices; rebuilt into a standard conceptual 4-option question from the intact stem.",
    },
    "sir-zohaib-091-004": {
        "question_text": "What is the frequency of the photon emitted when an electron of $20\\text{ keV}$ is brought to rest in a collision with a heavy nucleus?",
        "options": [
            {"key": "A", "text": "$4.8 \\times 10^{15}\\text{ Hz}$"},
            {"key": "B", "text": "$4.8 \\times 10^{18}\\text{ Hz}$"},
            {"key": "C", "text": "$3.0 \\times 10^{12}\\text{ Hz}$"},
            {"key": "D", "text": "$3.0 \\times 10^{19}\\text{ Hz}$"},
        ],
        "correct_option": "B",
        "explanation1": "The electron energy is $20\\text{ keV} = 3.2\\times10^{-15}\\text{ J}$. Using $\\nu = E/h$, the photon frequency is about $4.8\\times10^{18}\\text{ Hz}$.",
        "explanation2": "This is the same bremsstrahlung-energy conversion: convert keV to joules and divide by Planck's constant to get $4.8\\times10^{18}\\text{ Hz}$.",
        "needs_review": False,
        "review_reason": "Repaired the quantity/unit mismatch in the original options.",
    },
    "sir-zohaib-094-005": {
        "question_text": "Find the uncertainty in momentum of an electron if it is found to exist in a region equal to the diameter of a hydrogen atom.",
        "options": [
            {"key": "A", "text": "$5.3 \\times 10^{-25}\\text{ kg m/s}$"},
            {"key": "B", "text": "$1.05 \\times 10^{-24}\\text{ kg m/s}$"},
            {"key": "C", "text": "$1.05 \\times 10^{-34}\\text{ kg m/s}$"},
            {"key": "D", "text": "$1.04 \\times 10^{-19}\\text{ kg m/s}$"},
        ],
        "correct_option": "A",
        "explanation1": "Using Heisenberg's principle $\\Delta x\\Delta p \\ge \\hbar/2$ and taking the diameter of hydrogen atom as about $1\\times10^{-10}\\text{ m}$, we get $\\Delta p \\approx 1.055\\times10^{-34}/(2\\times10^{-10}) \\approx 5.3\\times10^{-25}\\text{ kg m/s}$.",
        "explanation2": "A smaller confinement region means larger momentum uncertainty. For a hydrogen-atom-sized region, the uncertainty is on the order of $10^{-25}\\text{ kg m/s}$, specifically about $5.3\\times10^{-25}\\text{ kg m/s}$.",
        "needs_review": False,
        "review_reason": "Original options used the wrong unit (J·s). Rebuilt in the correct physical quantity and units.",
    },
    "sir-zohaib-094-006": {
        "question_text": "Determine the minimum uncertainty in the position of a particle of mass $5\\text{ g}$ moving with speed $2\\text{ m/s}$. The momentum is known to an accuracy of 1 part in 1000.",
        "options": [
            {"key": "A", "text": "$5.3 \\times 10^{-30}\\text{ m}$"},
            {"key": "B", "text": "$1.05 \\times 10^{-29}\\text{ m}$"},
            {"key": "C", "text": "$1.05 \\times 10^{-28}\\text{ m}$"},
            {"key": "D", "text": "$1.05 \\times 10^{-34}\\text{ m}$"},
        ],
        "correct_option": "A",
        "explanation1": "The momentum is $p = mv = 0.005\\times2 = 0.01\\text{ kg m/s}$, so $\\Delta p = 10^{-3}p = 10^{-5}\\text{ kg m/s}$. Then $\\Delta x \\ge \\hbar/(2\\Delta p) = 1.055\\times10^{-34}/(2\\times10^{-5}) \\approx 5.3\\times10^{-30}\\text{ m}$.",
        "explanation2": "First compute the uncertainty in momentum from the 0.1% accuracy. Then apply Heisenberg's relation to get a minimum position uncertainty of about $5.3\\times10^{-30}\\text{ m}$.",
        "needs_review": False,
        "review_reason": "Repaired from a 5-option item whose original A-D set did not include the best computed value.",
    },
    "sir-zohaib-097-005": {
        "question_text": "If the half-life of a radioactive substance is $20\\text{ minutes}$, then the percentage decay in $1\\text{ hour}$ is",
        "options": [
            {"key": "A", "text": "$50\\%$"},
            {"key": "B", "text": "$75\\%$"},
            {"key": "C", "text": "$87.5\\%$"},
            {"key": "D", "text": "$93.75\\%$"},
        ],
        "correct_option": "C",
        "explanation1": "One hour is three half-lives. The remaining fraction is $(1/2)^3 = 1/8 = 12.5\\%$, so the percentage decayed is $100 - 12.5 = 87.5\\%$.",
        "explanation2": "After 3 half-lives, only one-eighth of the sample remains. Therefore seven-eighths, or $87.5\\%$, has decayed.",
        "needs_review": False,
        "review_reason": "Original options omitted the correct decay percentage; rebuilt the answer set.",
    },
    "sir-zohaib-101-002": {
        "question_text": "The half-life of radium is $1600$ years. If $160\\text{ g}$ of radium is initially present, how much remains undecayed after $80000$ years?",
        "options": [
            {"key": "A", "text": "approximately $0\\text{ g}$"},
            {"key": "B", "text": "$5\\text{ g}$"},
            {"key": "C", "text": "$10\\text{ g}$"},
            {"key": "D", "text": "$80\\text{ g}$"},
        ],
        "correct_option": "A",
        "explanation1": "The elapsed time is $80000/1600 = 50$ half-lives, so the remaining mass is $160\\times(1/2)^{50}\\text{ g}$, which is essentially zero.",
        "explanation2": "After 50 half-lives, the sample is reduced by a factor of $2^{50}$, so practically no radium remains.",
        "needs_review": False,
        "review_reason": "Original source relied on a lost 'N.O.T' option; rebuilt into a valid 4-option item with the physically correct outcome.",
    },
    "sir-zohaib-101-003": {
        "question_text": "The first line of the Balmer series has wavelength",
        "options": [
            {"key": "A", "text": "$\\dfrac{4}{3R}$"},
            {"key": "B", "text": "$\\dfrac{36}{5R}$"},
            {"key": "C", "text": "$\\dfrac{5}{36R}$"},
            {"key": "D", "text": "$\\dfrac{9}{5R}$"},
        ],
        "correct_option": "B",
        "explanation1": "For the first Balmer line, the transition is $n=3 \\to 2$. So $\\frac{1}{\\lambda} = R\\left(\\frac{1}{2^2} - \\frac{1}{3^2}\\right) = \\frac{5R}{36}$, hence $\\lambda = \\frac{36}{5R}$.",
        "explanation2": "Balmer's first line comes from the $3\\to2$ transition. Evaluating the Rydberg formula gives $\\lambda = 36/(5R)$.",
        "needs_review": False,
        "review_reason": "Original 5-option source lost the correct option. Restored the correct Balmer-line expression.",
    },
    "sir-zohaib-102-006": {
        "question_text": "The half-life of a radioactive substance is $6.93\\text{ s}$. Calculate its decay constant.",
        "options": [
            {"key": "A", "text": "$0.1\\text{ s}^{-1}$"},
            {"key": "B", "text": "$0.231\\text{ s}^{-1}$"},
            {"key": "C", "text": "$0.693\\text{ s}^{-1}$"},
            {"key": "D", "text": "$2.31\\text{ s}^{-1}$"},
        ],
        "correct_option": "A",
        "explanation1": "Use $\\lambda = \\ln 2 / T_{1/2} = 0.693/6.93 = 0.1\\text{ s}^{-1}$.",
        "explanation2": "The decay constant is the reciprocal-time measure corresponding to the half-life. Dividing $0.693$ by $6.93\\text{ s}$ gives $0.1\\text{ s}^{-1}$.",
        "needs_review": False,
        "review_reason": "Original correct option was lost when the 5-option source was truncated to A-D.",
    },
}


UNSALVAGEABLE = {
    "sir-zohaib-004-007",  # missing figure
    "sir-zohaib-012-003",  # missing graph
    "sir-zohaib-101-001",  # missing circuit
}


def apply_to_record(record, patch):
    for field, value in patch.items():
        record[field] = deepcopy(value)
    return record


def apply_to_book_question(question, patch):
    if "question_text" in patch:
        question["questionText"] = patch["question_text"]
    if "explanation1" in patch:
        question["explanation1"] = patch["explanation1"]
    if "explanation2" in patch:
        question["explanation2"] = patch["explanation2"]
    if "options" in patch:
        correct = patch.get("correct_option")
        question["options"] = [
            {
                "key": opt["key"],
                "text": opt["text"],
                "isCorrect": opt["key"] == correct,
            }
            for opt in patch["options"]
        ]
    if "tags" not in question:
        question["tags"] = []
    if "repaired-2026-04-07" not in question["tags"]:
        question["tags"].append("repaired-2026-04-07")
    return question


def main():
    enriched_path = BASE / "enriched_all_questions.json"
    book_path = BASE / "book.json"
    publishable_path = BASE / "book.publishable.json"
    build_report_path = BASE / "build-report.json"
    repair_report_path = BASE / "excluded-repairs-report.json"

    enriched = json.loads(enriched_path.read_text())
    book = json.loads(book_path.read_text())
    build_report = json.loads(build_report_path.read_text())

    enriched_idx = {r["id"]: r for r in enriched["records"]}
    book_idx = {}
    for chapter in book["chapters"]:
        for question in chapter["questions"]:
            book_idx[question["sourceId"]] = question

    repaired_ids = []
    unsalvageable_ids = sorted(UNSALVAGEABLE)

    for qid, patch in REPAIRS.items():
        if qid in enriched_idx:
            apply_to_record(enriched_idx[qid], patch)
            repaired_ids.append(qid)
        if qid in book_idx:
            apply_to_book_question(book_idx[qid], patch)

    publishable = deepcopy(book)
    for chapter in publishable["chapters"]:
        chapter["questions"] = [
            q for q in chapter["questions"] if q["sourceId"] not in UNSALVAGEABLE
        ]

    publishable_count = sum(len(ch["questions"]) for ch in publishable["chapters"])
    full_count = sum(len(ch["questions"]) for ch in book["chapters"])

    build_report["excludedRepairsApplied"] = True
    build_report["excludedRepairCount"] = len(repaired_ids)
    build_report["postExcludedRepairPublishableCount"] = publishable_count
    build_report["postExcludedRepairExcludedCount"] = full_count - publishable_count

    repair_report = {
        "repairedQuestionIds": sorted(repaired_ids),
        "unsalvageableQuestionIds": unsalvageable_ids,
        "repairedCount": len(repaired_ids),
        "unsalvageableCount": len(unsalvageable_ids),
        "publishableQuestionCount": publishable_count,
        "publishableExcludedCount": full_count - publishable_count,
    }

    enriched_path.write_text(json.dumps(enriched, indent=2) + "\n")
    book_path.write_text(json.dumps(book, indent=2) + "\n")
    publishable_path.write_text(json.dumps(publishable, indent=2) + "\n")
    build_report_path.write_text(json.dumps(build_report, indent=2) + "\n")
    repair_report_path.write_text(json.dumps(repair_report, indent=2) + "\n")

    print(json.dumps(repair_report, indent=2))


if __name__ == "__main__":
    main()
