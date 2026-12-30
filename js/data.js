export const UI_TEXT = {
  en: {
    subtitle: "Interactive 3D Electrical Engineering Lab",
    all: "All",
    beginner: "Beginner",
    intermediate: "Intermediate",
    navLab: "3D Lab",
    navTools: "Tools",
    searchPlaceholder: "Search laws...",
    favoritesOnly: "Favorites",
    progressLabel: "Progress",
    modulesTitle: "FUNDAMENTAL LAWS",
    author: "Built by <strong>Bilal Lamzaouak</strong>",
    orbitHint: "Drag to rotate • Scroll to zoom • R: Reset • Space: Pause",
    resetCam: "Reset View",
    resetExp: "Reset Values",
    exportCsv: "Export CSV",
    fullscreen: "Fullscreen",
    pause: "Pause",
    resume: "Resume",
    tabControls: "Lab & Graph",
    tabLearn: "Learn",
    tabQuiz: "Quiz",
    chartTitle: "LIVE ENGINEERING GRAPH",
    quizTitle: "QUICK CHECK",
    resultsTitle: "LIVE MEASUREMENTS",
    tipTitle: "Practical Note",
    summaryTitle: "CONCEPT & PHYSICS",
    analogyTitle: "INTUITIVE ANALOGY",
    modelTitle: "MODEL ASSUMPTIONS",
    experimentTitle: "GUIDED EXPERIMENT",
    exampleTitle: "WORKED EXAMPLE",
    mistakesTitle: "COMMON MISTAKES",
    formulasTitle: "KEY FORMULAS",
    variablesTitle: "VARIABLES & SI UNITS",
    toolsHeading: "Engineering Calculators",
    toolsSub: "Validated electrical engineering utilities with step-by-step formulas and copy support.",
    copyBtn: "Copy",
    copiedBtn: "Copied!",
  },
  fr: {
    subtitle: "Laboratoire 3D de Génie Électrique",
    all: "Tous",
    beginner: "Débutant",
    intermediate: "Intermédiaire",
    navLab: "Labo 3D",
    navTools: "Outils",
    searchPlaceholder: "Rechercher une loi...",
    favoritesOnly: "Favoris",
    progressLabel: "Progression",
    modulesTitle: "LOIS FONDAMENTALES",
    author: "Réalisé par <strong>Bilal Lamzaouak</strong>",
    orbitHint: "Glisser : tourner • Molette : zoom • R : caméra • Espace : pause",
    resetCam: "Réinitialiser",
    resetExp: "Valeurs init.",
    exportCsv: "Exporter CSV",
    fullscreen: "Plein écran",
    pause: "Pause",
    resume: "Reprendre",
    tabControls: "Labo & Graphe",
    tabLearn: "Comprendre",
    tabQuiz: "Quiz",
    chartTitle: "GRAPHE D'INGÉNIERIE EN DIRECT",
    quizTitle: "TEST RAPIDE",
    resultsTitle: "MESURES EN DIRECT",
    tipTitle: "Note pratique",
    summaryTitle: "CONCEPT & PHYSIQUE",
    analogyTitle: "ANALOGIE INTUITIVE",
    modelTitle: "HYPOTHÈSES DU MODÈLE",
    experimentTitle: "EXPÉRIENCE GUIDÉE",
    exampleTitle: "EXEMPLE NUMÉRIQUE",
    mistakesTitle: "ERREURS FRÉQUENTES",
    formulasTitle: "FORMULES CLÉS",
    variablesTitle: "GRANDEURS & UNITÉS SI",
    toolsHeading: "Calculateurs d'ingénierie",
    toolsSub: "Outils de calcul électrique validés avec formules détaillées et copie rapide.",
    copyBtn: "Copier",
    copiedBtn: "Copié !",
  }
};

export const MODULES = [
  {
    id: "ohm",
    num: "01",
    level: "beginner",
    formula: "V = R × I",
    title: { en: "Ohm's Law", fr: "Loi d'Ohm" },
    summary: {
      en: "Ohm's Law states that the current flowing through a conductor between two points is directly proportional to the voltage across the two points and inversely proportional to the resistance.",
      fr: "La loi d'Ohm indique que le courant traversant un conducteur est proportionnel à la tension à ses bornes et inversement proportionnel à sa résistance."
    },
    analogy: {
      en: "Think of a water hose: Voltage (V) is water pressure, Current (I) is water flow rate, and Resistance (R) is how narrow the hose is. Higher pressure or a wider hose means more flow!",
      fr: "Imaginez un tuyau d'arrosage : la tension (V) est la pression de l'eau, le courant (I) est le débit, et la résistance (R) est le rétrécissement du tuyau."
    },
    formulas: ["V = R × I", "I = V / R", "R = V / I", "P = V × I = R × I²"],
    variables: [
      { sym: "V", en: "Voltage (Volt, V)", fr: "Tension (Volt, V)" },
      { sym: "I", en: "Current (Ampere, A)", fr: "Courant (Ampère, A)" },
      { sym: "R", en: "Resistance (Ohm, Ω)", fr: "Résistance (Ohm, Ω)" },
      { sym: "P", en: "Dissipated Power (Watt, W)", fr: "Puissance dissipée (Watt, W)" }
    ],
    tip: {
      en: "Watch the 3D resistor glow orange/red as dissipated power (P = R·I²) increases. In real circuits, always pick a resistor rated above the calculated wattage.",
      fr: "Observez la résistance 3D rougir quand la puissance dissipée (P = R·I²) augmente. En pratique, choisissez toujours une résistance de puissance supérieure au calcul."
    },
    sliders: [
      { key: "V", min: 0, max: 240, step: 1, default: 24, unit: "V", en: "Voltage (V)", fr: "Tension (V)" },
      { key: "R", min: 2, max: 100, step: 1, default: 12, unit: "Ω", en: "Resistance (R)", fr: "Résistance (R)" }
    ],
    compute(p) {
      const I = p.R > 0 ? p.V / p.R : 0;
      const P = p.V * I;
      return {
        I, P, V: p.V, R: p.R,
        readouts: [
          { label: "I", value: `${I.toFixed(2)} A` },
          { label: "P", value: `${P.toFixed(1)} W` }
        ],
        results: [
          { label: { en: "Current (I)", fr: "Courant (I)" }, value: `${I.toFixed(2)} A`, tone: "accent" },
          { label: { en: "Power (P)", fr: "Puissance (P)" }, value: `${P.toFixed(1)} W`, tone: P > 200 ? "warn" : "" },
          { label: { en: "Conductance (G)", fr: "Conductance (G)" }, value: `${(1 / p.R).toFixed(3)} S`, tone: "" },
          { label: { en: "Resistance", fr: "Résistance" }, value: `${p.R.toFixed(0)} Ω`, tone: "" }
        ]
      };
    }
  },
  {
    id: "power",
    num: "02",
    level: "beginner",
    formula: "P = V × I",
    title: { en: "Power & Energy", fr: "Puissance & Énergie" },
    summary: {
      en: "Electrical power (P) is the rate at which energy is used or produced. Electrical energy (E) is power multiplied by time — this is what your electricity bill measures in kWh.",
      fr: "La puissance électrique (P) est la vitesse de consommation de l'énergie. L'énergie (E) est la puissance multipliée par le temps — c'est ce que votre compteur facture en kWh."
    },
    analogy: {
      en: "Power (W) is how fast a car is driving (speed). Energy (kWh) is the total distance traveled after driving for a certain number of hours.",
      fr: "La puissance (W) est comme la vitesse d'une voiture. L'énergie (kWh) est la distance totale parcourue après un certain nombre d'heures."
    },
    formulas: ["P = V × I", "E = P × t", "Cost = E(kWh) × Tariff"],
    variables: [
      { sym: "P", en: "Power (Watt, W)", fr: "Puissance (Watt, W)" },
      { sym: "E", en: "Energy (kWh)", fr: "Énergie (kWh)" },
      { sym: "t", en: "Duration (hours, h)", fr: "Durée (heures, h)" },
      { sym: "I", en: "Current (Ampere, A)", fr: "Courant (Ampère, A)" }
    ],
    tip: {
      en: "The 3D meter disc spins faster as power rises! A 2000 W heater running for 1 hour consumes 2 kWh — the same as a 100 W lamp running for 20 hours.",
      fr: "Le disque du compteur 3D tourne plus vite quand la puissance augmente ! Un chauffage de 2000 W pendant 1 h consomme 2 kWh, autant qu'une lampe de 100 W pendant 20 h."
    },
    sliders: [
      { key: "V", min: 12, max: 240, step: 1, default: 220, unit: "V", en: "Voltage (V)", fr: "Tension (V)" },
      { key: "I", min: 0.2, max: 20, step: 0.2, default: 5, unit: "A", en: "Current (I)", fr: "Courant (I)" },
      { key: "t", min: 0.5, max: 24, step: 0.5, default: 4, unit: "h/d", en: "Daily Usage (h)", fr: "Durée / jour (h)" },
      { key: "rate", min: 0.5, max: 3, step: 0.1, default: 1.2, unit: "DH", en: "Price / kWh", fr: "Tarif / kWh" }
    ],
    compute(p) {
      const P = p.V * p.I;
      const Eday = (P * p.t) / 1000;
      const Emonth = Eday * 30;
      const costMonth = Emonth * p.rate;
      return {
        P, Eday, Emonth, V: p.V, I: p.I,
        readouts: [
          { label: "P", value: `${P.toFixed(0)} W` },
          { label: "E/day", value: `${Eday.toFixed(2)} kWh` }
        ],
        results: [
          { label: { en: "Active Power", fr: "Puissance" }, value: `${P.toFixed(0)} W`, tone: "accent" },
          { label: { en: "Daily Energy", fr: "Énergie / jour" }, value: `${Eday.toFixed(2)} kWh`, tone: "" },
          { label: { en: "Monthly (30d)", fr: "Énergie / mois" }, value: `${Emonth.toFixed(1)} kWh`, tone: "" },
          { label: { en: "Est. Monthly Cost", fr: "Coût mensuel" }, value: `${costMonth.toFixed(1)} DH`, tone: "warn" }
        ]
      };
    }
  },
  {
    id: "kirchhoff",
    num: "03",
    level: "beginner",
    formula: "ΣI_in = ΣI_out",
    title: { en: "Kirchhoff's Laws", fr: "Lois de Kirchhoff" },
    modes: [
      { id: "kcl", en: "KCL (Currents)", fr: "Loi des Nœuds" },
      { id: "kvl", en: "KVL (Voltages)", fr: "Loi des Mailles" }
    ],
    summary: {
      en: "KCL (Current Law): total current entering a node equals total current leaving it. KVL (Voltage Law): the sum of voltage drops around any closed loop equals the source voltage.",
      fr: "Loi des nœuds (KCL) : la somme des courants entrants égale la somme des courants sortants. Loi des mailles (KVL) : la somme des tensions dans une maille fermée est nulle."
    },
    analogy: {
      en: "KCL is like a road fork: if 10 cars enter per minute and 6 go left, 4 must go right. KVL is like a roller coaster: the height gained at the lift equals all the drops back to start.",
      fr: "KCL est comme un carrefour : si 10 voitures entrent et 6 partent à gauche, 4 vont à droite. KVL est comme un circuit de montagne russe : la montée égale la somme des descentes."
    },
    formulas: ["KCL: I_total = I₁ + I₂", "KVL: V_s = V₁ + V₂", "ΣV_loop = 0"],
    variables: [
      { sym: "I₁, I₂", en: "Branch currents (A)", fr: "Courants de branches (A)" },
      { sym: "V_s", en: "Source voltage (V)", fr: "Tension source (V)" },
      { sym: "V₁, V₂", en: "Voltage drops (V)", fr: "Chutes de tension (V)" }
    ],
    tip: {
      en: "Switch between KCL and KVL modes above to watch electron streams split at the node or compare glowing voltage-drop pillars.",
      fr: "Basculez entre Loi des Nœuds et Loi des Mailles pour voir le courant se diviser ou comparer les piliers de chute de tension."
    },
    sliders: [
      { key: "V", min: 5, max: 120, step: 1, default: 24, unit: "V", en: "Source Voltage (V)", fr: "Tension source (V)" },
      { key: "R1", min: 2, max: 60, step: 1, default: 12, unit: "Ω", en: "Resistor R₁", fr: "Résistance R₁" },
      { key: "R2", min: 2, max: 60, step: 1, default: 24, unit: "Ω", en: "Resistor R₂", fr: "Résistance R₂" }
    ],
    compute(p, mode) {
      if (mode === "kvl") {
        const Req = p.R1 + p.R2;
        const I = p.V / Req;
        const V1 = I * p.R1;
        const V2 = I * p.R2;
        return {
          mode, V: p.V, V1, V2, I, R1: p.R1, R2: p.R2,
          readouts: [
            { label: "V₁", value: `${V1.toFixed(1)} V` },
            { label: "V₂", value: `${V2.toFixed(1)} V` }
          ],
          results: [
            { label: { en: "Source (Vs)", fr: "Source (Vs)" }, value: `${p.V.toFixed(1)} V`, tone: "accent" },
            { label: { en: "Drop V₁", fr: "Chute V₁" }, value: `${V1.toFixed(1)} V`, tone: "" },
            { label: { en: "Drop V₂", fr: "Chute V₂" }, value: `${V2.toFixed(1)} V`, tone: "" },
            { label: { en: "Loop Check", fr: "V₁ + V₂" }, value: `${(V1 + V2).toFixed(1)} V`, tone: "warn" }
          ]
        };
      } else {
        const I1 = p.V / p.R1;
        const I2 = p.V / p.R2;
        const Itot = I1 + I2;
        return {
          mode: "kcl", V: p.V, I1, I2, Itot, R1: p.R1, R2: p.R2,
          readouts: [
            { label: "I₁", value: `${I1.toFixed(2)} A` },
            { label: "I₂", value: `${I2.toFixed(2)} A` },
            { label: "I_tot", value: `${Itot.toFixed(2)} A` }
          ],
          results: [
            { label: { en: "Total Current", fr: "Courant total" }, value: `${Itot.toFixed(2)} A`, tone: "accent" },
            { label: { en: "Branch I₁", fr: "Branche I₁" }, value: `${I1.toFixed(2)} A`, tone: "" },
            { label: { en: "Branch I₂", fr: "Branche I₂" }, value: `${I2.toFixed(2)} A`, tone: "" },
            { label: { en: "Node Balance", fr: "I₁ + I₂" }, value: `${(I1 + I2).toFixed(2)} A`, tone: "warn" }
          ]
        };
      }
    }
  },
  {
    id: "series_parallel",
    num: "04",
    level: "beginner",
    formula: "R_eq",
    title: { en: "Series & Parallel", fr: "Série & Parallèle" },
    modes: [
      { id: "series", en: "Series", fr: "Série" },
      { id: "parallel", en: "Parallel", fr: "Parallèle" }
    ],
    summary: {
      en: "In Series, components share the same current and resistances add up. In Parallel, components share the same voltage and the equivalent resistance is always smaller than the smallest branch.",
      fr: "En série, le courant est identique et les résistances s'additionnent. En parallèle, la tension est identique et la résistance équivalente est toujours inférieure à la plus petite branche."
    },
    analogy: {
      en: "Series is like two narrow gates one after another (harder to pass). Parallel is like opening two doors side by side (easier to pass, more total flow).",
      fr: "En série, c'est deux passages étroits l'un après l'autre. En parallèle, c'est deux portes côte à côte : le passage est plus facile."
    },
    formulas: ["Series: R_eq = R₁ + R₂", "Parallel: 1/R_eq = 1/R₁ + 1/R₂", "Parallel: R_eq = (R₁×R₂)/(R₁+R₂)"],
    variables: [
      { sym: "R_eq", en: "Equivalent Resistance (Ω)", fr: "Résistance équivalente (Ω)" },
      { sym: "R₁, R₂", en: "Individual Resistors (Ω)", fr: "Résistances (Ω)" },
      { sym: "I_tot", en: "Total Circuit Current (A)", fr: "Courant total (A)" }
    ],
    tip: {
      en: "Household sockets are wired in parallel so every appliance receives the full 220 V and can turn on or off independently.",
      fr: "Les prises d'une maison sont câblées en parallèle afin que chaque appareil reçoive 220 V et fonctionne indépendamment."
    },
    sliders: [
      { key: "V", min: 6, max: 120, step: 1, default: 24, unit: "V", en: "Voltage (V)", fr: "Tension (V)" },
      { key: "R1", min: 2, max: 80, step: 1, default: 10, unit: "Ω", en: "Load R₁", fr: "Charge R₁" },
      { key: "R2", min: 2, max: 80, step: 1, default: 20, unit: "Ω", en: "Load R₂", fr: "Charge R₂" }
    ],
    compute(p, mode) {
      if (mode === "parallel") {
        const Req = (p.R1 * p.R2) / (p.R1 + p.R2);
        const I1 = p.V / p.R1;
        const I2 = p.V / p.R2;
        const Itot = I1 + I2;
        const Ptot = p.V * Itot;
        return {
          mode, Req, I1, I2, Itot, V1: p.V, V2: p.V, Ptot,
          readouts: [
            { label: "R_eq", value: `${Req.toFixed(1)} Ω` },
            { label: "I_tot", value: `${Itot.toFixed(2)} A` }
          ],
          results: [
            { label: { en: "Equivalent R_eq", fr: "R_eq" }, value: `${Req.toFixed(2)} Ω`, tone: "accent" },
            { label: { en: "Total Current", fr: "Courant total" }, value: `${Itot.toFixed(2)} A`, tone: "" },
            { label: { en: "P_total", fr: "Puissance tot." }, value: `${Ptot.toFixed(1)} W`, tone: "warn" },
            { label: { en: "I₁ / I₂", fr: "I₁ / I₂" }, value: `${I1.toFixed(1)} / ${I2.toFixed(1)} A`, tone: "" }
          ]
        };
      } else {
        const Req = p.R1 + p.R2;
        const Itot = p.V / Req;
        const V1 = Itot * p.R1;
        const V2 = Itot * p.R2;
        const Ptot = p.V * Itot;
        return {
          mode: "series", Req, I1: Itot, I2: Itot, Itot, V1, V2, Ptot,
          readouts: [
            { label: "R_eq", value: `${Req.toFixed(1)} Ω` },
            { label: "I", value: `${Itot.toFixed(2)} A` }
          ],
          results: [
            { label: { en: "Equivalent R_eq", fr: "R_eq" }, value: `${Req.toFixed(2)} Ω`, tone: "accent" },
            { label: { en: "Shared Current", fr: "Courant commun" }, value: `${Itot.toFixed(2)} A`, tone: "" },
            { label: { en: "P_total", fr: "Puissance tot." }, value: `${Ptot.toFixed(1)} W`, tone: "warn" },
            { label: { en: "V₁ / V₂", fr: "V₁ / V₂" }, value: `${V1.toFixed(1)} / ${V2.toFixed(1)} V`, tone: "" }
          ]
        };
      }
    }
  },
  {
    id: "ac_power",
    num: "05",
    level: "intermediate",
    formula: "S² = P² + Q²",
    title: { en: "AC Power Triangle", fr: "Triangle des puissances AC" },
    summary: {
      en: "In AC circuits with inductive loads (motors, transformers), current lags behind voltage by phase angle φ. This splits Apparent Power (S) into useful Active Power (P) and Reactive Power (Q).",
      fr: "En alternatif avec des charges inductives (moteurs, transformateurs), le courant est déphasé d'un angle φ par rapport à la tension. La puissance apparente (S) se décompose en active (P) et réactive (Q)."
    },
    analogy: {
      en: "Think of a glass of soda with foam: the liquid is Active Power (P — useful work), the foam is Reactive Power (Q — needed for magnetic fields), and the whole glass is Apparent Power (S).",
      fr: "Imaginez un verre de boisson avec de la mousse : le liquide est la puissance active (P, utile), la mousse est le réactif (Q), et le verre entier est la puissance apparente (S)."
    },
    formulas: ["S = V × I (VA)", "P = S × cos(φ) (W)", "Q = S × sin(φ) (VAR)", "cos(φ) = P / S"],
    variables: [
      { sym: "P", en: "Active Power (W)", fr: "Puissance active (W)" },
      { sym: "Q", en: "Reactive Power (VAR)", fr: "Puissance réactive (VAR)" },
      { sym: "S", en: "Apparent Power (VA)", fr: "Puissance apparente (VA)" },
      { sym: "cos φ", en: "Power Factor (0–1)", fr: "Facteur de puissance" }
    ],
    tip: {
      en: "Utilities penalize factories when cos φ drops below 0.85–0.90. Adding capacitor banks reduces Q and brings φ closer to 0°!",
      fr: "Un facteur de puissance faible (< 0,85) entraîne des pénalités industrielles. Ajouter des condensateurs compense Q et réduit le déphasage φ !"
    },
    sliders: [
      { key: "V", min: 110, max: 400, step: 10, default: 230, unit: "V", en: "RMS Voltage (V)", fr: "Tension efficace (V)" },
      { key: "I", min: 1, max: 50, step: 1, default: 12, unit: "A", en: "RMS Current (I)", fr: "Courant efficace (I)" },
      { key: "phi", min: 0, max: 85, step: 1, default: 35, unit: "°", en: "Phase Angle (φ)", fr: "Déphasage (φ)" }
    ],
    compute(p) {
      const rad = (p.phi * Math.PI) / 180;
      const cosPhi = Math.cos(rad);
      const S = p.V * p.I;
      const P = S * cosPhi;
      const Q = S * Math.sin(rad);
      return {
        V: p.V, I: p.I, phi: p.phi, rad, cosPhi, S, P, Q,
        readouts: [
          { label: "cos φ", value: cosPhi.toFixed(2) },
          { label: "P", value: `${(P / 1000).toFixed(2)} kW` },
          { label: "Q", value: `${(Q / 1000).toFixed(2)} kVAR` }
        ],
        results: [
          { label: { en: "Active (P)", fr: "Active (P)" }, value: `${P.toFixed(0)} W`, tone: "" },
          { label: { en: "Reactive (Q)", fr: "Réactive (Q)" }, value: `${Q.toFixed(0)} VAR`, tone: "warn" },
          { label: { en: "Apparent (S)", fr: "Apparente (S)" }, value: `${S.toFixed(0)} VA`, tone: "accent" },
          { label: { en: "Power Factor", fr: "Facteur cos φ" }, value: cosPhi.toFixed(3), tone: cosPhi < 0.8 ? "warn" : "" }
        ]
      };
    }
  },
  {
    id: "faraday",
    num: "06",
    level: "intermediate",
    formula: "X_L = 2πfL",
    title: { en: "Magnetism & Induction", fr: "Magnétisme & Induction" },
    summary: {
      en: "Current flowing through a coil generates a magnetic field. In AC, the changing magnetic flux induces a counter-voltage (Faraday's Law) that opposes rapid changes in current: inductive reactance X_L.",
      fr: "Un courant traversant une bobine crée un champ magnétique. En alternatif, la variation de flux induit une tension (loi de Faraday) qui s'oppose aux variations rapides du courant : la réactance X_L."
    },
    analogy: {
      en: "Inductance is like inertia in a heavy flywheel: it takes effort to start spinning, and once moving it resists stopping suddenly.",
      fr: "L'inductance agit comme l'inertie d'un volant d'inertie lourd : difficile à lancer, et difficile à arrêter brusquement."
    },
    formulas: ["X_L = 2 × π × f × L", "e = -N × (dΦ / dt)", "L ∝ N² × A / l"],
    variables: [
      { sym: "X_L", en: "Inductive Reactance (Ω)", fr: "Réactance inductive (Ω)" },
      { sym: "f", en: "Frequency (Hz)", fr: "Fréquence (Hz)" },
      { sym: "L", en: "Inductance (mH / H)", fr: "Inductance (mH / H)" },
      { sym: "N", en: "Coil Turns", fr: "Nombre de spires" }
    ],
    tip: {
      en: "Higher frequency or more coil turns strongly increases inductive reactance (X_L) and strengthens the pulsing 3D magnetic flux rings.",
      fr: "Une fréquence ou un nombre de spires plus élevé augmente fortement X_L et l'intensité du champ magnétique pulsant."
    },
    sliders: [
      { key: "N", min: 5, max: 30, step: 1, default: 12, unit: "turns", en: "Coil Turns (N)", fr: "Spires (N)" },
      { key: "I", min: 0.5, max: 15, step: 0.5, default: 5, unit: "A", en: "Current (I)", fr: "Courant (I)" },
      { key: "f", min: 5, max: 120, step: 1, default: 50, unit: "Hz", en: "Frequency (f)", fr: "Fréquence (f)" }
    ],
    compute(p) {
      // Explicit finite-solenoid physics model: L = mu0 * mur * N^2 * A / l
      const mu0 = 4 * Math.PI * 1e-7;
      const mur = 200; // laminated silicon-steel effective core permeability
      const lengthM = 0.12; // 12 cm coil length
      const radiusM = 0.02; // 2 cm core radius
      const areaM2 = Math.PI * radiusM * radiusM;
      const L = (mu0 * mur * p.N * p.N * areaM2) / lengthM;
      const L_mH = L * 1000;
      const XL = 2 * Math.PI * p.f * L;
      const V_L = XL * p.I; // Steady-state sinusoidal reactive voltage magnitude
      return {
        N: p.N, I: p.I, f: p.f, L_mH, XL, V_ind: V_L, mur, lengthM,
        readouts: [
          { label: "L", value: `${L_mH.toFixed(2)} mH` },
          { label: "X_L", value: `${XL.toFixed(1)} Ω` }
        ],
        results: [
          { label: { en: "Inductance (L)", fr: "Inductance (L)" }, value: `${L_mH.toFixed(2)} mH`, tone: "accent" },
          { label: { en: "Reactance (X_L)", fr: "Réactance (X_L)" }, value: `${XL.toFixed(1)} Ω`, tone: "" },
          { label: { en: "Inductive Drop V_L", fr: "Chute V_L (RMS)" }, value: `${V_L.toFixed(1)} V`, tone: "warn" },
          { label: { en: "MMF (N × I)", fr: "F.M.M. (N × I)" }, value: `${(p.N * p.I).toFixed(0)} A·t`, tone: "" }
        ]
      };
    }
  },
  {
    id: "voltage_divider",
    num: "07",
    level: "beginner",
    formula: "V_out = V_in·R₂/(R₁+R₂)",
    title: { en: "Voltage Divider", fr: "Pont diviseur de tension" },
    summary: {
      en: "A voltage divider uses two resistors in series to step a higher input voltage (V_in) down to a smaller, predictable output voltage (V_out). This is essential for protecting 3.3 V microcontrollers like ESP32!",
      fr: "Un pont diviseur utilise deux résistances en série pour abaisser une tension d'entrée (V_in) vers une tension de sortie (V_out) plus faible — indispensable pour protéger les entrées 3,3 V d'un ESP32 !"
    },
    analogy: {
      en: "Imagine a two-step waterfall: the total drop is V_in, and the height of the bottom step compared to the total height determines V_out.",
      fr: "Imaginez une cascade à deux marches : la hauteur totale est V_in, et la proportion de la deuxième marche détermine V_out."
    },
    formulas: ["V_out = V_in × R₂ / (R₁ + R₂)", "I = V_in / (R₁ + R₂)", "V₁ + V₂ = V_in"],
    variables: [
      { sym: "V_in", en: "Input Voltage (V)", fr: "Tension d'entrée (V)" },
      { sym: "V_out", en: "Output Voltage (V)", fr: "Tension de sortie (V)" },
      { sym: "R₁, R₂", en: "Top / Bottom Resistors (Ω)", fr: "Résistances haute / basse (Ω)" }
    ],
    tip: {
      en: "With R₁ = 10 kΩ and R₂ = 20 kΩ (used in the SEM Energy Meter ESP32 project!), a 5 V sensor signal drops safely to 3.33 V!",
      fr: "Avec R₁ = 10 kΩ et R₂ = 20 kΩ (comme dans le projet SEM Energy Meter ESP32 !), un signal capteur 5 V est abaissé en sécurité à 3,33 V !"
    },
    sliders: [
      { key: "Vin", min: 3, max: 24, step: 0.5, default: 5, unit: "V", en: "Input Voltage (V_in)", fr: "Tension d'entrée (V_in)" },
      { key: "R1", min: 1, max: 50, step: 1, default: 10, unit: "kΩ", en: "Top Resistor R₁", fr: "Résistance R₁" },
      { key: "R2", min: 1, max: 50, step: 1, default: 20, unit: "kΩ", en: "Bottom Resistor R₂", fr: "Résistance R₂" }
    ],
    compute(p) {
      const ratio = p.R2 / (p.R1 + p.R2);
      const Vout = p.Vin * ratio;
      const V1 = p.Vin - Vout;
      const ImA = p.Vin / (p.R1 + p.R2);
      return {
        V: p.Vin, Vin: p.Vin, Vout, V1, R1: p.R1, R2: p.R2, ratio, ImA,
        readouts: [
          { label: "V_out", value: `${Vout.toFixed(2)} V` },
          { label: "Ratio", value: `${(ratio * 100).toFixed(0)}%` }
        ],
        results: [
          { label: { en: "Output V_out", fr: "Sortie V_out" }, value: `${Vout.toFixed(2)} V`, tone: Vout > 3.35 ? "warn" : "accent" },
          { label: { en: "Drop on R₁", fr: "Chute sur R₁" }, value: `${V1.toFixed(2)} V`, tone: "" },
          { label: { en: "Divider Ratio", fr: "Rapport" }, value: `${(ratio * 100).toFixed(1)} %`, tone: "" },
          { label: { en: "Divider Current", fr: "Courant" }, value: `${ImA.toFixed(2)} mA`, tone: "" }
        ]
      };
    }
  },
  {
    id: "capacitor_rc",
    num: "08",
    level: "intermediate",
    formula: "τ = R × C",
    title: { en: "Capacitor & RC Circuit", fr: "Condensateur & Circuit RC" },
    summary: {
      en: "A capacitor stores electrical energy in an electric field between two conductive plates. When charged through a resistor R, its voltage rises exponentially with time constant τ = R × C (63.2% at 1τ, 99% at 5τ).",
      fr: "Un condensateur stocke l'énergie dans un champ électrique entre deux armatures. Chargé à travers une résistance R, sa tension monte exponentiellement avec τ = R × C (63,2 % à 1τ, 99 % à 5τ)."
    },
    analogy: {
      en: "Think of filling a water tank through a narrow pipe: the tank is the capacitor (C), the pipe is the resistor (R), and τ is how fast the tank fills up.",
      fr: "Imaginez remplir un réservoir par un tuyau : le réservoir est le condensateur (C), le tuyau est la résistance (R), et τ est le temps de remplissage."
    },
    formulas: ["τ = R × C (seconds)", "V_c(t) = V_s × (1 - e^(-t/τ))", "E = ½ × C × V²"],
    variables: [
      { sym: "τ", en: "Time Constant (s)", fr: "Constante de temps (s)" },
      { sym: "C", en: "Capacitance (µF)", fr: "Capacité (µF)" },
      { sym: "E", en: "Stored Energy (mJ)", fr: "Énergie stockée (mJ)" }
    ],
    tip: {
      en: "Watch the 3D glowing dielectric between the capacitor plates fill and pulse! A capacitor is considered fully charged after ~5τ.",
      fr: "Observez le diélectrique lumineux entre les plaques 3D se charger ! Un condensateur est considéré chargé à 99 % après ~5τ."
    },
    sliders: [
      { key: "V", min: 5, max: 50, step: 1, default: 12, unit: "V", en: "Supply Voltage (V)", fr: "Tension source (V)" },
      { key: "R", min: 1, max: 100, step: 1, default: 10, unit: "kΩ", en: "Resistance (R)", fr: "Résistance (R)" },
      { key: "C", min: 10, max: 1000, step: 10, default: 220, unit: "µF", en: "Capacitance (C)", fr: "Capacité (C)" }
    ],
    compute(p) {
      const tau = (p.R * 1000) * (p.C * 1e-6);
      const t5 = tau * 5;
      const EmJ = 0.5 * (p.C * 1e-6) * p.V * p.V * 1000;
      const Imax_mA = p.V / p.R;
      return {
        V: p.V, R: p.R, C: p.C, tau, t5, EmJ,
        readouts: [
          { label: "τ", value: `${tau.toFixed(2)} s` },
          { label: "5τ", value: `${t5.toFixed(1)} s` }
        ],
        results: [
          { label: { en: "Time Const (τ)", fr: "Constante τ" }, value: `${tau.toFixed(2)} s`, tone: "accent" },
          { label: { en: "Full Charge (5τ)", fr: "Charge 99% (5τ)" }, value: `${t5.toFixed(2)} s`, tone: "" },
          { label: { en: "Stored Energy", fr: "Énergie stockée" }, value: `${EmJ.toFixed(2)} mJ`, tone: "warn" },
          { label: { en: "Peak Current", fr: "Courant initial" }, value: `${Imax_mA.toFixed(2)} mA`, tone: "" }
        ]
      };
    }
  },
  {
    id: "transformer",
    num: "09",
    level: "intermediate",
    formula: "V₂/V₁ = N₂/N₁",
    title: { en: "AC Transformer", fr: "Transformateur AC" },
    summary: {
      en: "A transformer transfers electrical energy between two coils via a shared laminated iron core. Changing the turns ratio N₂/N₁ steps voltage up or down while inverse-scaling the current (conservation of power).",
      fr: "Un transformateur transfère l'énergie entre deux bobines via un noyau de fer commun. Le rapport N₂/N₁ élève ou abaisse la tension tout en adaptant le courant inversement."
    },
    analogy: {
      en: "Like a bicycle gearbox: a high gear gives more speed (Voltage) with less force (Current); a low gear gives less speed with more torque (Current).",
      fr: "Comme une boîte de vitesses : plus de vitesse (Tension) donne moins de force (Courant), et inversement."
    },
    formulas: ["V₂ / V₁ = N₂ / N₁", "I₁ / I₂ = N₂ / N₁", "P_in ≈ P_out (ideal)"],
    variables: [
      { sym: "V₁, V₂", en: "Primary / Secondary Voltage", fr: "Tension primaire / secondaire" },
      { sym: "N₁, N₂", en: "Primary / Secondary Turns", fr: "Spires primaire / secondaire" },
      { sym: "k", en: "Turns Ratio (N₂/N₁)", fr: "Rapport de transformation" }
    ],
    tip: {
      en: "Transformers ONLY work with Alternating Current (AC) because DC cannot produce a changing magnetic flux!",
      fr: "Un transformateur fonctionne UNIQUEMENT en alternatif (AC) : le continu (DC) ne produit pas de variation de flux magnétique !"
    },
    sliders: [
      { key: "V1", min: 24, max: 400, step: 2, default: 230, unit: "V", en: "Primary Voltage (V₁)", fr: "Tension primaire (V₁)" },
      { key: "N1", min: 5, max: 25, step: 1, default: 12, unit: "turns", en: "Primary Turns (N₁)", fr: "Spires primaire (N₁)" },
      { key: "N2", min: 2, max: 25, step: 1, default: 6, unit: "turns", en: "Secondary Turns (N₂)", fr: "Spires secondaire (N₂)" },
      { key: "I2", min: 0.5, max: 20, step: 0.5, default: 4, unit: "A", en: "Load Current (I₂)", fr: "Courant charge (I₂)" }
    ],
    compute(p) {
      const k = p.N2 / p.N1;
      const V2 = p.V1 * k;
      const I1 = p.I2 * k;
      const S = V2 * p.I2;
      const type = k < 0.98 ? { en: "Step-Down", fr: "Abaisseur" } : k > 1.02 ? { en: "Step-Up", fr: "Élévateur" } : { en: "Isolation 1:1", fr: "Isolement 1:1" };
      return {
        V1: p.V1, V2, N1: p.N1, N2: p.N2, I1, I2: p.I2, k, S,
        readouts: [
          { label: "V₂", value: `${V2.toFixed(1)} V` },
          { label: "k", value: k.toFixed(2) }
        ],
        results: [
          { label: { en: "Secondary V₂", fr: "Secondaire V₂" }, value: `${V2.toFixed(1)} V`, tone: "accent" },
          { label: { en: "Primary I₁", fr: "Primaire I₁" }, value: `${I1.toFixed(2)} A`, tone: "" },
          { label: { en: "Apparent Power", fr: "Puissance S" }, value: `${S.toFixed(0)} VA`, tone: "warn" },
          { label: { en: "Type", fr: "Type" }, value: type, tone: "" }
        ]
      };
    }
  },
  {
    id: "three_phase",
    num: "10",
    level: "intermediate",
    formula: "P = √3·V·I·cos φ",
    title: { en: "3-Phase Power", fr: "Puissance Triphasée" },
    summary: {
      en: "Industrial motors and grids use three AC phases (L1, L2, L3) shifted by 120° each. This delivers constant, smooth power and uses much less copper than single-phase systems for the same load.",
      fr: "Les moteurs industriels et le réseau utilisent 3 phases (L1, L2, L3) déphasées de 120°. Cela fournit une puissance constante et réduit fortement la section des câbles."
    },
    analogy: {
      en: "Think of 3 cyclists pushing pedals evenly spaced 120° apart: torque never drops to zero, unlike a single piston!",
      fr: "Imaginez 3 cyclistes poussant les pédales décalés de 120° : la poussée ne retombe jamais à zéro !"
    },
    formulas: ["P = √3 × V_L × I_L × cos(φ)", "Q = √3 × V_L × I_L × sin(φ)", "S = √3 × V_L × I_L"],
    variables: [
      { sym: "V_L", en: "Line-to-Line Voltage (V)", fr: "Tension composée V_L (V)" },
      { sym: "I_L", en: "Line Current (A)", fr: "Courant de ligne I_L (A)" },
      { sym: "√3", en: "≈ 1.732 (3-phase factor)", fr: "≈ 1,732 (facteur triphasé)" }
    ],
    tip: {
      en: "Watch the three 120° shifted waves (L1 red, L2 yellow, L3 blue) — at any instant, their sum equals zero in a balanced system!",
      fr: "Observez les 3 phases déphasées de 120° (L1 rouge, L2 jaune, L3 bleu) — à tout instant leur somme vaut zéro en régime équilibré !"
    },
    sliders: [
      { key: "VL", min: 220, max: 480, step: 10, default: 400, unit: "V", en: "Line Voltage (V_L)", fr: "Tension ligne (V_L)" },
      { key: "IL", min: 1, max: 60, step: 1, default: 16, unit: "A", en: "Line Current (I_L)", fr: "Courant ligne (I_L)" },
      { key: "cosphi", min: 0.5, max: 1.0, step: 0.01, default: 0.85, unit: "", en: "Power Factor (cos φ)", fr: "Facteur cos φ" }
    ],
    compute(p) {
      const sqrt3 = Math.sqrt(3);
      const S = sqrt3 * p.VL * p.IL;
      const P = S * p.cosphi;
      const sinphi = Math.sqrt(Math.max(0, 1 - p.cosphi * p.cosphi));
      const Q = S * sinphi;
      return {
        VL: p.VL, IL: p.IL, cosphi: p.cosphi, S, P, Q,
        readouts: [
          { label: "P", value: `${(P / 1000).toFixed(2)} kW` },
          { label: "S", value: `${(S / 1000).toFixed(2)} kVA` }
        ],
        results: [
          { label: { en: "Active P", fr: "Active P" }, value: `${(P / 1000).toFixed(2)} kW`, tone: "accent" },
          { label: { en: "Reactive Q", fr: "Réactive Q" }, value: `${(Q / 1000).toFixed(2)} kVAR`, tone: "warn" },
          { label: { en: "Apparent S", fr: "Apparente S" }, value: `${(S / 1000).toFixed(2)} kVA`, tone: "" },
          { label: { en: "Phase Voltage", fr: "Tension simple" }, value: `${(p.VL / sqrt3).toFixed(0)} V`, tone: "" }
        ]
      };
    }
  },
  {
    id: "rlc_series",
    num: "11",
    level: "intermediate",
    formula: "f₀ = 1/(2π√LC)",
    title: { en: "RLC Series & Resonance", fr: "RLC Série & Résonance" },
    summary: {
      en: "In a series RLC circuit, inductive reactance (X_L) rises with frequency while capacitive reactance (X_C) drops. At the resonance frequency f₀, X_L = X_C, total impedance Z equals R (minimum), and current reaches its peak!",
      fr: "Dans un circuit RLC série, X_L augmente avec la fréquence tandis que X_C diminue. À la résonance f₀, X_L = X_C, l'impédance Z est minimale (= R) et le courant est maximal !"
    },
    analogy: {
      en: "Like pushing a child on a swing at its natural rhythm: small pushes at the right frequency (f₀) produce huge motion.",
      fr: "Comme pousser une balançoire à son rythme naturel : de petites impulsions à la bonne fréquence (f₀) produisent une grande amplitude."
    },
    formulas: ["Z = √(R² + (X_L − X_C)²)", "X_L = 2πfL", "X_C = 1/(2πfC)", "f₀ = 1/(2π√(L·C))"],
    variables: [
      { sym: "Z", en: "Total Impedance (Ω)", fr: "Impédance totale (Ω)" },
      { sym: "f₀", en: "Resonance Frequency (Hz)", fr: "Fréquence de résonance (Hz)" },
      { sym: "X_L, X_C", en: "Inductive / Capacitive Reactance", fr: "Réactances inductive / capacitive" }
    ],
    tip: {
      en: "Sweep the frequency slider close to f₀ — watch X_L and X_C cancel out, Z drop to R, and the 3D capacitor pulse brightly!",
      fr: "Faites glisser la fréquence vers f₀ — observez X_L et X_C s'annuler, Z chuter à R et le condensateur 3D pulser plus fort !"
    },
    sliders: [
      { key: "R", min: 5, max: 150, step: 5, default: 30, unit: "Ω", en: "Resistance (R)", fr: "Résistance (R)" },
      { key: "L", min: 10, max: 300, step: 5, default: 100, unit: "mH", en: "Inductance (L)", fr: "Inductance (L)" },
      { key: "C", min: 5, max: 200, step: 5, default: 100, unit: "µF", en: "Capacitance (C)", fr: "Capacité (C)" },
      { key: "f", min: 10, max: 200, step: 1, default: 50, unit: "Hz", en: "Frequency (f)", fr: "Fréquence (f)" }
    ],
    compute(p) {
      const L = p.L * 1e-3;
      const C = p.C * 1e-6;
      const XL = 2 * Math.PI * p.f * L;
      const XC = 1 / (2 * Math.PI * p.f * C);
      const Z = Math.sqrt(p.R * p.R + (XL - XC) * (XL - XC));
      const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
      const I = 24 / Z;
      const isResonant = Math.abs(p.f - f0) / f0 < 0.08;
      return {
        R: p.R, L: p.L, C: p.C, f: p.f, XL, XC, Z, f0, I, isResonant,
        readouts: [
          { label: "Z", value: `${Z.toFixed(1)} Ω` },
          { label: "f₀", value: `${f0.toFixed(1)} Hz` }
        ],
        results: [
          { label: { en: "Impedance Z", fr: "Impédance Z" }, value: `${Z.toFixed(1)} Ω`, tone: isResonant ? "accent" : "" },
          { label: { en: "Resonance f₀", fr: "Résonance f₀" }, value: `${f0.toFixed(1)} Hz`, tone: isResonant ? "accent" : "warn" },
          { label: { en: "X_L / X_C", fr: "X_L / X_C" }, value: `${XL.toFixed(1)} / ${XC.toFixed(1)} Ω`, tone: "" },
          { label: { en: "Current (at 24V)", fr: "Courant (24V)" }, value: `${I.toFixed(2)} A`, tone: "" }
        ]
      };
    }
  },
  {
    id: "diode_rectifier",
    num: "12",
    level: "beginner",
    formula: "V_dc ≈ 0.45·V_rms",
    title: { en: "Diode & Rectifier", fr: "Diode & Redresseur" },
    summary: {
      en: "A silicon diode acts like a one-way valve for electric current: it conducts when forward-biased (with a ~0.7 V drop) and blocks the negative half-cycle of AC, converting AC into pulsating DC.",
      fr: "Une diode silicium agit comme un clapet anti-retour : elle laisse passer l'alternance positive (chute ≈ 0,7 V) et bloque l'alternance négative, convertissant l'AC en DC pulsé."
    },
    analogy: {
      en: "Like a check valve in a water pipe: water flows freely forward, but the flap shuts immediately if water tries to reverse direction.",
      fr: "Comme un clapet anti-retour dans un tuyau : l'eau passe dans un seul sens et est bloquée dans le sens inverse."
    },
    formulas: ["V_peak = V_rms × √2", "V_out_peak = V_peak − V_f (0.7V)", "V_dc ≈ V_out_peak / π"],
    variables: [
      { sym: "V_rms", en: "AC RMS Input (V)", fr: "Entrée AC efficace (V)" },
      { sym: "V_f", en: "Diode Forward Drop (0.7 V)", fr: "Seuil diode (0,7 V)" },
      { sym: "V_dc", en: "Average DC Output (V)", fr: "Tension DC moyenne (V)" }
    ],
    tip: {
      en: "Watch the silver cathode band on the 3D diode — it marks the side where positive rectified DC exits!",
      fr: "Observez l'anneau argenté (cathode) sur la diode 3D — il indique la sortie du courant continu redressé !"
    },
    sliders: [
      { key: "Vrms", min: 3, max: 24, step: 0.5, default: 12, unit: "V", en: "AC Input (V_rms)", fr: "Entrée AC (V_rms)" },
      { key: "R", min: 10, max: 500, step: 10, default: 100, unit: "Ω", en: "Load Resistor (R)", fr: "Charge R (Ω)" }
    ],
    compute(p) {
      const Vpeak = p.Vrms * Math.SQRT2;
      const VoutPeak = Math.max(0, Vpeak - 0.7);
      const Vdc = VoutPeak / Math.PI;
      const Idc_mA = (Vdc / p.R) * 1000;
      return {
        Vrms: p.Vrms, R: p.R, Vpeak, VoutPeak, Vdc, Idc_mA,
        readouts: [
          { label: "V_dc", value: `${Vdc.toFixed(2)} V` },
          { label: "V_pk", value: `${VoutPeak.toFixed(1)} V` }
        ],
        results: [
          { label: { en: "Avg. DC Output", fr: "Tension DC moy." }, value: `${Vdc.toFixed(2)} V`, tone: "accent" },
          { label: { en: "Output Peak", fr: "Crête sortie" }, value: `${VoutPeak.toFixed(2)} V`, tone: "" },
          { label: { en: "DC Load Current", fr: "Courant DC" }, value: `${Idc_mA.toFixed(1)} mA`, tone: "" },
          { label: { en: "Diode Drop (Si)", fr: "Chute diode (Si)" }, value: "0.70 V", tone: "warn" }
        ]
      };
    }
  },
  {
    id: "bridge_rectifier",
    num: "13",
    level: "intermediate",
    formula: "V_dc ≈ 2(V_pk−1.4)/π",
    title: { en: "Full-Wave Bridge Rectifier", fr: "Pont de diodes (Redresseur)" },
    summary: {
      en: "Four silicon diodes arranged in a bridge flip the negative half-cycle of AC into positive, producing full-wave pulsating DC at double the input frequency (2f).",
      fr: "Quatre diodes silicium montées en pont inversent l'alternance négative de l'AC, donnant un DC pulsé double alternance à une fréquence doublée (2f)."
    },
    analogy: {
      en: "Like a smart four-gate bridge that always routes traffic onto the same one-way road regardless of which way cars arrive.",
      fr: "Comme un système de 4 clapets qui oriente toujours le flux dans le même sens, quelle que soit la polarité d'entrée."
    },
    formulas: ["V_pk = V_rms × √2", "V_out_pk = V_pk − 2×0.7 V", "V_dc ≈ 2·V_out_pk / π", "f_ripple = 2 × f_in"],
    variables: [
      { sym: "V_dc", en: "Average DC Output (V)", fr: "Tension DC moyenne (V)" },
      { sym: "2·V_f", en: "Two Conducting Diodes (1.4 V)", fr: "2 diodes passantes (1,4 V)" },
      { sym: "f_out", en: "Ripple Frequency (2·f)", fr: "Fréquence ondulation (2·f)" }
    ],
    tip: {
      en: "Two diodes conduct on every half-cycle (D1+D2 positive, D3+D4 negative) — watch them light up alternately in 3D!",
      fr: "Deux diodes conduisent à chaque alternance (D1+D2 puis D3+D4) — observez-les s'illuminer alternativement en 3D !"
    },
    sliders: [
      { key: "Vrms", min: 5, max: 30, step: 0.5, default: 12, unit: "V", en: "AC Input (V_rms)", fr: "Entrée AC (V_rms)" },
      { key: "f", min: 25, max: 120, step: 5, default: 50, unit: "Hz", en: "Frequency (f)", fr: "Fréquence (f)" },
      { key: "R", min: 10, max: 500, step: 10, default: 100, unit: "Ω", en: "Load Resistor (R)", fr: "Charge R (Ω)" }
    ],
    compute(p) {
      const Vpeak = p.Vrms * Math.SQRT2;
      const VoutPeak = Math.max(0, Vpeak - 1.4);
      const Vdc = (2 * VoutPeak) / Math.PI;
      const Idc_mA = (Vdc / p.R) * 1000;
      const fOut = 2 * p.f;
      return {
        Vrms: p.Vrms, f: p.f, R: p.R, Vpeak, VoutPeak, Vdc, Idc_mA, fOut,
        readouts: [
          { label: "V_dc", value: `${Vdc.toFixed(2)} V` },
          { label: "f_out", value: `${fOut} Hz` }
        ],
        results: [
          { label: { en: "Avg. DC Output", fr: "Tension DC moy." }, value: `${Vdc.toFixed(2)} V`, tone: "accent" },
          { label: { en: "Output Peak", fr: "Crête sortie" }, value: `${VoutPeak.toFixed(2)} V`, tone: "" },
          { label: { en: "Ripple Freq (2f)", fr: "Fréq. ondulation" }, value: `${fOut} Hz`, tone: "warn" },
          { label: { en: "DC Load Current", fr: "Courant DC" }, value: `${Idc_mA.toFixed(1)} mA`, tone: "" }
        ]
      };
    }
  },
  {
    id: "cap_filter",
    num: "14",
    level: "intermediate",
    formula: "V_r ≈ I_dc / (2fC)",
    title: { en: "Capacitor Filtering", fr: "Filtrage par condensateur" },
    summary: {
      en: "A parallel smoothing capacitor charges near the rectifier peaks and slowly discharges into the load between pulses, drastically lowering ripple voltage V_r.",
      fr: "Un condensateur de filtrage en parallèle se charge sur les crêtes et se décharge lentement dans la charge, réduisant fortement l'ondulation V_r."
    },
    analogy: {
      en: "Like a water reservoir smoothing out intermittent pump pulses into a steady stream.",
      fr: "Comme un réservoir d'eau qui transforme un pompage saccadé en débit continu."
    },
    formulas: ["V_r ≈ I_dc / (2 × f × C)", "V_dc_avg ≈ V_out_pk − V_r / 2", "I_dc = V_out_pk / R"],
    variables: [
      { sym: "V_r", en: "Peak-to-Peak Ripple (V)", fr: "Ondulation crête-à-crête (V)" },
      { sym: "C", en: "Filter Capacitance (µF)", fr: "Capacité de filtrage (µF)" },
      { sym: "f", en: "AC Line Frequency (Hz)", fr: "Fréquence réseau (Hz)" }
    ],
    tip: {
      en: "Larger capacitance (C) or lighter load (higher R) cuts ripple voltage directly!",
      fr: "Une capacité C plus grande ou une résistance R plus élevée diminue directement l'ondulation V_r !"
    },
    sliders: [
      { key: "Vrms", min: 6, max: 24, step: 1, default: 12, unit: "V", en: "AC Input (V_rms)", fr: "Entrée AC (V_rms)" },
      { key: "C", min: 47, max: 4700, step: 47, default: 1000, unit: "µF", en: "Capacitance (C)", fr: "Capacité (C)" },
      { key: "R", min: 50, max: 1000, step: 25, default: 220, unit: "Ω", en: "Load Resistor (R)", fr: "Charge R (Ω)" }
    ],
    compute(p) {
      const f = 50;
      const Vpk = Math.max(0, p.Vrms * Math.SQRT2 - 1.4);
      const Idc = Vpk / p.R;
      const C_F = p.C * 1e-6;
      const Vr = Math.min(Vpk, Idc / (2 * f * C_F));
      const Vavg = Math.max(0, Vpk - Vr / 2);
      const ripplePct = Vavg > 0 ? (Vr / Vavg) * 100 : 0;
      return {
        Vrms: p.Vrms, C: p.C, R: p.R, f, Vpk, Idc, Vr, Vavg, ripplePct,
        readouts: [
          { label: "V_r", value: `${Vr.toFixed(2)} V` },
          { label: "V_dc", value: `${Vavg.toFixed(2)} V` }
        ],
        results: [
          { label: { en: "Ripple V_r (pp)", fr: "Ondulation V_r" }, value: `${Vr.toFixed(2)} V`, tone: ripplePct > 15 ? "warn" : "accent" },
          { label: { en: "Avg. Filtered DC", fr: "DC filtré moy." }, value: `${Vavg.toFixed(2)} V`, tone: "" },
          { label: { en: "Ripple Ratio", fr: "Taux d'ondulation" }, value: `${ripplePct.toFixed(1)} %`, tone: ripplePct > 15 ? "warn" : "" },
          { label: { en: "Load Current", fr: "Courant charge" }, value: `${(Idc * 1000).toFixed(0)} mA`, tone: "" }
        ]
      };
    }
  },
  {
    id: "zener_regulator",
    num: "15",
    level: "intermediate",
    formula: "I_z = I_s − I_L",
    title: { en: "Zener Voltage Regulator", fr: "Régulateur à diode Zener" },
    summary: {
      en: "A reverse-biased Zener diode maintains a nearly constant output voltage V_z across a load by shunting excess current through itself once V_in exceeds breakdown.",
      fr: "Une diode Zener polarisée en inverse maintient une tension de sortie V_z constante aux bornes de la charge en dérivant l'excédent de courant."
    },
    analogy: {
      en: "Like a pressure relief valve on a boiler: once pressure hits the limit (V_z), excess flow bypasses safely to keep the output steady.",
      fr: "Comme une soupape de sécurité hydraulique : au-delà du seuil V_z, l'excédent s'évacue pour stabiliser la pression."
    },
    formulas: ["I_s = (V_in − V_z) / R_s", "I_L = V_z / R_L", "I_z = I_s − I_L", "P_z = V_z × I_z"],
    variables: [
      { sym: "V_z", en: "Zener Voltage (V)", fr: "Tension Zener (V)" },
      { sym: "I_z", en: "Zener Current (mA)", fr: "Courant Zener (mA)" },
      { sym: "P_z", en: "Zener Power (mW)", fr: "Puissance Zener (mW)" }
    ],
    tip: {
      en: "Regulation only works while I_z > 0! If V_in drops too low or R_L draws too much current, V_out falls below V_z.",
      fr: "La régulation fonctionne uniquement tant que I_z > 0 ! Sinon, V_out chute en dessous de V_z."
    },
    sliders: [
      { key: "Vin", min: 3, max: 20, step: 0.5, default: 12, unit: "V", en: "Input Voltage (V_in)", fr: "Tension entrée (V_in)" },
      { key: "Vz", min: 3.3, max: 9.1, step: 0.1, default: 5.1, unit: "V", en: "Zener Voltage (V_z)", fr: "Tension Zener (V_z)" },
      { key: "Rs", min: 50, max: 500, step: 10, default: 150, unit: "Ω", en: "Series Resistor (R_s)", fr: "Résistance série (R_s)" },
      { key: "Rl", min: 50, max: 1000, step: 25, default: 330, unit: "Ω", en: "Load Resistor (R_L)", fr: "Charge (R_L)" }
    ],
    compute(p) {
      const Vopen = p.Vin * (p.Rl / (p.Rs + p.Rl));
      const regulating = Vopen >= p.Vz;
      const Vout = regulating ? p.Vz : Vopen;
      const Is = (p.Vin - Vout) / p.Rs;
      const Il = Vout / p.Rl;
      const Iz = Math.max(0, Is - Il);
      const Pz_mW = Vout * Iz * 1000;
      return {
        Vin: p.Vin, Vz: p.Vz, Rs: p.Rs, Rl: p.Rl, Vout, Is, Il, Iz, Pz_mW, regulating,
        readouts: [
          { label: "V_out", value: `${Vout.toFixed(2)} V` },
          { label: "I_z", value: `${(Iz * 1000).toFixed(1)} mA` }
        ],
        results: [
          { label: { en: "Output V_out", fr: "Sortie V_out" }, value: `${Vout.toFixed(2)} V`, tone: regulating ? "accent" : "warn" },
          { label: { en: "Zener I_z", fr: "Courant I_z" }, value: `${(Iz * 1000).toFixed(1)} mA`, tone: regulating ? "" : "warn" },
          { label: { en: "Load I_L", fr: "Courant I_L" }, value: `${(Il * 1000).toFixed(1)} mA`, tone: "" },
          { label: { en: "Zener Power P_z", fr: "Puissance P_z" }, value: `${Pz_mW.toFixed(0)} mW`, tone: Pz_mW > 500 ? "warn" : "" }
        ]
      };
    }
  },
  {
    id: "dc_motor",
    num: "16",
    level: "intermediate",
    formula: "E_b = V − I_a·R_a",
    title: { en: "DC Motor & Back-EMF", fr: "Moteur DC & F.C.E.M." },
    summary: {
      en: "When a DC motor spins in a magnetic field, its armature generates a counter-voltage (Back-EMF, E_b) that opposes supply voltage V and naturally regulates armature current I_a.",
      fr: "Lorsqu'un moteur DC tourne dans un champ magnétique, son induit génère une force contre-électromotrice (E_b) qui s'oppose à V et limite le courant I_a."
    },
    analogy: {
      en: "At startup the shaft is still (E_b = 0), so current surges like opening a floodgate; as speed builds up, E_b pushes back and settles the current.",
      fr: "Au démarrage (E_b = 0), le courant est fort ; plus le moteur accélère, plus E_b freine le courant."
    },
    formulas: ["E_b = V − I_a × R_a", "I_a = (V − E_b) / R_a", "P_mech = E_b × I_a", "T = P_mech / ω"],
    variables: [
      { sym: "E_b", en: "Back-EMF (V)", fr: "F.C.E.M. E_b (V)" },
      { sym: "I_a", en: "Armature Current (A)", fr: "Courant induit I_a (A)" },
      { sym: "T", en: "Output Torque (N·m)", fr: "Couple utile (N·m)" }
    ],
    tip: {
      en: "Increase load torque to see speed drop, Back-EMF fall, and armature current rise automatically!",
      fr: "Augmentez la charge pour voir la vitesse baisser, E_b chuter et le courant I_a monter !"
    },
    sliders: [
      { key: "V", min: 6, max: 48, step: 1, default: 24, unit: "V", en: "Supply Voltage (V)", fr: "Tension alim. (V)" },
      { key: "Ra", min: 0.5, max: 5, step: 0.1, default: 1.2, unit: "Ω", en: "Armature R_a", fr: "Résistance induit R_a" },
      { key: "load", min: 0.1, max: 1.0, step: 0.05, default: 0.35, unit: "", en: "Mechanical Load", fr: "Charge mécanique" }
    ],
    compute(p) {
      const k = 0.12; // V·s/rad = N·m/A
      const torqueRated = 1.2; // N·m at load = 1.0
      // Armature current is set by the load torque: I_a = T / k
      let Ia = (p.load * torqueRated) / k;
      let Eb = p.V - Ia * p.Ra;
      const stalled = Eb <= 0;
      if (stalled) { Eb = 0; Ia = p.V / p.Ra; }
      const omega = Eb / k;
      const rpm = (omega * 60) / (2 * Math.PI);
      const Pmech = Eb * Ia;
      const torque = k * Ia;
      return {
        V: p.V, Ra: p.Ra, Ia, Eb, rpm, Pmech, torque, stalled,
        readouts: [
          { label: "RPM", value: `${rpm.toFixed(0)}` },
          { label: "E_b", value: `${Eb.toFixed(1)} V` }
        ],
        results: [
          { label: { en: "Back-EMF (E_b)", fr: "F.C.E.M. (E_b)" }, value: `${Eb.toFixed(1)} V`, tone: "accent" },
          { label: { en: "Armature I_a", fr: "Courant I_a" }, value: `${Ia.toFixed(2)} A`, tone: Ia > 10 ? "warn" : "" },
          { label: { en: "Speed (RPM)", fr: "Vitesse (tr/min)" }, value: `${rpm.toFixed(0)} rpm`, tone: "" },
          { label: { en: "Torque (T)", fr: "Couple (T)" }, value: `${torque.toFixed(2)} N·m`, tone: "" }
        ]
      };
    }
  },
  {
    id: "star_delta",
    num: "17",
    level: "intermediate",
    formula: "I_Δ = 3 × I_Y",
    title: { en: "Star–Delta Starter (Y–Δ)", fr: "Démarrage Étoile–Triangle (Y–Δ)" },
    summary: {
      en: "Three-phase induction motors start in Star (Y) connection to cut phase voltage by √3 and starting current to one-third, then switch to Delta (Δ) for full running power.",
      fr: "Les moteurs triphasés démarrent en Étoile (Y) pour diviser la tension par √3 et le courant par 3, puis basculent en Triangle (Δ) pour la pleine puissance."
    },
    analogy: {
      en: "Like starting a car in 1st gear gently before shifting into high gear for full highway speed.",
      fr: "Comme démarrer en douceur avant de passer à la pleine puissance."
    },
    formulas: ["Star (Y): V_ph = V_L / √3", "Delta (Δ): V_ph = V_L", "I_Δ = 3 × I_Y", "P_Δ = 3 × P_Y"],
    variables: [
      { sym: "Y", en: "Star (Starting mode)", fr: "Étoile (Démarrage)" },
      { sym: "Δ", en: "Delta (Running mode)", fr: "Triangle (Marche)" },
      { sym: "V_ph", en: "Winding Phase Voltage", fr: "Tension par bobine" }
    ],
    tip: {
      en: "Toggle between Star (Y) and Delta (Δ) to watch the 3D motor windings switch configuration and current jump 3×!",
      fr: "Basculez entre Étoile (Y) et Triangle (Δ) pour voir le courant et la puissance multipliés par 3 !"
    },
    modes: [
      { id: "star", en: "Star (Y) — Start", fr: "Étoile (Y)" },
      { id: "delta", en: "Delta (Δ) — Run", fr: "Triangle (Δ)" }
    ],
    sliders: [
      { key: "VL", min: 230, max: 480, step: 10, default: 400, unit: "V", en: "Line Voltage (V_L)", fr: "Tension ligne (V_L)" },
      { key: "Z", min: 5, max: 60, step: 1, default: 20, unit: "Ω", en: "Winding Impedance (Z)", fr: "Impédance bobine (Z)" }
    ],
    compute(p, mode) {
      const isDelta = mode === "delta";
      const s3 = Math.sqrt(3);
      const Vph = isDelta ? p.VL : p.VL / s3;
      const Iph = Vph / p.Z;
      const IL = isDelta ? Iph * s3 : Iph;
      const S = s3 * p.VL * IL;
      return {
        mode: isDelta ? "delta" : "star", VL: p.VL, Z: p.Z, Vph, Iph, IL, S,
        readouts: [
          { label: "I_L", value: `${IL.toFixed(1)} A` },
          { label: "S", value: `${(S / 1000).toFixed(2)} kVA` }
        ],
        results: [
          { label: { en: "Winding V_ph", fr: "Tension bobine" }, value: `${Vph.toFixed(1)} V`, tone: "accent" },
          { label: { en: "Line Current I_L", fr: "Courant ligne I_L" }, value: `${IL.toFixed(2)} A`, tone: isDelta ? "warn" : "" },
          { label: { en: "Winding I_ph", fr: "Courant bobine" }, value: `${Iph.toFixed(2)} A`, tone: "" },
          { label: { en: "Apparent Power", fr: "Puissance S" }, value: `${(S / 1000).toFixed(2)} kVA`, tone: "" }
        ]
      };
    }
  },
  {
    id: "solar_pv",
    num: "18",
    level: "beginner",
    formula: "P_max = V_mp × I_mp",
    title: { en: "Solar PV & MPPT", fr: "Panneau Solaire & MPPT" },
    summary: {
      en: "A photovoltaic panel converts sunlight directly into DC power. Because its output power peaks at a single voltage (Maximum Power Point), MPPT controllers track V_mp to harvest maximum energy.",
      fr: "Un panneau photovoltaïque convertit la lumière en électricité DC. Un régulateur MPPT suit le point de puissance maximale (V_mp) pour extraire un rendement optimal."
    },
    analogy: {
      en: "Like adjusting bicycle gears on a hill so your legs stay at the exact speed where you produce the most power.",
      fr: "Comme choisir la bonne vitesse à vélo pour fournir le maximum de puissance sans forcer."
    },
    formulas: ["I_sc ∝ Irradiance (G)", "P = V × I", "P_mp = V_mp × I_mp"],
    variables: [
      { sym: "G", en: "Irradiance (W/m²)", fr: "Irradiance (W/m²)" },
      { sym: "V_mp", en: "Max Power Voltage (V)", fr: "Tension PPM (V)" },
      { sym: "P_max", en: "Peak Output Power (W)", fr: "Puissance crête (W)" }
    ],
    tip: {
      en: "Increase solar irradiance (G) to watch the 3D panel glow brighter and peak power P_max scale nearly linearly!",
      fr: "Augmentez l'ensoleillement (G) pour voir la puissance maximale P_max augmenter presque linéairement !"
    },
    sliders: [
      { key: "G", min: 100, max: 1000, step: 50, default: 800, unit: "W/m²", en: "Irradiance (G)", fr: "Irradiance (G)" },
      { key: "Voc", min: 18, max: 48, step: 1, default: 36, unit: "V", en: "Open-Circuit V_oc", fr: "Tension à vide V_oc" },
      { key: "Isc_ref", min: 2, max: 12, step: 0.5, default: 8, unit: "A", en: "Rated I_sc (1000 W/m²)", fr: "I_sc nominal" }
    ],
    compute(p) {
      const Isc = p.Isc_ref * (p.G / 1000);
      const Vmp = p.Voc * 0.8;
      const Imp = Isc * 0.92;
      const Pmax = Vmp * Imp;
      return {
        G: p.G, Voc: p.Voc, Isc, Vmp, Imp, Pmax,
        readouts: [
          { label: "P_max", value: `${Pmax.toFixed(1)} W` },
          { label: "I_sc", value: `${Isc.toFixed(2)} A` }
        ],
        results: [
          { label: { en: "Max Power (P_mp)", fr: "Puissance max" }, value: `${Pmax.toFixed(1)} W`, tone: "accent" },
          { label: { en: "Voltage V_mp", fr: "Tension V_mp" }, value: `${Vmp.toFixed(1)} V`, tone: "" },
          { label: { en: "Current I_mp", fr: "Courant I_mp" }, value: `${Imp.toFixed(2)} A`, tone: "" },
          { label: { en: "Short-Circuit I_sc", fr: "Courant I_sc" }, value: `${Isc.toFixed(2)} A`, tone: "warn" }
        ]
      };
    }
  }
];

export const QUIZZES = {
  ohm: {
    q: {
      en: "If Voltage stays constant at 24 V and Resistance doubles, what happens to the Current?",
      fr: "Si la tension reste à 24 V et que la résistance double, que devient le courant ?"
    },
    options: [
      { en: "It doubles", fr: "Il double", ok: false },
      { en: "It is cut in half", fr: "Il est divisé par 2", ok: true },
      { en: "It stays the same", fr: "Il reste identique", ok: false }
    ],
    explain: {
      en: "By Ohm's Law (I = V / R), current is inversely proportional to resistance.",
      fr: "D'après I = V / R, le courant est inversement proportionnel à la résistance."
    }
  },
  power: {
    q: {
      en: "A 2000 W heater runs for 3 hours. How much energy does it consume?",
      fr: "Un chauffage de 2000 W fonctionne 3 heures. Quelle énergie consomme-t-il ?"
    },
    options: [
      { en: "6 kWh", fr: "6 kWh", ok: true },
      { en: "2 kWh", fr: "2 kWh", ok: false },
      { en: "600 W", fr: "600 W", ok: false }
    ],
    explain: {
      en: "E = P × t = 2 kW × 3 h = 6 kWh.",
      fr: "E = P × t = 2 kW × 3 h = 6 kWh."
    }
  },
  kirchhoff: {
    q: {
      en: "At a node, 5 A enters and 3 A leaves through branch 1. How much leaves through branch 2?",
      fr: "Dans un nœud, 5 A entrent et 3 A sortent par la branche 1. Combien sort par la branche 2 ?"
    },
    options: [
      { en: "8 A", fr: "8 A", ok: false },
      { en: "2 A", fr: "2 A", ok: true },
      { en: "5 A", fr: "5 A", ok: false }
    ],
    explain: {
      en: "By KCL (ΣI_in = ΣI_out), 5 A - 3 A = 2 A.",
      fr: "Selon la loi des nœuds (ΣI_in = ΣI_out), 5 A - 3 A = 2 A."
    }
  },
  series_parallel: {
    q: {
      en: "Two identical 20 Ω resistors are connected in parallel. What is R_eq?",
      fr: "Deux résistances identiques de 20 Ω sont en parallèle. Que vaut R_eq ?"
    },
    options: [
      { en: "40 Ω", fr: "40 Ω", ok: false },
      { en: "20 Ω", fr: "20 Ω", ok: false },
      { en: "10 Ω", fr: "10 Ω", ok: true }
    ],
    explain: {
      en: "In parallel, two equal resistors always give R_eq = R / 2 = 10 Ω.",
      fr: "En parallèle, deux résistances égales donnent R_eq = R / 2 = 10 Ω."
    }
  },
  ac_power: {
    q: {
      en: "When the phase angle φ is 0° (purely resistive load), what is the Power Factor cos φ?",
      fr: "Quand le déphasage φ vaut 0° (charge résistive pure), que vaut cos φ ?"
    },
    options: [
      { en: "0.0", fr: "0,0", ok: false },
      { en: "0.5", fr: "0,5", ok: false },
      { en: "1.0", fr: "1,0", ok: true }
    ],
    explain: {
      en: "cos(0°) = 1, meaning 100% of Apparent Power S is useful Active Power P!",
      fr: "cos(0°) = 1 : toute la puissance apparente S est transformée en puissance active P !"
    }
  },
  faraday: {
    q: {
      en: "If you double the AC frequency f feeding a coil, what happens to its reactance X_L?",
      fr: "Si la fréquence f double aux bornes d'une bobine, que devient sa réactance X_L ?"
    },
    options: [
      { en: "It doubles", fr: "Elle double", ok: true },
      { en: "It is halved", fr: "Elle est divisée par 2", ok: false },
      { en: "No change", fr: "Aucun changement", ok: false }
    ],
    explain: {
      en: "Since X_L = 2πfL, reactance increases linearly with frequency f.",
      fr: "Puisque X_L = 2πfL, la réactance augmente linéairement avec f."
    }
  },
  voltage_divider: {
    q: {
      en: "For V_in = 5 V, R₁ = 10 kΩ, R₂ = 20 kΩ, what is V_out?",
      fr: "Pour V_in = 5 V, R₁ = 10 kΩ et R₂ = 20 kΩ, que vaut V_out ?"
    },
    options: [
      { en: "3.33 V", fr: "3,33 V", ok: true },
      { en: "1.67 V", fr: "1,67 V", ok: false },
      { en: "2.50 V", fr: "2,50 V", ok: false }
    ],
    explain: {
      en: "V_out = 5 × 20 / (10 + 20) = 3.33 V — perfect for ESP32 ADC pins!",
      fr: "V_out = 5 × 20 / (10 + 20) = 3,33 V — idéal pour protéger l'ESP32 !"
    }
  },
  capacitor_rc: {
    q: {
      en: "Approximately how many time constants (τ) does it take to charge a capacitor to ~99%?",
      fr: "Combien de constantes de temps (τ) faut-il pour charger un condensateur à ~99 % ?"
    },
    options: [
      { en: "1 τ", fr: "1 τ", ok: false },
      { en: "5 τ", fr: "5 τ", ok: true },
      { en: "10 τ", fr: "10 τ", ok: false }
    ],
    explain: {
      en: "At 1τ it reaches 63.2%; at 5τ it reaches 99.3% of the supply voltage.",
      fr: "À 1τ il atteint 63,2 %, et à 5τ il atteint 99,3 % de la tension."
    }
  },
  transformer: {
    q: {
      en: "Why can't a standard transformer work on DC (Direct Current)?",
      fr: "Pourquoi un transformateur ne fonctionne-t-il pas en courant continu (DC) ?"
    },
    options: [
      { en: "DC voltage is too low", fr: "La tension DC est trop faible", ok: false },
      { en: "DC creates no changing magnetic flux", fr: "Le DC ne crée pas de variation de flux", ok: true },
      { en: "Copper blocks DC", fr: "Le cuivre bloque le DC", ok: false }
    ],
    explain: {
      en: "Faraday's Law requires dΦ/dt ≠ 0 — only changing AC current induces voltage in the secondary coil.",
      fr: "La loi de Faraday exige une variation de flux (dΦ/dt ≠ 0), ce que seul l'AC produit."
    }
  },
  three_phase: {
    q: {
      en: "What is the phase shift angle between L1, L2, and L3 in a 3-phase system?",
      fr: "Quel est le déphasage entre les phases L1, L2 et L3 en triphasé ?"
    },
    options: [
      { en: "90°", fr: "90°", ok: false },
      { en: "120°", fr: "120°", ok: true },
      { en: "180°", fr: "180°", ok: false }
    ],
    explain: {
      en: "360° divided equally across 3 phases = 120° shift between each phase.",
      fr: "360° divisé par 3 phases = 120° de déphasage entre chaque phase."
    }
  },
  rlc_series: {
    q: {
      en: "At the resonance frequency f₀ of a series RLC circuit, what does the total impedance Z equal?",
      fr: "À la fréquence de résonance f₀ d'un circuit RLC série, que vaut l'impédance totale Z ?"
    },
    options: [
      { en: "Z = R (minimum)", fr: "Z = R (minimale)", ok: true },
      { en: "Z = X_L + X_C", fr: "Z = X_L + X_C", ok: false },
      { en: "Z = 0 Ω", fr: "Z = 0 Ω", ok: false }
    ],
    explain: {
      en: "At resonance X_L = X_C, so reactive terms cancel out leaving Z = R.",
      fr: "À la résonance X_L = X_C, les réactances s'annulent et il reste Z = R."
    }
  },
  diode_rectifier: {
    q: {
      en: "What is the approximate forward voltage drop of a standard silicon diode?",
      fr: "Quelle est la chute de tension approximative d'une diode silicium passante ?"
    },
    options: [
      { en: "0.7 V", fr: "0,7 V", ok: true },
      { en: "5.0 V", fr: "5,0 V", ok: false },
      { en: "0.0 V", fr: "0,0 V", ok: false }
    ],
    explain: {
      en: "A standard silicon PN-junction diode drops roughly 0.7 V when conducting.",
      fr: "Une diode silicium standard présente une chute d'environ 0,7 V en conduction."
    }
  },
  bridge_rectifier: {
    q: {
      en: "If the AC input to a full-wave bridge rectifier is 50 Hz, what is the output ripple frequency?",
      fr: "Si l'entrée AC d'un pont de diodes est à 50 Hz, quelle est la fréquence d'ondulation en sortie ?"
    },
    options: [
      { en: "100 Hz", fr: "100 Hz", ok: true },
      { en: "50 Hz", fr: "50 Hz", ok: false },
      { en: "25 Hz", fr: "25 Hz", ok: false }
    ],
    explain: {
      en: "Both positive and negative half-cycles become positive pulses, doubling the frequency (2 × 50 = 100 Hz).",
      fr: "Les deux alternances deviennent positives, ce qui double la fréquence (100 Hz)."
    }
  },
  cap_filter: {
    q: {
      en: "Increasing the filter capacitance C after a rectifier causes the ripple voltage V_r to:",
      fr: "Augmenter la capacité C après un redresseur fait :",
    },
    options: [
      { en: "Decrease", fr: "Diminuer l'ondulation V_r", ok: true },
      { en: "Increase", fr: "Augmenter l'ondulation V_r", ok: false },
      { en: "Stay unchanged", fr: "Ne rien changer", ok: false }
    ],
    explain: {
      en: "Since V_r ≈ I_dc / (2fC), larger C holds more charge and smooths out the pulses.",
      fr: "Puisque V_r ≈ I_dc / (2fC), une plus grande capacité réduit l'ondulation."
    }
  },
  zener_regulator: {
    q: {
      en: "In what bias condition must a Zener diode be connected to regulate voltage?",
      fr: "En quelle polarisation une diode Zener est-elle utilisée pour réguler une tension ?"
    },
    options: [
      { en: "Reverse bias", fr: "Polarisation inverse", ok: true },
      { en: "Forward bias", fr: "Polarisation directe", ok: false },
      { en: "Unconnected", fr: "En circuit ouvert", ok: false }
    ],
    explain: {
      en: "A Zener diode regulates at its breakdown voltage V_z when reverse-biased.",
      fr: "La diode Zener stabilise sa tension V_z en polarisation inverse."
    }
  },
  dc_motor: {
    q: {
      en: "When a DC motor is stalled at startup (speed = 0), what is its Back-EMF (E_b)?",
      fr: "Quand un moteur DC est bloqué au démarrage (vitesse = 0), que vaut sa F.C.E.M. E_b ?"
    },
    options: [
      { en: "0 V (causing high starting current)", fr: "0 V (fort courant de démarrage)", ok: true },
      { en: "Equal to supply voltage V", fr: "Égale à V", ok: false },
      { en: "Twice the supply voltage", fr: "Double de V", ok: false }
    ],
    explain: {
      en: "Back-EMF is proportional to speed. At 0 RPM, E_b = 0 V so I_a = V / R_a peaks.",
      fr: "E_b est proportionnelle à la vitesse : à l'arrêt, E_b = 0 V et le courant est maximal."
    }
  },
  star_delta: {
    q: {
      en: "Compared to Delta (Δ), how does Star (Y) starting change line current I_L?",
      fr: "Par rapport au Triangle (Δ), que fait le démarrage Étoile (Y) au courant I_L ?"
    },
    options: [
      { en: "Reduces it to 1/3", fr: "Le divise par 3", ok: true },
      { en: "Triples it", fr: "Le multiplie par 3", ok: false },
      { en: "No change", fr: "Aucun changement", ok: false }
    ],
    explain: {
      en: "In Star mode, each winding sees V_L / √3, reducing total line current and starting torque by a factor of 3.",
      fr: "En Étoile, la tension bobine est divisée par √3, donc le courant de ligne est divisé par 3."
    }
  },
  solar_pv: {
    q: {
      en: "What is the main purpose of an MPPT charge controller?",
      fr: "Quel est le rôle principal d'un régulateur solaire MPPT ?"
    },
    options: [
      { en: "Track V_mp to extract maximum power", fr: "Suivre V_mp pour extraire la puissance max", ok: true },
      { en: "Convert DC to 3-phase AC", fr: "Convertir DC en triphasé", ok: false },
      { en: "Stop sunlight reflection", fr: "Réduire l'ensoleillement", ok: false }
    ],
    explain: {
      en: "MPPT continuously adjusts the operating voltage to stay at the peak of the panel's P–V curve.",
      fr: "Le MPPT ajuste la tension pour rester au sommet de la courbe P–V."
    }
  }
};

export const EXTRA_QUIZZES = {
  ohm: [
    {
      q: { en: "What is the voltage across a 10 Ω resistor carrying 3 A?", fr: "Quelle tension aux bornes d'une résistance de 10 Ω traversée par 3 A ?" },
      options: [{ en: "30 V", fr: "30 V", ok: true }, { en: "3.3 V", fr: "3,3 V", ok: false }, { en: "13 V", fr: "13 V", ok: false }],
      explain: { en: "V = R × I = 10 × 3 = 30 V.", fr: "V = R × I = 10 × 3 = 30 V." }
    },
    {
      q: { en: "What unit measures electrical resistance?", fr: "Quelle unité mesure la résistance électrique ?" },
      options: [{ en: "Watt (W)", fr: "Watt (W)", ok: false }, { en: "Ohm (Ω)", fr: "Ohm (Ω)", ok: true }, { en: "Volt (V)", fr: "Volt (V)", ok: false }],
      explain: { en: "Resistance is measured in Ohms (Ω).", fr: "La résistance se mesure en Ohms (Ω)." }
    }
  ],
  power: [
    {
      q: { en: "A 220 V appliance draws 5 A. What is its power?", fr: "Un appareil 220 V consomme 5 A. Quelle est sa puissance ?" },
      options: [{ en: "1100 W", fr: "1100 W", ok: true }, { en: "44 W", fr: "44 W", ok: false }, { en: "225 W", fr: "225 W", ok: false }],
      explain: { en: "P = V × I = 220 × 5 = 1100 W.", fr: "P = V × I = 220 × 5 = 1100 W." }
    }
  ],
  kirchhoff: [
    {
      q: { en: "In a closed loop with a 12 V source and V₁ = 7 V, what must V₂ equal?", fr: "Dans une maille à 12 V avec V₁ = 7 V, que vaut V₂ ?" },
      options: [{ en: "5 V", fr: "5 V", ok: true }, { en: "19 V", fr: "19 V", ok: false }, { en: "12 V", fr: "12 V", ok: false }],
      explain: { en: "By KVL, V_s = V₁ + V₂ → V₂ = 12 − 7 = 5 V.", fr: "Par la loi des mailles, V₂ = 12 − 7 = 5 V." }
    }
  ],
  series_parallel: [
    {
      q: { en: "Which quantity is identical across components in a parallel circuit?", fr: "Quelle grandeur est identique aux bornes des branches en parallèle ?" },
      options: [{ en: "Voltage (V)", fr: "Tension (V)", ok: true }, { en: "Current (I)", fr: "Courant (I)", ok: false }, { en: "Resistance (R)", fr: "Résistance (R)", ok: false }],
      explain: { en: "Parallel branches share the exact same two nodes and therefore the same voltage.", fr: "Les branches en parallèle partagent les mêmes nœuds, donc la même tension." }
    }
  ],
  ac_power: [
    {
      q: { en: "What is the SI unit of Reactive Power (Q)?", fr: "Quelle est l'unité de la puissance réactive (Q) ?" },
      options: [{ en: "VAR", fr: "VAR", ok: true }, { en: "W", fr: "W", ok: false }, { en: "Ω", fr: "Ω", ok: false }],
      explain: { en: "Reactive power Q is measured in Volt-Ampere Reactive (VAR).", fr: "La puissance réactive Q se mesure en VAR." }
    }
  ],
  faraday: [
    {
      q: { en: "Inductance L of a solenoid is proportional to which power of coil turns N?", fr: "L'inductance L d'un solénoïde est proportionnelle à quelle puissance de N ?" },
      options: [{ en: "N²", fr: "N²", ok: true }, { en: "N", fr: "N", ok: false }, { en: "√N", fr: "√N", ok: false }],
      explain: { en: "L = μ₀μᵣN²A / ℓ, so doubling N quadruples L.", fr: "L = μ₀μᵣN²A / ℓ : doubler N multiplie L par 4." }
    }
  ],
  voltage_divider: [
    {
      q: { en: "If R₁ = R₂ in an unloaded voltage divider, what is V_out?", fr: "Si R₁ = R₂ dans un pont diviseur à vide, que vaut V_out ?" },
      options: [{ en: "0.5 × V_in", fr: "0,5 × V_in", ok: true }, { en: "2 × V_in", fr: "2 × V_in", ok: false }, { en: "0 V", fr: "0 V", ok: false }],
      explain: { en: "Equal resistors split the input voltage 50% / 50%.", fr: "Deux résistances égales divisent la tension par 2." }
    }
  ],
  capacitor_rc: [
    {
      q: { en: "At t = 1τ during charging, a capacitor reaches about what percentage of V_s?", fr: "À t = 1τ en charge, un condensateur atteint environ quel pourcentage de V_s ?" },
      options: [{ en: "63.2%", fr: "63,2 %", ok: true }, { en: "50%", fr: "50 %", ok: false }, { en: "99%", fr: "99 %", ok: false }],
      explain: { en: "1 − e⁻¹ ≈ 0.632 (63.2%).", fr: "1 − e⁻¹ ≈ 0,632 (63,2 %)." }
    }
  ],
  transformer: [
    {
      q: { en: "A transformer has N₁ = 100, N₂ = 50, V₁ = 220 V. What is V₂?", fr: "Un transformateur a N₁ = 100, N₂ = 50, V₁ = 220 V. Que vaut V₂ ?" },
      options: [{ en: "110 V", fr: "110 V", ok: true }, { en: "440 V", fr: "440 V", ok: false }, { en: "220 V", fr: "220 V", ok: false }],
      explain: { en: "V₂ = V₁ × (N₂ / N₁) = 220 × 0.5 = 110 V.", fr: "V₂ = V₁ × (N₂ / N₁) = 220 × 0,5 = 110 V." }
    }
  ],
  three_phase: [
    {
      q: { en: "In a 400 V star (Y) system, what is the phase voltage V_ph?", fr: "Dans un réseau 400 V étoile (Y), que vaut la tension simple V_ph ?" },
      options: [{ en: "≈ 231 V", fr: "≈ 231 V", ok: true }, { en: "400 V", fr: "400 V", ok: false }, { en: "120 V", fr: "120 V", ok: false }],
      explain: { en: "V_ph = V_L / √3 = 400 / 1.732 ≈ 231 V.", fr: "V_ph = V_L / √3 = 400 / 1,732 ≈ 231 V." }
    }
  ],
  rlc_series: [
    {
      q: { en: "Which reactance decreases as AC frequency increases?", fr: "Quelle réactance diminue quand la fréquence AC augmente ?" },
      options: [{ en: "X_C (Capacitive)", fr: "X_C (Capacitive)", ok: true }, { en: "X_L (Inductive)", fr: "X_L (Inductive)", ok: false }, { en: "R (Resistance)", fr: "R (Résistance)", ok: false }],
      explain: { en: "X_C = 1 / (2πfC), so higher frequency reduces X_C.", fr: "X_C = 1 / (2πfC) : elle diminue quand f augmente." }
    }
  ],
  diode_rectifier: [
    {
      q: { en: "What marks the cathode terminal on most cylindrical diodes?", fr: "Qu'est-ce qui identifie la cathode sur une diode cylindrique ?" },
      options: [{ en: "Silver/white band", fr: "Anneau argenté/blanc", ok: true }, { en: "Red dot", fr: "Point rouge", ok: false }, { en: "Longer body", fr: "Corps plus long", ok: false }],
      explain: { en: "The cathode band marks the exit side for conventional positive current.", fr: "L'anneau cathode indique le côté sortie du courant positif." }
    }
  ]
};

export const MODEL_NOTES = {
  ohm: {
    en: "Ohmic (linear, constant-temperature) resistive load under DC steady state. Conventional current (+ → −) is shown; electrons physically drift in the opposite direction.",
    fr: "Charge résistive ohmique (linéaire, température constante) en régime continu. Le sens conventionnel (+ → −) est affiché ; les électrons dérivent en sens inverse."
  },
  power: {
    en: "Purely resistive load (cos φ = 1), so active power P = V × I. Cost estimate uses a flat tariff without tier brackets or reactive penalties.",
    fr: "Charge purement résistive (cos φ = 1), donc P = V × I. Le coût est estimé avec un tarif linéaire sans tranches ni pénalités."
  },
  kirchhoff: {
    en: "Lumped-element DC model with ideal zero-resistance wires and voltage source. KCL applies at every junction; KVL applies to any closed loop.",
    fr: "Modèle DC à constantes localisées avec fils et source idéaux sans résistance interne. KCL s'applique aux nœuds, KVL aux mailles fermées."
  },
  series_parallel: {
    en: "Ideal bulbs modeled as constant linear resistances R₁ and R₂. Real incandescent filaments increase resistance as they heat up.",
    fr: "Ampoules modélisées par des résistances linéaires constantes R₁ et R₂. En réalité, la résistance d'un filament augmente avec la température."
  },
  ac_power: {
    en: "Single-phase sinusoidal steady state (50/60 Hz). Values V and I are RMS magnitudes; φ is the lagging inductive phase angle.",
    fr: "Régime sinusoïdal monophasé établi (50/60 Hz). V et I sont des valeurs efficaces (RMS) ; φ est le déphasage inductif arrière."
  },
  faraday: {
    en: "Finite solenoid approximation: L = μ₀·μᵣ·N²·A / ℓ with μᵣ = 200 (effective silicon-steel core), ℓ = 0.12 m, r = 0.02 m. V_L = X_L·I is the steady-state RMS reactive voltage drop (zero winding resistance).",
    fr: "Approximation de solénoïde fini : L = μ₀·μᵣ·N²·A / ℓ avec μᵣ = 200 (noyau acier silicium), ℓ = 0,12 m, r = 0,02 m. V_L = X_L·I est la chute réactive RMS (résistance interne négligée)."
  },
  voltage_divider: {
    en: "Unloaded (open-circuit) resistive divider. Connecting a low-impedance load across V_out will pull the output voltage lower than predicted.",
    fr: "Pont diviseur à vide (sans charge). Une charge de faible impédance sur V_out fera chuter la tension réelle en dessous du calcul."
  },
  capacitor_rc: {
    en: "Ideal DC step charging with zero initial voltage V_c(0) = 0 V and zero leakage/ESR. 3D animation time is scaled smoothly for large τ values.",
    fr: "Charge idéalement échelon DC avec V_c(0) = 0 V, sans fuites ni ESR. Le temps d'animation 3D est mis à l'échelle pour les grandes valeurs de τ."
  },
  transformer: {
    en: "Ideal AC transformer: 100% magnetic coupling, zero copper/core losses (P_in = P_out). Real transformers exhibit 2–8% losses and magnetizing current.",
    fr: "Transformateur AC idéal : couplage magnétique 100 %, sans pertes cuivre ni fer (P_in = P_out). En pratique, comptez 2 à 8 % de pertes."
  },
  three_phase: {
    en: "Balanced symmetrical 3-phase sinusoidal system (L1, L2, L3 separated by 120°). V_L is line-to-line RMS voltage; V_phase = V_L / √3 for a star (Y) connection.",
    fr: "Système triphasé sinusoïdal équilibré (L1, L2, L3 déphasées de 120°). V_L est la tension composée RMS ; V_simple = V_L / √3 en couplage étoile (Y)."
  },
  rlc_series: {
    en: "Ideal linear series RLC circuit driven by a 24 V RMS sinusoidal source. Zero parasitic winding resistance or dielectric loss.",
    fr: "Circuit RLC série linéaire idéal alimenté en 24 V RMS sinusoïdal. Sans pertes parasites internes."
  },
  diode_rectifier: {
    en: "Constant-voltage-drop silicon diode model (V_f = 0.7 V) feeding a resistive load without a smoothing filter capacitor.",
    fr: "Modèle de diode silicium à seuil constant (V_f = 0,7 V) sur charge résistive pure sans condensateur de filtrage."
  },
  bridge_rectifier: {
    en: "Idealized 4-diode silicon bridge (2 × 0.7 V = 1.4 V total forward drop per half-cycle) feeding a resistive load.",
    fr: "Pont de 4 diodes silicium (chute totale 2 × 0,7 V = 1,4 V par alternance) sur charge résistive."
  },
  cap_filter: {
    en: "Linear ripple approximation V_r ≈ I_dc / (2fC) assuming small ripple relative to peak voltage and constant load current.",
    fr: "Approximation linéaire V_r ≈ I_dc / (2fC) valable pour une faible ondulation devant la tension crête."
  },
  zener_regulator: {
    en: "Ideal piecewise-linear Zener model with sharp breakdown at V_z (zero dynamic Zener resistance r_z).",
    fr: "Modèle Zener idéal à coude franc à V_z (résistance dynamique r_z négligée)."
  },
  dc_motor: {
    en: "Simplified permanent-magnet DC motor model with constant k = 0.12 V·s/rad. Load 1.0 = 1.2 N·m of torque, so I_a = T / k; losses other than R_a are neglected.",
    fr: "Modèle simplifié de moteur DC à aimants permanents (constante k = 0,12 V·s/rad). Charge 1,0 = 1,2 N·m, donc I_a = T / k ; seules les pertes dans R_a sont comptées."
  },
  star_delta: {
    en: "Balanced 3-phase inductive winding model ignoring transient switching arcs and magnetic saturation.",
    fr: "Modèle triphasé équilibré sans régime transitoire ni saturation magnétique."
  },
  solar_pv: {
    en: "Single-panel simplified MPPT model (V_mp ≈ 0.8·V_oc, I_mp ≈ 0.92·I_sc) at 25 °C standard test temperature.",
    fr: "Modèle simplifié MPPT à 25 °C (V_mp ≈ 0,8·V_oc, I_mp ≈ 0,92·I_sc)."
  }
};

export const GUIDED_EXPERIMENTS = {
  ohm: {
    en: [
      "Set Voltage (V) to 24 V and Resistance (R) to 12 Ω → confirm I = 2.00 A.",
      "Double R to 24 Ω → watch current drop in half and electrons slow down.",
      "Lower R to 6 Ω → observe power P jump 4× and the 3D resistor glow hotter."
    ],
    fr: [
      "Réglez V = 24 V et R = 12 Ω → vérifiez I = 2,00 A.",
      "Doublez R à 24 Ω → observez I divisé par 2 et les électrons ralentir.",
      "Réduisez R à 6 Ω → la puissance P est multipliée par 4 et la résistance rougit."
    ]
  },
  power: {
    en: [
      "Set V = 220 V and I = 10 A → verify P = 2200 W (2.2 kW).",
      "Increase daily usage to 8 h/day → check monthly kWh and tariff cost.",
      "Observe the kWh meter rotor speed directly tracking active power."
    ],
    fr: [
      "Réglez V = 220 V et I = 10 A → vérifiez P = 2200 W (2,2 kW).",
      "Augmentez la durée à 8 h/j → observez les kWh et le coût mensuel.",
      "Constatez que la vitesse du disque suit la puissance active."
    ]
  },
  kirchhoff: {
    en: [
      "In KCL mode, set R₁ = 12 Ω and R₂ = 24 Ω → verify I_tot = I₁ + I₂.",
      "Switch to KVL mode → confirm the sum of glowing drop pillars V₁ + V₂ = V_s.",
      "Make R₁ = R₂ → notice both branches share equal current (KCL) and voltage (KVL)."
    ],
    fr: [
      "En Loi des Nœuds (KCL), réglez R₁ = 12 Ω et R₂ = 24 Ω → vérifiez I_tot = I₁ + I₂.",
      "Passez en Loi des Mailles (KVL) → vérifiez V₁ + V₂ = V_s sur les piliers.",
      "Mettez R₁ = R₂ → les courants (KCL) et tensions (KVL) deviennent égaux."
    ]
  },
  series_parallel: {
    en: [
      "Compare Series vs Parallel at V = 24 V, R₁ = 10 Ω, R₂ = 20 Ω.",
      "Notice R_eq is larger in Series (30 Ω) and smaller in Parallel (6.67 Ω).",
      "Observe bulb brightness & total current jumping dramatically in Parallel."
    ],
    fr: [
      "Comparez Série vs Parallèle à V = 24 V, R₁ = 10 Ω, R₂ = 20 Ω.",
      "R_eq est plus grande en Série (30 Ω) et plus faible en Parallèle (6,67 Ω).",
      "Observez la luminosité et le courant total augmenter fortement en Parallèle."
    ]
  },
  ac_power: {
    en: [
      "Set φ = 0° → confirm cos φ = 1.00, Q = 0 VAR, and waves overlap in phase.",
      "Increase φ to 45° → see active power P equal reactive power Q.",
      "Watch the 3D Power Triangle hypotenuse S stay constant for fixed V and I."
    ],
    fr: [
      "Réglez φ = 0° → cos φ = 1,00, Q = 0 VAR et les ondes sont en phase.",
      "Montez φ à 45° → la puissance active P égale la puissance réactive Q.",
      "Observez l'hypoténuse S rester constante à V et I fixés."
    ]
  },
  faraday: {
    en: [
      "Double coil turns (N = 10 → 20) → verify inductance L quadruples (N² law).",
      "Double frequency (f = 50 → 100 Hz) → confirm reactance X_L doubles linearly.",
      "Watch the live X_L vs f curve update as you sweep frequency."
    ],
    fr: [
      "Doublez les spires (N = 10 → 20) → L est multipliée par 4 (loi en N²).",
      "Doublez la fréquence (f = 50 → 100 Hz) → X_L double linéairement.",
      "Suivez la courbe X_L en fonction de f sur le graphe."
    ]
  },
  voltage_divider: {
    en: [
      "Test the classic ESP32 divider: V_in = 5 V, R₁ = 10 kΩ, R₂ = 20 kΩ → 3.33 V.",
      "Increase R₂ above 20 kΩ → watch the amber warning trigger (> 3.35 V).",
      "Keep R₁ = R₂ at any V_in → confirm output is always exactly 50%."
    ],
    fr: [
      "Testez le pont ESP32 : V_in = 5 V, R₁ = 10 kΩ, R₂ = 20 kΩ → 3,33 V.",
      "Montez R₂ > 20 kΩ → observez l'alerte ambre (> 3,35 V).",
      "Mettez R₁ = R₂ → la sortie vaut toujours exactement 50 % de V_in."
    ]
  },
  capacitor_rc: {
    en: [
      "Set R = 10 kΩ and C = 100 µF → confirm τ = 1.00 s and 5τ = 5.00 s.",
      "Double C to 200 µF → see both τ and stored energy (E = ½CV²) double.",
      "Inspect the live charging curve marking 63.2% at 1τ and 99.3% at 5τ."
    ],
    fr: [
      "Réglez R = 10 kΩ et C = 100 µF → vérifiez τ = 1,00 s et 5τ = 5,00 s.",
      "Doublez C à 200 µF → τ et l'énergie stockée (E = ½CV²) doublent.",
      "Observez 63,2 % à 1τ et 99,3 % à 5τ sur la courbe de charge."
    ]
  },
  transformer: {
    en: [
      "Set N₁ = 12, N₂ = 6 (Step-Down) → verify V₂ = ½ V₁ and I₁ = ½ I₂.",
      "Swap to N₁ = 6, N₂ = 12 (Step-Up) → see V₂ double while power S stays matched.",
      "Set N₁ = N₂ → confirm 1:1 galvanic isolation mode."
    ],
    fr: [
      "Réglez N₁ = 12, N₂ = 6 (Abaisseur) → vérifiez V₂ = ½ V₁ et I₁ = ½ I₂.",
      "Inversez N₁ = 6, N₂ = 12 (Élévateur) → V₂ double à puissance égale.",
      "Mettez N₁ = N₂ → mode transformateur d'isolement 1:1."
    ]
  },
  three_phase: {
    en: [
      "Set V_L = 400 V → verify star phase voltage V_ph = V_L / √3 ≈ 231 V.",
      "Lower cos φ from 0.95 to 0.65 → watch reactive power Q surge sharply.",
      "Watch the green I_L1 wave shift behind L1 (red) in both 3D and graph views."
    ],
    fr: [
      "Réglez V_L = 400 V → vérifiez la tension simple V_ph = V_L / √3 ≈ 231 V.",
      "Baissez cos φ de 0,95 à 0,65 → observez la hausse brutale de Q.",
      "Suivez l'onde verte I_L1 qui se décale derrière L1 (rouge)."
    ]
  },
  rlc_series: {
    en: [
      "Keep L = 100 mH and C = 100 µF → note f₀ ≈ 50.3 Hz.",
      "Set Frequency f = 50 Hz → verify X_L ≈ X_C and Z drops to R (minimum).",
      "Sweep f above and below f₀ and watch Z rise on the live impedance curve."
    ],
    fr: [
      "Gardez L = 100 mH et C = 100 µF → notez f₀ ≈ 50,3 Hz.",
      "Réglez f = 50 Hz → vérifiez X_L ≈ X_C et Z minimale (= R).",
      "Variez f autour de f₀ et observez la courbe Z(f) en direct."
    ]
  },
  diode_rectifier: {
    en: [
      "Set AC Input to 12 V RMS → confirm V_peak ≈ 16.97 V and V_out_peak ≈ 16.27 V.",
      "Check average DC output V_dc ≈ 5.18 V.",
      "Notice the 3D green wave keeps only positive half-cycles."
    ],
    fr: [
      "Réglez l'entrée AC à 12 V RMS → vérifiez V_peak ≈ 16,97 V et V_out_peak ≈ 16,27 V.",
      "Vérifiez la tension moyenne V_dc ≈ 5,18 V.",
      "Observez l'onde verte 3D ne conserver que les alternances positives."
    ]
  }
};

export const PRESETS = {
  ohm: [
    { label: { en: "Low R (6 Ω)", fr: "R faible (6 Ω)" }, values: { V: 24, R: 6 } },
    { label: { en: "Standard", fr: "Standard" }, values: { V: 24, R: 12 } },
    { label: { en: "Overload", fr: "Surcharge" }, values: { V: 120, R: 20 } }
  ],
  voltage_divider: [
    { label: { en: "ESP32 5V→3.3V", fr: "ESP32 5V→3,3V" }, values: { Vin: 5, R1: 10, R2: 20 } },
    { label: { en: "50 / 50", fr: "50 / 50" }, values: { Vin: 12, R1: 10, R2: 10 } },
    { label: { en: "Over 3.3V", fr: "Alerte >3,3V" }, values: { Vin: 5, R1: 10, R2: 35 } }
  ],
  transformer: [
    { label: { en: "Step-Down", fr: "Abaisseur" }, values: { V1: 230, N1: 12, N2: 6, I2: 4 } },
    { label: { en: "Step-Up", fr: "Élévateur" }, values: { V1: 115, N1: 6, N2: 12, I2: 4 } },
    { label: { en: "Isolation 1:1", fr: "Isolement 1:1" }, values: { V1: 230, N1: 10, N2: 10, I2: 4 } }
  ],
  ac_power: [
    { label: { en: "Resistive (0°)", fr: "Résistif (0°)" }, values: { V: 230, I: 12, phi: 0 } },
    { label: { en: "Balanced (45°)", fr: "Équilibré (45°)" }, values: { V: 230, I: 12, phi: 45 } },
    { label: { en: "Inductive (70°)", fr: "Inductif (70°)" }, values: { V: 230, I: 18, phi: 70 } }
  ],
  capacitor_rc: [
    { label: { en: "Fast (0.2s)", fr: "Rapide (0,2s)" }, values: { V: 12, R: 2, C: 100 } },
    { label: { en: "Medium (2.2s)", fr: "Moyen (2,2s)" }, values: { V: 12, R: 10, C: 220 } },
    { label: { en: "Slow (10s)", fr: "Lent (10s)" }, values: { V: 24, R: 20, C: 500 } }
  ],
  rlc_series: [
    { label: { en: "Resonance (50Hz)", fr: "Résonance (50Hz)" }, values: { R: 30, L: 100, C: 100, f: 50 } },
    { label: { en: "Capacitive (25Hz)", fr: "Capacitif (25Hz)" }, values: { R: 30, L: 100, C: 100, f: 25 } },
    { label: { en: "Inductive (120Hz)", fr: "Inductif (120Hz)" }, values: { R: 30, L: 100, C: 100, f: 120 } }
  ]
};

export const WORKED_EXAMPLES = {
  ohm: {
    en: "Given V = 24 V, R = 12 Ω → I = V / R = 24 / 12 = 2.00 A | P = V × I = 24 × 2 = 48.0 W.",
    fr: "V = 24 V, R = 12 Ω → I = V / R = 24 / 12 = 2,00 A | P = V × I = 24 × 2 = 48,0 W."
  },
  power: {
    en: "Given V = 220 V, I = 5 A, t = 4 h/day → P = 1100 W | E/day = 4.40 kWh | E/month = 132 kWh.",
    fr: "V = 220 V, I = 5 A, t = 4 h/j → P = 1100 W | E/jour = 4,40 kWh | E/mois = 132 kWh."
  },
  kirchhoff: {
    en: "KCL: V = 24 V, R₁ = 12 Ω, R₂ = 24 Ω → I₁ = 2 A, I₂ = 1 A, I_tot = 3 A. KVL: V₁ = 8 V, V₂ = 16 V → V₁ + V₂ = 24 V.",
    fr: "KCL : V = 24 V, R₁ = 12 Ω, R₂ = 24 Ω → I₁ = 2 A, I₂ = 1 A, I_tot = 3 A. KVL : V₁ = 8 V, V₂ = 16 V → V₁ + V₂ = 24 V."
  },
  series_parallel: {
    en: "V = 24 V, R₁ = 10 Ω, R₂ = 20 Ω → Series: R_eq = 30 Ω, I = 0.8 A (V₁ = 8 V, V₂ = 16 V). Parallel: R_eq = 6.67 Ω, I_tot = 3.6 A (I₁ = 2.4 A, I₂ = 1.2 A).",
    fr: "V = 24 V, R₁ = 10 Ω, R₂ = 20 Ω → Série : R_eq = 30 Ω, I = 0,8 A (V₁ = 8 V, V₂ = 16 V). Parallèle : R_eq = 6,67 Ω, I_tot = 3,6 A."
  },
  ac_power: {
    en: "V = 230 V, I = 12 A, φ = 35° → S = 2760 VA | P = 2760 × cos(35°) = 2261 W | Q = 1583 VAR | cos φ = 0.819.",
    fr: "V = 230 V, I = 12 A, φ = 35° → S = 2760 VA | P = 2261 W | Q = 1583 VAR | cos φ = 0,819."
  },
  faraday: {
    en: "N = 12, μᵣ = 200, A = π(0.02)², ℓ = 0.12 m → L = 0.38 mH | At f = 50 Hz: X_L = 2π·50·L = 0.12 Ω.",
    fr: "N = 12, μᵣ = 200, A = π(0,02)², ℓ = 0,12 m → L = 0,38 mH | À f = 50 Hz : X_L = 0,12 Ω."
  },
  voltage_divider: {
    en: "V_in = 5 V, R₁ = 10 kΩ, R₂ = 20 kΩ → V_out = 5 × 20 / (10 + 20) = 3.33 V (safe for ESP32 ADC).",
    fr: "V_in = 5 V, R₁ = 10 kΩ, R₂ = 20 kΩ → V_out = 5 × 20 / 30 = 3,33 V (sûr pour ESP32)."
  },
  capacitor_rc: {
    en: "R = 10 kΩ, C = 220 µF → τ = 2.20 s (63.2%) | 5τ = 11.0 s (99.3%) | E = ½CV² = 15.84 mJ at 12 V.",
    fr: "R = 10 kΩ, C = 220 µF → τ = 2,20 s (63,2 %) | 5τ = 11,0 s (99,3 %) | E = 15,84 mJ à 12 V."
  },
  transformer: {
    en: "V₁ = 230 V, N₁ = 12, N₂ = 6, I₂ = 4 A → k = 0.5 | V₂ = 115 V | I₁ = 2.0 A | S = 460 VA.",
    fr: "V₁ = 230 V, N₁ = 12, N₂ = 6, I₂ = 4 A → k = 0,5 | V₂ = 115 V | I₁ = 2,0 A | S = 460 VA."
  },
  three_phase: {
    en: "V_L = 400 V, I_L = 16 A, cos φ = 0.85 → S = 11.09 kVA | P = 9.42 kW | V_ph = 230.9 V.",
    fr: "V_L = 400 V, I_L = 16 A, cos φ = 0,85 → S = 11,09 kVA | P = 9,42 kW | V_ph = 230,9 V."
  },
  rlc_series: {
    en: "R = 30 Ω, L = 100 mH, C = 100 µF → f₀ = 1/(2π√(0.1·10⁻⁴)) = 50.3 Hz where Z = R = 30 Ω.",
    fr: "R = 30 Ω, L = 100 mH, C = 100 µF → f₀ = 50,3 Hz où Z = R = 30 Ω."
  },
  diode_rectifier: {
    en: "V_rms = 12 V → V_peak = 16.97 V | V_out_peak = 16.27 V | V_dc ≈ 16.27 / π = 5.18 V.",
    fr: "V_rms = 12 V → V_peak = 16,97 V | V_out_peak = 16,27 V | V_dc ≈ 5,18 V."
  },
  bridge_rectifier: {
    en: "V_rms = 12 V, f = 50 Hz → V_out_pk = 16.97 − 1.4 = 15.57 V | V_dc = 2×15.57 / π = 9.91 V | f_out = 100 Hz.",
    fr: "V_rms = 12 V, f = 50 Hz → V_out_pk = 15,57 V | V_dc = 9,91 V | f_out = 100 Hz."
  },
  cap_filter: {
    en: "V_rms = 12 V, C = 1000 µF, R = 220 Ω → I_dc = 70.8 mA | V_r ≈ 0.71 V | V_dc ≈ 15.22 V.",
    fr: "V_rms = 12 V, C = 1000 µF, R = 220 Ω → I_dc = 70,8 mA | V_r ≈ 0,71 V | V_dc ≈ 15,22 V."
  },
  zener_regulator: {
    en: "V_in = 12 V, V_z = 5.1 V, R_s = 150 Ω, R_L = 330 Ω → I_s = 46 mA, I_L = 15.5 mA, I_z = 30.5 mA, P_z = 156 mW.",
    fr: "V_in = 12 V, V_z = 5,1 V, R_s = 150 Ω, R_L = 330 Ω → I_s = 46 mA, I_L = 15,5 mA, I_z = 30,5 mA, P_z = 156 mW."
  },
  dc_motor: {
    en: "V = 24 V, R_a = 1.2 Ω, load 0.35 (T = 0.42 N·m) → I_a = T/k = 3.5 A, E_b = 24 − 4.2 = 19.8 V.",
    fr: "V = 24 V, R_a = 1,2 Ω, charge 0,35 (T = 0,42 N·m) → I_a = T/k = 3,5 A, E_b = 24 − 4,2 = 19,8 V."
  },
  star_delta: {
    en: "V_L = 400 V, Z = 20 Ω → Star: I_L = 11.55 A (8.0 kVA). Delta: I_L = 34.64 A (24.0 kVA = 3× Star).",
    fr: "V_L = 400 V, Z = 20 Ω → Étoile : I_L = 11,55 A. Triangle : I_L = 34,64 A (×3)."
  },
  solar_pv: {
    en: "G = 800 W/m², V_oc = 36 V, I_sc_ref = 8 A → I_sc = 6.4 A | P_mp ≈ 28.8 × 5.89 = 169.6 W.",
    fr: "G = 800 W/m², V_oc = 36 V, I_sc_ref = 8 A → I_sc = 6,4 A | P_mp ≈ 169,6 W."
  }
};

export const COMMON_MISTAKES = {
  ohm: {
    en: "Using kΩ instead of Ω or mA instead of A without converting to SI units first.",
    fr: "Utiliser des kΩ ou mA sans convertir d'abord en unités SI (Ω et A)."
  },
  power: {
    en: "Confusing Power (W, instantaneous rate) with Energy (kWh, billed over time).",
    fr: "Confondre la puissance (W, instantanée) et l'énergie (kWh, cumulée dans le temps)."
  },
  kirchhoff: {
    en: "Ignoring current arrow direction signs when writing ΣI_in = ΣI_out at a node.",
    fr: "Oublier les signes de sens du courant lors de la loi des nœuds."
  },
  series_parallel: {
    en: "Adding parallel resistances directly (R₁ + R₂) instead of 1/R_eq = 1/R₁ + 1/R₂.",
    fr: "Additionner directement les résistances en parallèle au lieu d'utiliser les inverses."
  },
  ac_power: {
    en: "Using P = V × I directly in inductive AC circuits without multiplying by cos φ.",
    fr: "Utiliser P = V × I en AC inductif sans multiplier par cos φ."
  },
  faraday: {
    en: "Assuming inductance L scales linearly with N instead of N².",
    fr: "Croire que l'inductance L varie linéairement avec N au lieu de N²."
  },
  voltage_divider: {
    en: "Forgetting that a heavy load connected to V_out alters the divider ratio.",
    fr: "Oublier qu'une charge connectée à V_out fait chuter la tension réelle."
  },
  capacitor_rc: {
    en: "Confusing 1τ (63.2% charged) with full charge (~5τ = 99.3%).",
    fr: "Confondre 1τ (63,2 %) avec la charge complète (~5τ = 99,3 %)."
  },
  transformer: {
    en: "Trying to step DC voltage up or down with a standard AC iron-core transformer.",
    fr: "Essayer d'abaisser ou d'élever du DC avec un transformateur AC classique."
  },
  three_phase: {
    en: "Forgetting the √3 factor when computing 3-phase power from line voltage V_L.",
    fr: "Oublier le facteur √3 avec la tension composée V_L en triphasé."
  },
  rlc_series: {
    en: "Adding X_L and X_C instead of subtracting (X_L − X_C) in the impedance formula.",
    fr: "Additionner X_L et X_C au lieu de faire (X_L − X_C) dans Z."
  },
  diode_rectifier: {
    en: "Using V_rms directly instead of V_peak = V_rms × √2 when subtracting the 0.7 V drop.",
    fr: "Utiliser V_rms au lieu de V_peak = V_rms × √2 avant de soustraire 0,7 V."
  },
  bridge_rectifier: {
    en: "Subtracting only 0.7 V instead of 1.4 V (two diodes conduct simultaneously each half-cycle).",
    fr: "Soustraire seulement 0,7 V au lieu de 1,4 V (deux diodes conduisent en série)."
  },
  cap_filter: {
    en: "Using f instead of 2f in the full-wave ripple formula V_r ≈ I_dc / (2fC).",
    fr: "Oublier le facteur 2 dans la formule d'ondulation double alternance I_dc / (2fC)."
  },
  zener_regulator: {
    en: "Forgetting to check Zener power dissipation P_z = V_z × I_z when the load is disconnected.",
    fr: "Oublier de vérifier la puissance dissipée P_z = V_z × I_z à vide."
  },
  dc_motor: {
    en: "Thinking a DC motor keeps drawing the same high stall current at full speed.",
    fr: "Croire que le moteur consomme toujours le courant de démarrage à pleine vitesse."
  },
  star_delta: {
    en: "Connecting a 230/400 V motor in Delta directly on a 400 V grid (burns the windings!).",
    fr: "Brancher un moteur 230/400 V en Triangle sur du 400 V (surtension destructive)."
  },
  solar_pv: {
    en: "Multiplying V_oc × I_sc to estimate panel power instead of V_mp × I_mp.",
    fr: "Calculer la puissance avec V_oc × I_sc au lieu de V_mp × I_mp."
  }
};
