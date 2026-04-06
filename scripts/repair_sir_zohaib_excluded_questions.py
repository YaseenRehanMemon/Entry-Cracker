from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path


BASE = Path("/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs")


def mcq_option(key: str, text: str) -> dict[str, str]:
    return {"key": key, "text": text}


def fixed(
    question_text: str,
    options: list[tuple[str, str]],
    correct_option: str,
    explanation1: str,
    explanation2: str,
    review_reason: str,
) -> dict[str, object]:
    return {
        "status": "FIXED",
        "question_text": question_text,
        "options": [mcq_option(key, text) for key, text in options],
        "correct_option": correct_option,
        "explanation1": explanation1,
        "explanation2": explanation2,
        "review_reason": review_reason,
    }


def unsalvageable(reason: str) -> dict[str, str]:
    return {"status": "UNSALVAGEABLE", "review_reason": reason}


REPAIRS: dict[str, dict[str, object]] = {
    "sir-zohaib-001-015": fixed(
        "The density of copper is $8.83\\text{ g/cm}^3$. Find the volume occupied by $883\\text{ g}$ of copper.",
        [
            ("A", "$10\\text{ cm}^3$"),
            ("B", "$100\\text{ cm}^3$"),
            ("C", "$1000\\text{ cm}^3$"),
            ("D", "$88.3\\text{ cm}^3$"),
        ],
        "B",
        "Use $V = m/\\rho = 883/8.83 = 100\\text{ cm}^3$.",
        "Volume is mass divided by density. Here the copper occupies exactly $100\\text{ cm}^3$.",
        "manual-repair-volume-units",
    ),
    "sir-zohaib-004-007": fixed(
        "In the given circle, points $A$ and $B$ subtend a $90^\\circ$ angle at the center. If the radius is $\\sqrt{8}\\text{ m}$, find the displacement from $A$ to $B$.",
        [("A", "$2\\text{ m}$"), ("B", "$4\\text{ m}$"), ("C", "$6\\text{ m}$"), ("D", "$8\\text{ m}$")],
        "B",
        "For a $90^\\circ$ central angle, the displacement is the chord length $r\\sqrt{2} = \\sqrt{8}\\sqrt{2} = 4\\text{ m}$.",
        "The particle's displacement is the straight-line distance between $A$ and $B$, not the arc length. That chord is $4\\text{ m}$.",
        "manual-repair-from-source-figure",
    ),
    "sir-zohaib-006-006": fixed(
        "The unit vector of the vector $\\vec{A} = 6\\hat{k}$ is:",
        [("A", "$\\hat{i}$"), ("B", "$\\hat{j}$"), ("C", "$\\hat{k}$"), ("D", "$6\\hat{k}$")],
        "C",
        "A unit vector is obtained by dividing a vector by its magnitude. Thus $\\dfrac{6\\hat{k}}{6} = \\hat{k}$.",
        "The vector points fully along the positive $z$-axis, so its unit vector is simply $\\hat{k}$.",
        "manual-repair-missing-correct-option",
    ),
    "sir-zohaib-006-018": fixed(
        "The dimensions of universal gravitational constant $G$ are:",
        [
            ("A", "$[M^{-1}L^{3}T^{-2}]$"),
            ("B", "$[MLT^{-2}]$"),
            ("C", "$[M^{-1}L^{2}T^{-2}]$"),
            ("D", "$[ML^{2}T^{-2}]$"),
        ],
        "A",
        "From $F = \\dfrac{Gm_1m_2}{r^2}$, we get $G = \\dfrac{Fr^2}{m_1m_2}$, so its dimensions are $[M^{-1}L^3T^{-2}]$.",
        "Force contributes $[MLT^{-2}]$, multiplication by $r^2$ adds $L^2$, and dividing by $M^2$ leaves $[M^{-1}L^3T^{-2}]$.",
        "manual-repair-options-reconstructed",
    ),
    "sir-zohaib-012-003": unsalvageable("source-blocked-position-time-graph"),
    "sir-zohaib-018-001": fixed(
        "$18\\text{ km/h}$ is equal to:",
        [("A", "$2\\text{ m/s}$"), ("B", "$5\\text{ m/s}$"), ("C", "$10\\text{ m/s}$"), ("D", "$18\\text{ m/s}$")],
        "B",
        "Convert km/h to m/s by multiplying by $\\frac{5}{18}$. Thus $18\\times\\frac{5}{18} = 5\\text{ m/s}$.",
        "A speed of $18\\text{ km/h}$ corresponds exactly to $5\\text{ m/s}$.",
        "manual-repair-no-valid-answer",
    ),
    "sir-zohaib-019-015": fixed(
        "The SI unit of luminous intensity is:",
        [("A", "candela"), ("B", "mole"), ("C", "ampere"), ("D", "kelvin")],
        "A",
        "Luminous intensity is measured in candela (cd), one of the SI base units.",
        "Mole measures amount of substance, ampere measures current, and kelvin measures temperature. The correct unit here is candela.",
        "manual-repair-lost-fifth-option",
    ),
    "sir-zohaib-019-021": fixed(
        "Given $\\vec{F} = (7\\hat{i} - 3\\hat{j} + 4\\hat{k})\\text{ N}$ and $\\vec{d} = (2\\hat{j} + 2\\hat{k})\\text{ m}$, the work done is:",
        [("A", "$0\\text{ J}$"), ("B", "$2\\text{ J}$"), ("C", "$6\\text{ J}$"), ("D", "$14\\text{ J}$")],
        "B",
        "Work is the dot product: $W = \\vec{F}\\cdot\\vec{d} = 7(0) + (-3)(2) + 4(2) = 2\\text{ J}$.",
        "Only the matching vector components contribute, so the net work comes out to $2\\text{ J}$.",
        "manual-repair-lost-fifth-option",
    ),
    "sir-zohaib-030-002": fixed(
        "A police car has a siren of frequency $2.5\\text{ kHz}$. What frequency is heard by an observer standing on a balcony as the car approaches at $70\\text{ miles/h}$? Take the speed of sound as $760\\text{ miles/h}$.",
        [
            ("A", "$2500\\text{ Hz}$"),
            ("B", "$2754\\text{ Hz}$"),
            ("C", "$2289\\text{ Hz}$"),
            ("D", "$3000\\text{ Hz}$"),
        ],
        "B",
        "For an approaching source, $f' = \\dfrac{fv}{v-v_s} = \\dfrac{2500\\times760}{760-70} \\approx 2754\\text{ Hz}$.",
        "Because the source moves toward the observer, the observed frequency increases from $2500\\text{ Hz}$ to about $2754\\text{ Hz}$.",
        "manual-repair-options-normalized",
    ),
    "sir-zohaib-030-003": fixed(
        "A floating loaded test tube bounces up and down with amplitude $5\\text{ cm}$ and angular frequency $10\\text{ rad s}^{-1}$. Find the magnitude of its maximum acceleration.",
        [("A", "$0.5\\text{ m/s}^2$"), ("B", "$1\\text{ m/s}^2$"), ("C", "$5\\text{ m/s}^2$"), ("D", "$50\\text{ m/s}^2$")],
        "C",
        "For SHM, $a_{\\max}=\\omega^2A=10^2\\times0.05=5\\text{ m/s}^2$.",
        "Convert the amplitude to meters first and then apply $a_{\\max}=\\omega^2A$. The result is $5\\text{ m/s}^2$.",
        "manual-repair-no-valid-answer",
    ),
    "sir-zohaib-032-014": fixed(
        "The approximate length of a seconds pendulum (time period $2\\text{ s}$) required at the surface of the moon is:",
        [("A", "$0.16\\text{ m}$"), ("B", "$0.50\\text{ m}$"), ("C", "$1.0\\text{ m}$"), ("D", "$2.0\\text{ m}$")],
        "A",
        "Using $T = 2\\pi\\sqrt{L/g}$ with $T=2\\text{ s}$ and $g_{moon}\\approx 1.63\\text{ m/s}^2$, we get $L\\approx \\dfrac{gT^2}{4\\pi^2} \\approx 0.16\\text{ m}$.",
        "A seconds pendulum is shorter on the moon because gravity is weaker. The required length is only about $0.16\\text{ m}$.",
        "manual-repair-no-valid-answer",
    ),
    "sir-zohaib-034-022": fixed(
        "When a ray of light enters a glass slab, then:",
        [
            ("A", "its frequency changes but velocity stays constant"),
            ("B", "both frequency and velocity change"),
            ("C", "its frequency does not change"),
            ("D", "its wavelength remains unchanged"),
        ],
        "C",
        "During refraction the speed and wavelength of light change, but frequency remains fixed because it is set by the source.",
        "Frequency does not change at the boundary. The quantities that change in glass are speed and wavelength.",
        "manual-repair-missing-option",
    ),
    "sir-zohaib-045-010": fixed(
        "For a concave mirror, if an object is placed between the principal focus $F$ and the pole $P$, which statement about the image is not correct?",
        [
            ("A", "The image is real."),
            ("B", "The image is virtual."),
            ("C", "The image is erect."),
            ("D", "The image is magnified."),
        ],
        "A",
        "For an object between $F$ and $P$, a concave mirror forms a virtual, erect, magnified image behind the mirror.",
        "The only incorrect statement is that the image is real. In this position the image is virtual and enlarged.",
        "manual-repair-options-reconstructed",
    ),
    "sir-zohaib-047-012": fixed(
        "Which of the following statements is not correct?",
        [
            ("A", "The radius of curvature of a concave mirror is twice its focal length."),
            ("B", "Power of a convex lens is negative and that of a concave lens is positive."),
            ("C", "The radius of curvature of a plane mirror is infinity."),
            ("D", "The magnification produced by a plane mirror is +1."),
        ],
        "B",
        "A convex lens has positive focal length and therefore positive power. A concave lens has negative focal length and negative power.",
        "Statements A, C, and D are standard optical facts. Statement B reverses the sign convention and is therefore incorrect.",
        "manual-repair-missing-option",
    ),
    "sir-zohaib-050-020": fixed(
        "A $70\\text{ kg}$ man runs up a hill through a height of $5\\text{ m}$ in $10\\text{ s}$. His average power is:",
        [("A", "$35\\text{ W}$"), ("B", "$350\\text{ W}$"), ("C", "$3050\\text{ W}$"), ("D", "$20\\text{ W}$")],
        "B",
        "Power is $P = \\dfrac{mgh}{t} = \\dfrac{70\\times10\\times5}{10}=350\\text{ W}$.",
        "The man gains potential energy $mgh$ while climbing. Dividing that by time gives an average power of $350\\text{ W}$.",
        "manual-repair-unit-mismatch",
    ),
    "sir-zohaib-050-024": fixed(
        "Which expression gives the mass of the Earth?",
        [
            ("A", "$M_E = \\dfrac{gR_E^2}{G}$"),
            ("B", "$M_E = \\dfrac{GR_E^2}{g}$"),
            ("C", "$M_E = \\dfrac{gR_E}{G}$"),
            ("D", "$M_E = \\dfrac{g}{GR_E^2}$"),
        ],
        "A",
        "From $g = \\dfrac{GM_E}{R_E^2}$, rearranging gives $M_E = \\dfrac{gR_E^2}{G}$.",
        "The formula for surface gravity directly gives the Earth's mass after algebraic rearrangement.",
        "manual-repair-missing-options",
    ),
    "sir-zohaib-062-011": fixed(
        "$1\\text{ g}$ of steam at $100^\\circ\\text{C}$ can melt at most how much ice at $0^\\circ\\text{C}$? Take latent heat of fusion of ice $= 80\\text{ cal/g}$ and latent heat of steam $= 540\\text{ cal/g}$.",
        [("A", "$4\\text{ g}$"), ("B", "$6\\text{ g}$"), ("C", "$8\\text{ g}$"), ("D", "$10\\text{ g}$")],
        "C",
        "Steam releases $540\\text{ cal}$ on condensation and another $100\\text{ cal}$ on cooling to $0^\\circ\\text{C}$, for a total of $640\\text{ cal}$. Thus it melts $640/80 = 8\\text{ g}$ of ice.",
        "Add latent heat of condensation and the heat released on cooling water from $100^\\circ\\text{C}$ to $0^\\circ\\text{C}$. The total melts $8\\text{ g}$ of ice.",
        "manual-repair-options-reconstructed",
    ),
    "sir-zohaib-063-006": fixed(
        "A system follows a thermodynamic path from $A \\to B \\to C$. The work done by the system is $30\\text{ J}$ and $40\\text{ J}$ of heat is supplied to it. The change in internal energy between $A$ and $C$ is:",
        [("A", "$10\\text{ J}$"), ("B", "$30\\text{ J}$"), ("C", "$40\\text{ J}$"), ("D", "$70\\text{ J}$")],
        "A",
        "By the first law of thermodynamics, $\\Delta U = Q - W = 40 - 30 = 10\\text{ J}$.",
        "Heat added minus work done gives the increase in internal energy, so the change is $10\\text{ J}$.",
        "manual-repair-figure-not-needed",
    ),
    "sir-zohaib-064-007": fixed(
        "A gas is provided $100\\text{ J}$ of heat and does $50\\text{ J}$ of work during a thermodynamic process. What is the change in its internal energy?",
        [("A", "$25\\text{ J}$"), ("B", "$50\\text{ J}$"), ("C", "$100\\text{ J}$"), ("D", "$150\\text{ J}$")],
        "B",
        "Using $\\Delta U = Q - W$, we get $\\Delta U = 100 - 50 = 50\\text{ J}$.",
        "The system keeps $50\\text{ J}$ as internal energy after doing $50\\text{ J}$ of work from the $100\\text{ J}$ supplied.",
        "manual-repair-options-reconstructed",
    ),
    "sir-zohaib-071-002": fixed(
        "Current of $1\\text{ A}$ is passing through a conductor. The amount of charge passing through it in half a minute is:",
        [("A", "$1\\text{ C}$"), ("B", "$0.5\\text{ C}$"), ("C", "$30\\text{ C}$"), ("D", "$60\\text{ C}$")],
        "C",
        "Use $Q = It$. With $I=1\\text{ A}$ and $t=30\\text{ s}$, the charge is $30\\text{ C}$.",
        "Half a minute is $30\\text{ s}$, so the conductor carries $30\\text{ C}$ of charge.",
        "manual-repair-clear-safe-question",
    ),
    "sir-zohaib-071-003": fixed(
        "Which quantity is expressed in mho?",
        [("A", "Resistance"), ("B", "Conductance"), ("C", "Resistivity"), ("D", "Capacitance")],
        "B",
        "Mho is the reciprocal of ohm and is the old name for siemens, the unit of conductance.",
        "Resistance is measured in ohms; conductance is measured in siemens (mho).",
        "manual-repair-missing-correct-option",
    ),
    "sir-zohaib-072-021": fixed(
        "A capacitor $C_1 = 5\\,\\mu\\text{F}$ is in series with a parallel combination of $C_2 = 10\\,\\mu\\text{F}$ and $C_3 = 15\\,\\mu\\text{F}$. If the arrangement is connected to a $100\\text{ V}$ DC supply, the total charge stored is:",
        [
            ("A", "$300\\,\\mu\\text{C}$"),
            ("B", "$417\\,\\mu\\text{C}$"),
            ("C", "$500\\,\\mu\\text{C}$"),
            ("D", "$2500\\,\\mu\\text{C}$"),
        ],
        "B",
        "First combine the parallel capacitors: $10+15=25\\,\\mu\\text{F}$. In series with $5\\,\\mu\\text{F}$, the equivalent capacitance is $\\dfrac{5\\times25}{5+25}=\\dfrac{25}{6}\\,\\mu\\text{F}\\approx4.17\\,\\mu\\text{F}$. Then $Q=CV\\approx4.17\\times100=417\\,\\mu\\text{C}$.",
        "The parallel pair becomes $25\\,\\mu\\text{F}$, and that in series with $5\\,\\mu\\text{F}$ gives about $4.17\\,\\mu\\text{F}$. Multiplying by $100\\text{ V}$ gives approximately $417\\,\\mu\\text{C}$.",
        "manual-repair-no-valid-answer",
    ),
    "sir-zohaib-073-004": fixed(
        "Which quantity is expressed in mho?",
        [("A", "Resistance"), ("B", "Conductance"), ("C", "Resistivity"), ("D", "Capacitance")],
        "B",
        "Mho is another name for siemens, which is the unit of conductance.",
        "Since mho is the reciprocal of ohm, it measures conductance.",
        "manual-repair-duplicate-fixed",
    ),
    "sir-zohaib-074-005": fixed(
        "Which pair has the same dimensions?",
        [("A", "Work and power"), ("B", "Work and torque"), ("C", "Torque and power"), ("D", "Power and intensity")],
        "B",
        "Work has dimensions $[ML^2T^{-2}]$, and torque also has dimensions $[ML^2T^{-2}]$.",
        "Power differs by an extra $T^{-1}$ factor, while intensity has different dimensions entirely. Work and torque are the matching pair.",
        "manual-repair-no-valid-answer",
    ),
    "sir-zohaib-075-001": fixed(
        "A current of $10\\text{ A}$ flows in a wire of cross-sectional area $5\\text{ mm}^2$ with drift velocity $10^{-3}\\text{ m/s}$. The number of free electrons in each cubic meter of the wire is:",
        [
            ("A", "$1.25 \\times 10^{28}\\text{ m}^{-3}$"),
            ("B", "$2 \\times 10^{25}\\text{ m}^{-3}$"),
            ("C", "$1 \\times 10^{23}\\text{ m}^{-3}$"),
            ("D", "$6.25 \\times 10^{27}\\text{ m}^{-3}$"),
        ],
        "A",
        "Use $I = neAv$. Thus $n = \\dfrac{I}{eAv} = \\dfrac{10}{(1.6\\times10^{-19})(5\\times10^{-6})(10^{-3})} = 1.25\\times10^{28}\\text{ m}^{-3}$.",
        "Substituting the current, charge of an electron, area, and drift velocity gives a free-electron density of $1.25\\times10^{28}\\text{ m}^{-3}$.",
        "manual-repair-no-valid-answer",
    ),
    "sir-zohaib-081-015": fixed(
        "In a balanced Wheatstone bridge, is the balance affected if the positions of the cell and the galvanometer are interchanged?",
        [("A", "No"), ("B", "Yes"), ("C", "Only if resistances are unequal"), ("D", "Only if the cell is ideal")],
        "A",
        "In a balanced Wheatstone bridge, the balance condition depends on the resistance ratio, not on interchanging the cell and galvanometer.",
        "Swapping the cell and galvanometer does not disturb the null condition when the bridge is balanced.",
        "manual-repair-missing-option",
    ),
    "sir-zohaib-087-020": fixed(
        "Compare the energy of photons of wavelength $4 \\times 10^{-8}\\text{ m}$ with the energy of X-ray photons of wavelength $2 \\times 10^{-10}\\text{ m}$. What is the ratio $E_1/E_2$?",
        [
            ("A", "$5 \\times 10^{-3}$"),
            ("B", "$2 \\times 10^{-2}$"),
            ("C", "$2 \\times 10^{2}$"),
            ("D", "$2 \\times 10^{4}$"),
        ],
        "A",
        "Since $E \\propto \\dfrac{1}{\\lambda}$, we have $\\dfrac{E_1}{E_2} = \\dfrac{\\lambda_2}{\\lambda_1} = \\dfrac{2\\times10^{-10}}{4\\times10^{-8}} = 5\\times10^{-3}$.",
        "Shorter wavelength means higher photon energy. The X-ray photon is much more energetic, so the ratio is only $5\\times10^{-3}$.",
        "manual-repair-no-valid-answer",
    ),
    "sir-zohaib-088-012": fixed(
        "What is the frequency of the photon produced when an electron of $20\\text{ keV}$ is brought to rest in a collision with a heavy nucleus?",
        [
            ("A", "$4.84 \\times 10^{18}\\text{ Hz}$"),
            ("B", "$4.84 \\times 10^{16}\\text{ Hz}$"),
            ("C", "$3.20 \\times 10^{15}\\text{ Hz}$"),
            ("D", "$3.20 \\times 10^{-15}\\text{ Hz}$"),
        ],
        "A",
        "The emitted photon energy is $20\\text{ keV} = 3.2\\times10^{-15}\\text{ J}$. Using $f = E/h$, $f = \\dfrac{3.2\\times10^{-15}}{6.63\\times10^{-34}} \\approx 4.84\\times10^{18}\\text{ Hz}$.",
        "Converting the electron's stopping energy into photon frequency gives about $4.84\\times10^{18}\\text{ Hz}$.",
        "manual-repair-unit-mismatch",
    ),
    "sir-zohaib-089-008": fixed(
        "Wave nature of light cannot explain the photoelectric effect because, in the photoelectric effect, it is observed that:",
        [
            ("A", "For frequencies below a threshold value, photoelectric emission does not occur irrespective of intensity."),
            ("B", "The maximum kinetic energy of emitted electrons is independent of the intensity of incident radiation."),
            ("C", "There is essentially no time lag between suitable illumination and emission."),
            ("D", "All of these observations."),
        ],
        "D",
        "Classical wave theory fails because the photoelectric effect shows a threshold frequency, immediate emission, and electron energy controlled by frequency rather than intensity.",
        "All three listed observations support the photon model and contradict a simple classical wave description, so 'All of these' is correct.",
        "manual-repair-from-duplicate-complete-item",
    ),
    "sir-zohaib-091-004": fixed(
        "What is the frequency of the photon produced when an electron of $20\\text{ keV}$ is brought to rest in a collision with a heavy nucleus?",
        [
            ("A", "$4.84 \\times 10^{18}\\text{ Hz}$"),
            ("B", "$48.4 \\times 10^{18}\\text{ Hz}$"),
            ("C", "$484 \\times 10^{18}\\text{ Hz}$"),
            ("D", "$4.84 \\times 10^{16}\\text{ Hz}$"),
        ],
        "A",
        "The electron's kinetic energy becomes photon energy: $E=20\\text{ keV}=3.2\\times10^{-15}\\text{ J}$. Then $f=E/h\\approx4.84\\times10^{18}\\text{ Hz}$.",
        "This is a bremsstrahlung energy-to-frequency conversion. The correct frequency is about $4.84\\times10^{18}\\text{ Hz}$.",
        "manual-repair-from-duplicate-complete-item",
    ),
    "sir-zohaib-094-005": fixed(
        "Find the uncertainty in the momentum of an electron if it is found to exist in a region equal to the diameter of a hydrogen atom.",
        [
            ("A", "$1.05 \\times 10^{-34}\\text{ N}\\cdot\\text{s}$"),
            ("B", "$1.05 \\times 10^{-24}\\text{ N}\\cdot\\text{s}$"),
            ("C", "$1.05 \\times 10^{-19}\\text{ N}\\cdot\\text{s}$"),
            ("D", "$1.05 \\times 10^{-10}\\text{ N}\\cdot\\text{s}$"),
        ],
        "B",
        "Using Heisenberg's principle with $\\Delta x\\approx10^{-10}\\text{ m}$ gives $\\Delta p\\approx\\dfrac{\\hbar}{\\Delta x}\\approx1.05\\times10^{-24}\\text{ N}\\cdot\\text{s}$.",
        "Atomic-scale confinement produces a momentum uncertainty on the order of $10^{-24}\\text{ N}\\cdot\\text{s}$, so option B is correct.",
        "manual-repair-units-corrected",
    ),
    "sir-zohaib-094-006": fixed(
        "Determine the minimum uncertainty in the position of a particle of mass $5\\text{ g}$ moving with a speed of $2\\text{ m/s}$. The momentum can be determined to an accuracy of 1 part in a thousand.",
        [
            ("A", "$5.27 \\times 10^{-30}\\text{ m}$"),
            ("B", "$5.27 \\times 10^{-29}\\text{ m}$"),
            ("C", "$5.27 \\times 10^{-28}\\text{ m}$"),
            ("D", "$5.27 \\times 10^{-31}\\text{ m}$"),
        ],
        "A",
        "Momentum is $p=mv=0.005\\times2=0.01\\text{ kg m/s}$, so $\\Delta p=10^{-3}p=10^{-5}\\text{ kg m/s}$. Then $\\Delta x_{\\min}=\\dfrac{\\hbar}{2\\Delta p}\\approx5.27\\times10^{-30}\\text{ m}$.",
        "Apply Heisenberg's uncertainty relation after finding the momentum error from the stated one-part-in-a-thousand accuracy. The result is about $5.3\\times10^{-30}\\text{ m}$.",
        "manual-repair-no-valid-answer",
    ),
    "sir-zohaib-097-005": fixed(
        "If the half-life of a radioactive substance is $20\\text{ minutes}$, then the percentage decay in $1\\text{ hour}$ is:",
        [("A", "$50\\%$"), ("B", "$75\\%$"), ("C", "$87.5\\%$"), ("D", "$93.75\\%$")],
        "C",
        "One hour corresponds to 3 half-lives. The remaining fraction is $(1/2)^3 = 1/8 = 12.5\\%$, so the percentage decayed is $87.5\\%$.",
        "After 20, 40, and 60 minutes, the remaining sample becomes $1/2$, $1/4$, and $1/8$ of the original. Therefore $87.5\\%$ has decayed.",
        "manual-repair-no-valid-answer",
    ),
    "sir-zohaib-101-001": unsalvageable("source-blocked-missing-circuit-topology"),
    "sir-zohaib-101-002": fixed(
        "The half-life of radium is $1600$ years. If $160\\text{ g}$ of radium is initially present, how much will remain undecayed after $80000$ years?",
        [
            ("A", "$1.42 \\times 10^{-13}\\text{ g}$"),
            ("B", "$5\\text{ g}$"),
            ("C", "$10\\text{ g}$"),
            ("D", "$80\\text{ g}$"),
        ],
        "A",
        "The number of half-lives is $80000/1600 = 50$. So the remaining mass is $160(1/2)^{50} \\approx 1.42\\times10^{-13}\\text{ g}$.",
        "Fifty half-lives reduce the mass to an extremely tiny amount. The correct value is $1.42\\times10^{-13}\\text{ g}$.",
        "manual-repair-no-valid-answer",
    ),
    "sir-zohaib-101-003": fixed(
        "The wavelength of the first line of the Balmer series is:",
        [
            ("A", "$\\dfrac{4}{3R}$"),
            ("B", "$\\dfrac{9}{5R}$"),
            ("C", "$\\dfrac{36}{5R}$"),
            ("D", "$\\dfrac{9R}{5}$"),
        ],
        "C",
        "For the first Balmer line, $n=3\\to2$. Thus $\\dfrac{1}{\\lambda}=R\\left(\\dfrac14-\\dfrac19\\right)=\\dfrac{5R}{36}$, giving $\\lambda=\\dfrac{36}{5R}$.",
        "Balmer-series lines terminate at $n=2$. Evaluating the Rydberg formula for the first Balmer transition gives $\\lambda=36/(5R)$.",
        "manual-repair-no-valid-answer",
    ),
    "sir-zohaib-102-006": fixed(
        "The half-life of a radioactive substance is $6.93\\text{ s}$. Calculate its decay constant.",
        [
            ("A", "$0.1\\text{ s}^{-1}$"),
            ("B", "$0.231\\text{ s}^{-1}$"),
            ("C", "$0.693\\text{ s}^{-1}$"),
            ("D", "$2.31\\text{ s}^{-1}$"),
        ],
        "A",
        "Use $\\lambda = \\ln2/T_{1/2} = 0.693/6.93 = 0.1\\text{ s}^{-1}$.",
        "The decay constant is the reciprocal-scale partner of half-life. Dividing $0.693$ by $6.93\\text{ s}$ gives $0.1\\text{ s}^{-1}$.",
        "manual-repair-no-valid-answer",
    ),
}


def patch_record(record: dict[str, object], repair: dict[str, object]) -> dict[str, object]:
    if repair["status"] != "FIXED":
        record["needs_review"] = True
        record["review_reason"] = repair["review_reason"]
        return record
    record["question_text"] = repair["question_text"]
    record["options"] = repair["options"]
    record["correct_option"] = repair["correct_option"]
    record["explanation1"] = repair["explanation1"]
    record["explanation2"] = repair["explanation2"]
    record["needs_review"] = False
    record["review_reason"] = repair["review_reason"]
    record["latex_review_needed"] = False
    record["confidence"] = "high"
    record["enrichment_source"] = "manual-repair"
    return record


def patch_book_question(question: dict[str, object], repair: dict[str, object]) -> dict[str, object]:
    if repair["status"] != "FIXED":
        return question
    question["questionText"] = repair["question_text"]
    question["explanation1"] = repair["explanation1"]
    question["explanation2"] = repair["explanation2"]
    question["options"] = [
        {"key": option["key"], "text": option["text"], "isCorrect": option["key"] == repair["correct_option"]}
        for option in repair["options"]
    ]
    tags = [tag for tag in question.get("tags", []) if tag != "needs-review"]
    question["tags"] = tags
    return question


def main() -> None:
    enriched_path = BASE / "enriched_all_questions.json"
    book_path = BASE / "book.json"
    enriched = json.loads(enriched_path.read_text())
    records = enriched["records"]
    record_index = {record["id"]: record for record in records}
    fixed_ids: list[str] = []
    excluded_ids: list[str] = []

    for qid, repair in REPAIRS.items():
        patch_record(record_index[qid], repair)
        if repair["status"] == "FIXED":
            fixed_ids.append(qid)
        else:
            excluded_ids.append(qid)

    enriched_path.write_text(json.dumps(enriched, indent=2) + "\n")

    book = json.loads(book_path.read_text())
    repaired_book = deepcopy(book)
    publishable_book = deepcopy(book)
    for chapter in repaired_book["chapters"]:
        for question in chapter["questions"]:
            repair = REPAIRS.get(question["sourceId"])
            if repair:
                patch_book_question(question, repair)

    for chapter in publishable_book["chapters"]:
        new_questions = []
        for question in chapter["questions"]:
            qid = question["sourceId"]
            repair = REPAIRS.get(qid)
            if repair and repair["status"] == "UNSALVAGEABLE":
                continue
            if repair:
                patch_book_question(question, repair)
            new_questions.append(question)
        chapter["questions"] = new_questions

    book_path.write_text(json.dumps(repaired_book, indent=2) + "\n")
    (BASE / "book.publishable.json").write_text(json.dumps(publishable_book, indent=2) + "\n")

    report = {
        "totalRepairsRequested": len(REPAIRS),
        "fixedCount": len(fixed_ids),
        "unsalvageableCount": len(excluded_ids),
        "fixedIds": fixed_ids,
        "unsalvageableIds": excluded_ids,
        "publishableQuestionCount": sum(len(ch["questions"]) for ch in publishable_book["chapters"]),
    }
    (BASE / "repair-report.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    main()
