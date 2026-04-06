import json
from pathlib import Path


BASE = Path("Books/final-book/sir-zohaib-physics-mcqs")
ENRICHED_PATH = BASE / "enriched_all_questions.json"
BOOK_PATH = BASE / "book.json"
PUBLISHABLE_PATH = BASE / "book.publishable.json"
BUILD_REPORT_PATH = BASE / "build-report.json"
VALIDATION_FIXES_PATH = BASE / "validation-fixes-report.json"
REPAIR_REPORT_PATH = BASE / "repair-report.json"


UNSALVAGEABLE = {
    "sir-zohaib-012-003": "Original graph is missing; the numerical data needed for average speed is not recoverable from available source text.",
    "sir-zohaib-101-001": "Circuit diagram is missing and the resistor arrangement cannot be reconstructed safely from text alone.",
}


def opt(a, b, c, d):
    return [
        {"key": "A", "text": a},
        {"key": "B", "text": b},
        {"key": "C", "text": c},
        {"key": "D", "text": d},
    ]


FIXES = {
    "sir-zohaib-001-015": {
        "question_text": r"The density of copper is $8.83\text{ g/cm}^3$. Find the volume occupied by $883\text{ g}$ of copper.",
        "options": opt(r"$10\text{ cm}^3$", r"$100\text{ cm}^3$", r"$88.3\text{ cm}^3$", r"$1000\text{ cm}^3$"),
        "correct_option": "B",
        "explanation1": r"Volume is $V=\frac{m}{\rho}=\frac{883}{8.83}=100\text{ cm}^3$.",
        "explanation2": r"Divide mass by density to get volume. Here $883\text{ g} \div 8.83\text{ g/cm}^3=100\text{ cm}^3$.",
    },
    "sir-zohaib-004-007": {
        "question_text": r"Two points $A$ and $B$ on a circle subtend a $90^\circ$ angle at the center. If the radius is $\sqrt{8}\text{ m}$, find the displacement from $A$ to $B$.",
        "options": opt(r"$2\text{ m}$", r"$4\text{ m}$", r"$6\text{ m}$", r"$8\text{ m}$"),
        "correct_option": "B",
        "explanation1": r"The displacement is the chord length. For a $90^\circ$ angle, chord $=r\sqrt{2}=\sqrt{8}\times\sqrt{2}=4\text{ m}$.",
        "explanation2": r"Using the right triangle formed by two radii, $d=\sqrt{r^2+r^2}=\sqrt{8+8}=4\text{ m}$.",
    },
    "sir-zohaib-006-006": {
        "question_text": r"The unit vector in the direction of the vector $\vec{A}=6\hat{k}$ is:",
        "options": opt(r"$\hat{k}$", r"$6\hat{k}$", r"$\sqrt{6}\hat{k}$", r"$\hat{j}$"),
        "correct_option": "A",
        "explanation1": r"A unit vector has magnitude 1 and keeps only the direction. Since $\vec{A}$ points along $\hat{k}$, its unit vector is $\hat{k}$.",
        "explanation2": r"Divide the vector by its magnitude: $\frac{6\hat{k}}{6}=\hat{k}$.",
    },
    "sir-zohaib-006-018": {
        "question_text": r"The dimensions of the universal gravitational constant $G$ are:",
        "options": opt(r"$M^{-1}L^{3}T^{-2}$", r"$ML^{-3}T^{2}$", r"$M^{-1}L^{-3}T^{2}$", r"$ML^{3}T^{-2}$"),
        "correct_option": "A",
        "explanation1": r"From $F=\frac{Gm_1m_2}{r^2}$, we get $G=\frac{Fr^2}{m_1m_2}$. So $[G]=\frac{(MLT^{-2})L^2}{M^2}=M^{-1}L^3T^{-2}$.",
        "explanation2": r"Using Newton's law of gravitation, the dimensions of $G$ simplify to $M^{-1}L^{3}T^{-2}$.",
    },
    "sir-zohaib-018-001": {
        "question_text": r"$18\text{ km/h}$ is equal to:",
        "options": opt(r"$5\text{ m/s}$", r"$10\text{ m/s}$", r"$15\text{ m/s}$", r"$20\text{ m/s}$"),
        "correct_option": "A",
        "explanation1": r"To convert km/h to m/s, multiply by $\frac{5}{18}$. Thus $18\times\frac{5}{18}=5\text{ m/s}$.",
        "explanation2": r"$18\text{ km/h}$ corresponds exactly to $5\text{ m/s}$ after unit conversion.",
    },
    "sir-zohaib-019-015": {
        "question_text": "The SI unit of luminous intensity is:",
        "options": opt("candela", "mole", "ampere", "kelvin"),
        "correct_option": "A",
        "explanation1": "Luminous intensity is an SI base quantity, and its unit is candela.",
        "explanation2": "Among the SI base units, candela measures luminous intensity.",
    },
    "sir-zohaib-019-021": {
        "question_text": r"Given $\vec{F}=(7\hat{i}-3\hat{j}+4\hat{k})\text{ N}$ and $\vec{d}=(2\hat{j}+2\hat{k})\text{ m}$, the work done is:",
        "options": opt(r"$2\text{ J}$", r"$6\text{ J}$", r"$14\text{ J}$", r"$7\text{ J}$"),
        "correct_option": "A",
        "explanation1": r"Work done is the dot product: $\vec{F}\cdot\vec{d}=7(0)+(-3)(2)+4(2)=2\text{ J}$.",
        "explanation2": r"Only the $j$ and $k$ components contribute here, so $W=-6+8=2\text{ J}$.",
    },
    "sir-zohaib-030-002": {
        "question_text": r"A police car sounds a $2.5\text{ kHz}$ siren. What frequency is heard by an observer at rest as the car approaches at $70\text{ miles/h}$? Take the speed of sound as $760\text{ miles/h}$.",
        "options": opt(r"$2289\text{ Hz}$", r"$2500\text{ Hz}$", r"$2754\text{ Hz}$", r"$2829\text{ Hz}$"),
        "correct_option": "C",
        "explanation1": r"For a moving source and stationary observer, $f'=\frac{v}{v-v_s}f$. Thus $f'=\frac{760}{760-70}\times2500\approx2754\text{ Hz}$.",
        "explanation2": r"The approaching source raises the heard frequency. Substituting into the Doppler formula gives about $2.75\times10^3\text{ Hz}$.",
    },
    "sir-zohaib-030-003": {
        "question_text": r"A floating loaded test tube performs SHM with amplitude $5\text{ cm}$ and angular frequency $10\text{ rad/s}$. Find the magnitude of its maximum acceleration.",
        "options": opt(r"$0.5\text{ m/s}^2$", r"$1\text{ m/s}^2$", r"$5\text{ m/s}^2$", r"$50\text{ m/s}^2$"),
        "correct_option": "C",
        "explanation1": r"Maximum acceleration in SHM is $a_{\max}=\omega^2A=10^2\times0.05=5\text{ m/s}^2$.",
        "explanation2": r"Convert amplitude to meters first: $5\text{ cm}=0.05\text{ m}$. Then use $a_{\max}=\omega^2A$ to get $5\text{ m/s}^2$.",
    },
    "sir-zohaib-032-014": {
        "question_text": r"The approximate length of a second's pendulum (time period $2\text{ s}$) at the surface of the Moon is:",
        "options": opt(r"$0.16\text{ m}$", r"$0.5\text{ m}$", r"$1\text{ m}$", r"$2\text{ m}$"),
        "correct_option": "A",
        "explanation1": r"Using $T=2\pi\sqrt{\frac{L}{g}}$, we get $L=\frac{gT^2}{4\pi^2}$. On the Moon, $g\approx1.62\text{ m/s}^2$, so $L\approx0.164\text{ m}$.",
        "explanation2": r"For a second's pendulum on the Moon, $L=\frac{1.62\times4}{4\pi^2}\approx0.16\text{ m}$.",
    },
    "sir-zohaib-034-022": {
        "question_text": "When a ray of light enters a glass slab from air, which quantity remains unchanged?",
        "options": opt("Velocity", "Frequency", "Wavelength", "Speed"),
        "correct_option": "B",
        "explanation1": "At a boundary, the frequency of light remains the same while speed and wavelength change.",
        "explanation2": "The source fixes the frequency. Entering glass changes velocity and wavelength, but not frequency.",
    },
    "sir-zohaib-045-010": {
        "question_text": r"For a concave mirror, if an object is placed between the pole $P$ and principal focus $F$, which statement about the image is NOT correct?",
        "options": opt("The image is virtual", "The image is erect", "The image is magnified", "The image is real and formed in front of the mirror"),
        "correct_option": "D",
        "explanation1": "When the object is between $P$ and $F$, a concave mirror forms a virtual, erect, magnified image behind the mirror.",
        "explanation2": "So the incorrect statement is that the image is real and formed in front of the mirror.",
    },
    "sir-zohaib-047-012": {
        "question_text": "Which of the following statements is NOT correct?",
        "options": opt("The radius of curvature of a concave mirror is twice its focal length", "Power of a convex lens is negative and that of a concave lens is positive", "The radius of curvature of a plane mirror is infinity", "Power of a concave lens is negative"),
        "correct_option": "B",
        "explanation1": "A convex lens has positive power and a concave lens has negative power. So statement B is incorrect.",
        "explanation2": "The other statements are standard results from geometrical optics. Only statement B reverses the sign convention.",
    },
    "sir-zohaib-050-020": {
        "question_text": r"A $70\text{ kg}$ man runs up a hill through a height of $5\text{ m}$ in $10\text{ s}$. His average power is:",
        "options": opt(r"$35\text{ W}$", r"$350\text{ W}$", r"$3050\text{ W}$", r"$20\text{ W}$"),
        "correct_option": "B",
        "explanation1": r"Average power $P=\frac{mgh}{t}=\frac{70\times10\times5}{10}=350\text{ W}$.",
        "explanation2": r"The gain in potential energy is $3500\text{ J}$, and dividing by $10\text{ s}$ gives $350\text{ W}$.",
    },
    "sir-zohaib-050-024": {
        "question_text": "Which expression correctly gives the mass of the Earth?",
        "options": opt(r"$M_E=\frac{gR_E^2}{G}$", r"$M_E=\frac{GR_E^2}{g}$", r"$M_E=\frac{gR_E}{G}$", r"$M_E=\frac{G}{gR_E^2}$"),
        "correct_option": "A",
        "explanation1": r"Using $g=\frac{GM_E}{R_E^2}$, rearranging gives $M_E=\frac{gR_E^2}{G}$.",
        "explanation2": r"The Earth's mass follows directly from Newton's gravitation formula near the surface: $M_E=\frac{gR_E^2}{G}$.",
    },
    "sir-zohaib-062-011": {
        "question_text": r"$1\text{ g}$ of steam at $100^\circ\text{C}$ can melt a maximum mass of how much ice at $0^\circ\text{C}$? Take latent heat of steam $=540\text{ cal/g}$ and latent heat of fusion of ice $=80\text{ cal/g}$.",
        "options": opt(r"$6\text{ g}$", r"$7\text{ g}$", r"$8\text{ g}$", r"$10\text{ g}$"),
        "correct_option": "C",
        "explanation1": r"The steam releases $540\text{ cal}$ on condensation and another $100\text{ cal}$ when cooling to $0^\circ\text{C}$, total $640\text{ cal}$. This melts $\frac{640}{80}=8\text{ g}$ of ice.",
        "explanation2": r"Total heat given by $1\text{ g}$ steam is $640\text{ cal}$. Dividing by $80\text{ cal/g}$ gives $8\text{ g}$ of ice melted.",
    },
    "sir-zohaib-063-006": {
        "question_text": r"A thermodynamic system goes from $A \rightarrow B \rightarrow C$. The work done by the system is $30\text{ J}$ and $40\text{ J}$ of heat is supplied to it. What is the change in its internal energy?",
        "options": opt(r"$10\text{ J}$", r"$70\text{ J}$", r"$-10\text{ J}$", r"$30\text{ J}$"),
        "correct_option": "A",
        "explanation1": r"By the first law of thermodynamics, $\Delta U=Q-W=40-30=10\text{ J}$.",
        "explanation2": r"Internal energy increases by the heat supplied minus the work done, so the change is $10\text{ J}$.",
    },
    "sir-zohaib-064-007": {
        "question_text": r"A gas is provided $100\text{ J}$ of heat and it does $50\text{ J}$ of work. What is the change in its internal energy?",
        "options": opt(r"$50\text{ J}$", r"$100\text{ J}$", r"$150\text{ J}$", r"$-50\text{ J}$"),
        "correct_option": "A",
        "explanation1": r"Using $\Delta U=Q-W$, we get $\Delta U=100-50=50\text{ J}$.",
        "explanation2": r"The gas keeps the part of the supplied heat that is not spent as work, so the internal energy increases by $50\text{ J}$.",
    },
    "sir-zohaib-071-002": {
        "question_text": r"A current of $1\text{ A}$ passes through a conductor. How much charge passes through it in half a minute?",
        "options": opt(r"$1\text{ C}$", r"$0.5\text{ C}$", r"$30\text{ C}$", r"$60\text{ C}$"),
        "correct_option": "C",
        "explanation1": r"Charge is $Q=It=1\times30=30\text{ C}$.",
        "explanation2": r"Half a minute is $30\text{ s}$. With current $1\text{ A}=1\text{ C/s}$, the charge transferred is $30\text{ C}$.",
    },
    "sir-zohaib-071-003": {
        "question_text": "Which quantity is expressed in mho?",
        "options": opt("Resistance", "Conductance", "Resistivity", "Capacitance"),
        "correct_option": "B",
        "explanation1": "Mho is the reciprocal of ohm, so it is a unit of conductance.",
        "explanation2": "Since resistance is measured in ohms, its reciprocal quantity conductance is measured in mho (or siemens).",
    },
    "sir-zohaib-072-021": {
        "question_text": r"$C_1=5\,\mu\text{F}$ is in series with a parallel combination of $C_2=10\,\mu\text{F}$ and $C_3=15\,\mu\text{F}$. If the combination is connected to a $100\text{ V}$ DC source, what charge is supplied by the source?",
        "options": opt(r"$300\,\mu\text{C}$", r"$416.7\,\mu\text{C}$", r"$500\,\mu\text{C}$", r"$2500\,\mu\text{C}$"),
        "correct_option": "B",
        "explanation1": r"First combine the parallel capacitors: $C_{23}=10+15=25\,\mu\text{F}$. In series with $5\,\mu\text{F}$, $C_{\text{eq}}=\frac{5\times25}{5+25}=4.167\,\mu\text{F}$. Thus $Q=C_{\text{eq}}V\approx416.7\,\mu\text{C}$.",
        "explanation2": r"The equivalent capacitance is about $4.17\,\mu\text{F}$, so at $100\text{ V}$ the source supplies approximately $4.17\times100=416.7\,\mu\text{C}$.",
    },
    "sir-zohaib-073-004": {
        "question_text": "Which quantity is expressed in mho?",
        "options": opt("Resistance", "Conductance", "Resistivity", "Capacitance"),
        "correct_option": "B",
        "explanation1": "Mho is a unit of conductance, equal to the reciprocal of ohm.",
        "explanation2": "Conductance is measured in mho or siemens because it is the inverse of resistance.",
    },
    "sir-zohaib-074-005": {
        "question_text": "Which pair has the same dimensions?",
        "options": opt("Work and torque", "Force and pressure", "Torque and power", "Power and intensity"),
        "correct_option": "A",
        "explanation1": r"Work and torque both have dimensions $ML^2T^{-2}$, though they represent different physical quantities.",
        "explanation2": r"Only work and torque share the same dimensional formula. The other pairs do not match dimensionally.",
    },
    "sir-zohaib-075-001": {
        "question_text": r"A current of $10\text{ A}$ flows in a wire of cross-sectional area $5\text{ mm}^2$ with drift velocity $10^{-3}\text{ m/s}$. The number of free electrons per cubic meter of the wire is:",
        "options": opt(r"$1.25\times10^{28}\text{ m}^{-3}$", r"$2\times10^{25}\text{ m}^{-3}$", r"$6.25\times10^{27}\text{ m}^{-3}$", r"$1\times10^{23}\text{ m}^{-3}$"),
        "correct_option": "A",
        "explanation1": r"Use $I=neAv_d$. Thus $n=\frac{I}{eAv_d}=\frac{10}{(1.6\times10^{-19})(5\times10^{-6})(10^{-3})}=1.25\times10^{28}\text{ m}^{-3}$.",
        "explanation2": r"Substituting current, area, electron charge, and drift speed into $I=neAv_d$ gives $n=1.25\times10^{28}\text{ m}^{-3}$.",
    },
    "sir-zohaib-081-015": {
        "question_text": "In a balanced Wheatstone bridge, is the balance affected if the positions of the cell and galvanometer are interchanged?",
        "options": opt("No", "Yes", "Sometimes yes, sometimes no", "Only if the resistances are unequal"),
        "correct_option": "A",
        "explanation1": "In a balanced Wheatstone bridge, interchanging the cell and galvanometer does not affect the balance condition.",
        "explanation2": "The balance depends on the ratio of resistances in the four arms, not on whether the cell and galvanometer positions are interchanged.",
    },
    "sir-zohaib-087-020": {
        "question_text": r"What is the ratio of the energy of a photon of wavelength $4\times10^{-8}\text{ m}$ to that of an X-ray photon of wavelength $2\times10^{-10}\text{ m}$?",
        "options": opt(r"$5\times10^{-3}$", r"$5\times10^{-2}$", r"$2\times10^{2}$", r"$2\times10^{-4}$"),
        "correct_option": "A",
        "explanation1": r"Since $E\propto\frac{1}{\lambda}$, $\frac{E_1}{E_2}=\frac{\lambda_2}{\lambda_1}=\frac{2\times10^{-10}}{4\times10^{-8}}=5\times10^{-3}$.",
        "explanation2": r"Photon energy is inversely proportional to wavelength. The required ratio is therefore $5\times10^{-3}$.",
    },
    "sir-zohaib-088-012": {
        "question_text": r"What is the frequency of a photon produced when an electron of kinetic energy $20\text{ keV}$ is brought to rest in a collision with a heavy nucleus?",
        "options": opt(r"$4.8\times10^{18}\text{ Hz}$", r"$3\times10^{15}\text{ Hz}$", r"$3\times10^{12}\text{ Hz}$", r"$3\times10^{19}\text{ Hz}$"),
        "correct_option": "A",
        "explanation1": r"The photon gets energy $E=20\text{ keV}=3.2\times10^{-15}\text{ J}$. Using $f=\frac{E}{h}$ gives $f=\frac{3.2\times10^{-15}}{6.626\times10^{-34}}\approx4.8\times10^{18}\text{ Hz}$.",
        "explanation2": r"Convert $20\text{ keV}$ to joules first, then divide by Planck's constant. The frequency comes out to about $4.8\times10^{18}\text{ Hz}$.",
    },
    "sir-zohaib-089-008": {
        "question_text": "Wave theory of light cannot fully explain the photoelectric effect because the maximum kinetic energy of emitted electrons:",
        "options": opt("Increases with intensity only", "Is independent of intensity and depends on frequency", "Is the same for all metals", "Exists even below threshold frequency"),
        "correct_option": "B",
        "explanation1": "Photoelectric experiments show that the maximum kinetic energy depends on the frequency of incident light, not on its intensity.",
        "explanation2": "Wave theory predicts energy delivery through intensity, but photoelectric observations show that electron energy is set by frequency.",
    },
    "sir-zohaib-091-004": {
        "question_text": r"What is the frequency of a photon produced when an electron of kinetic energy $20\text{ keV}$ is brought to rest in a collision with a heavy nucleus?",
        "options": opt(r"$4.8\times10^{18}\text{ Hz}$", r"$3\times10^{15}\text{ Hz}$", r"$3\times10^{12}\text{ Hz}$", r"$3\times10^{19}\text{ Hz}$"),
        "correct_option": "A",
        "explanation1": r"$20\text{ keV}=3.2\times10^{-15}\text{ J}$. Therefore $f=\frac{E}{h}\approx\frac{3.2\times10^{-15}}{6.626\times10^{-34}}=4.8\times10^{18}\text{ Hz}$.",
        "explanation2": r"The electron's kinetic energy is converted to photon energy. Dividing by Planck's constant gives a frequency of about $4.8\times10^{18}\text{ Hz}$.",
    },
    "sir-zohaib-094-005": {
        "question_text": r"Find the minimum uncertainty in the momentum of an electron if it is confined to a region equal to the diameter of a hydrogen atom ($\Delta x\approx1.0\times10^{-10}\text{ m}$).",
        "options": opt(r"$5.3\times10^{-25}\text{ kg·m/s}$", r"$1.05\times10^{-24}\text{ kg·m/s}$", r"$1.05\times10^{-34}\text{ kg·m/s}$", r"$1.04\times10^{-19}\text{ kg·m/s}$"),
        "correct_option": "A",
        "explanation1": r"From Heisenberg's principle, $\Delta x\Delta p\ge\frac{\hbar}{2}$. So $\Delta p\ge\frac{\hbar}{2\Delta x}\approx\frac{1.055\times10^{-34}}{2\times10^{-10}}=5.3\times10^{-25}\text{ kg·m/s}$.",
        "explanation2": r"Using the diameter of the hydrogen atom as the position uncertainty gives a momentum uncertainty of the order of $10^{-25}\text{ kg·m/s}$, specifically about $5.3\times10^{-25}\text{ kg·m/s}$.",
    },
    "sir-zohaib-094-006": {
        "question_text": r"Determine the minimum uncertainty in the position of a particle of mass $5\text{ g}$ moving with speed $2\text{ m/s}$ if its momentum can be measured to an accuracy of 1 part in 1000.",
        "options": opt(r"$5.3\times10^{-30}\text{ m}$", r"$5.3\times10^{-29}\text{ m}$", r"$1.05\times10^{-30}\text{ m}$", r"$1.05\times10^{-34}\text{ m}$"),
        "correct_option": "A",
        "explanation1": r"The momentum is $p=mv=0.005\times2=0.01\text{ kg·m/s}$. So $\Delta p=10^{-3}p=10^{-5}\text{ kg·m/s}$. Then $\Delta x\ge\frac{\hbar}{2\Delta p}\approx5.3\times10^{-30}\text{ m}$.",
        "explanation2": r"First find the momentum uncertainty from the stated accuracy, then apply Heisenberg's uncertainty relation. This gives about $5.3\times10^{-30}\text{ m}$.",
    },
    "sir-zohaib-097-005": {
        "question_text": r"If the half-life of a radioactive substance is $20\text{ minutes}$, then the percentage decay in $1\text{ hour}$ is:",
        "options": opt(r"$75\%$", r"$81.25\%$", r"$87.5\%$", r"$93.75\%$"),
        "correct_option": "C",
        "explanation1": r"In $1\text{ hour}$, there are $3$ half-lives. The remaining fraction is $\left(\frac{1}{2}\right)^3=\frac{1}{8}=12.5\%$. So the decay is $100\%-12.5\%=87.5\%$.",
        "explanation2": r"After three half-lives, only one-eighth remains undecayed. Therefore the decayed percentage is $87.5\%$.",
    },
    "sir-zohaib-101-002": {
        "question_text": r"The half-life of radium is $1600$ years. If $160\text{ g}$ of radium is initially present, how much will remain undecayed after $80000$ years?",
        "options": opt(r"$160\text{ g}$", r"$80\text{ g}$", r"$5\text{ g}$", r"$1.42\times10^{-13}\text{ g}$"),
        "correct_option": "D",
        "explanation1": r"The number of half-lives is $\frac{80000}{1600}=50$. Remaining mass $=160\left(\frac{1}{2}\right)^{50}\approx1.42\times10^{-13}\text{ g}$.",
        "explanation2": r"After 50 half-lives, the original mass becomes extremely small: $160/2^{50}\approx1.42\times10^{-13}\text{ g}$.",
    },
    "sir-zohaib-101-003": {
        "question_text": r"The wavelength of the first line of the Balmer series is:",
        "options": opt(r"$\frac{36}{5R}$", r"$\frac{4}{3R}$", r"$\frac{9}{5R}$", r"$\frac{5}{9R}$"),
        "correct_option": "A",
        "explanation1": r"For the first Balmer line, the transition is $n=3\to2$. So $\frac{1}{\lambda}=R\left(\frac{1}{2^2}-\frac{1}{3^2}\right)=R\left(\frac{1}{4}-\frac{1}{9}\right)=\frac{5R}{36}$. Hence $\lambda=\frac{36}{5R}$.",
        "explanation2": r"The first Balmer line comes from the $3\to2$ transition, which gives $\lambda=\frac{36}{5R}$ after using the Rydberg formula.",
    },
    "sir-zohaib-102-006": {
        "question_text": r"The half-life of a radioactive substance is $6.93\text{ s}$. Calculate its decay constant.",
        "options": opt(r"$0.1\text{ s}^{-1}$", r"$0.231\text{ s}^{-1}$", r"$0.693\text{ s}^{-1}$", r"$2.31\text{ s}^{-1}$"),
        "correct_option": "A",
        "explanation1": r"Decay constant is $\lambda=\frac{0.693}{T_{1/2}}=\frac{0.693}{6.93}=0.1\text{ s}^{-1}$.",
        "explanation2": r"Using the standard relation $\lambda=0.693/T_{1/2}$ gives $0.1\text{ s}^{-1}$.",
    },
}


def as_book_options(options, correct):
    return [{"key": o["key"], "text": o["text"], "isCorrect": o["key"] == correct} for o in options]


def apply_repairs():
    enriched = json.loads(ENRICHED_PATH.read_text())
    records = enriched["records"]
    record_index = {q["id"]: q for q in records}

    book = json.loads(BOOK_PATH.read_text())
    book_index = {}
    for chapter in book["chapters"]:
        for question in chapter["questions"]:
            book_index[question["sourceId"]] = question

    repaired = []
    for qid, fix in FIXES.items():
        record = record_index[qid]
        question = book_index[qid]

        record["question_text"] = fix["question_text"]
        record["options"] = fix["options"]
        record["correct_option"] = fix["correct_option"]
        record["needs_review"] = False
        record["review_reason"] = "manual-repair-2026-04-07"
        record["explanation1"] = fix["explanation1"]
        record["explanation2"] = fix["explanation2"]
        record["latex_review_needed"] = False

        question["questionText"] = fix["question_text"]
        question["explanation1"] = fix["explanation1"]
        question["explanation2"] = fix["explanation2"]
        question["options"] = as_book_options(fix["options"], fix["correct_option"])
        if "repaired-manually" not in question["tags"]:
            question["tags"].append("repaired-manually")
        if "excluded-critical" in question["tags"]:
            question["tags"].remove("excluded-critical")

        repaired.append(qid)

    ENRICHED_PATH.write_text(json.dumps(enriched, indent=2) + "\n")
    BOOK_PATH.write_text(json.dumps(book, indent=2) + "\n")

    publishable = json.loads(BOOK_PATH.read_text())
    excluded = []
    for chapter in publishable["chapters"]:
        chapter["questions"] = [
            q for q in chapter["questions"] if q["sourceId"] not in UNSALVAGEABLE
        ]
        excluded.extend(q["sourceId"] for q in chapter["questions"] if q["sourceId"] in UNSALVAGEABLE)
    PUBLISHABLE_PATH.write_text(json.dumps(publishable, indent=2) + "\n")

    build_report = json.loads(BUILD_REPORT_PATH.read_text())
    build_report["manualExcludedRepairApplied"] = True
    build_report["manualRepairedQuestionCount"] = len(repaired)
    build_report["remainingExcludedQuestionIds"] = sorted(UNSALVAGEABLE)
    build_report["publishableQuestionCount"] = sum(len(ch["questions"]) for ch in publishable["chapters"])
    build_report["publishableExcludedCount"] = len(UNSALVAGEABLE)
    BUILD_REPORT_PATH.write_text(json.dumps(build_report, indent=2) + "\n")

    validation_report = json.loads(VALIDATION_FIXES_PATH.read_text())
    validation_report["manualRepairedQuestionIds"] = repaired
    validation_report["remainingExcludedQuestionIds"] = sorted(UNSALVAGEABLE)
    validation_report["publishableQuestionCount"] = sum(len(ch["questions"]) for ch in publishable["chapters"])
    validation_report["publishableExcludedCount"] = len(UNSALVAGEABLE)
    VALIDATION_FIXES_PATH.write_text(json.dumps(validation_report, indent=2) + "\n")

    REPAIR_REPORT_PATH.write_text(
        json.dumps(
            {
                "manuallyRepairedQuestionCount": len(repaired),
                "manuallyRepairedQuestionIds": repaired,
                "remainingUnsalvageableCount": len(UNSALVAGEABLE),
                "remainingUnsalvageable": UNSALVAGEABLE,
            },
            indent=2,
        )
        + "\n"
    )


if __name__ == "__main__":
    apply_repairs()
