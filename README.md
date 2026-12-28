<div align="center">

# ⚡ Electro3D Lab 4.2

**Interactive 3D Electrical Engineering Virtual Laboratory**

![Three.js](https://img.shields.io/badge/3D-Three.js%20PBR-000000?style=for-the-badge&logo=three.js&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Modules](https://img.shields.io/badge/3D%20Modules-18-38BDF8?style=for-the-badge)
![Tests](https://img.shields.io/badge/Automated%20Tests-7%2F7%20Pass-22C55E?style=for-the-badge)
![Bilingual](https://img.shields.io/badge/Language-EN%20%2F%20FR-0969DA?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge)

</div>

---

## Overview

**Electro3D Lab 4.2** is a zero-build, web-based interactive 3D electrical engineering laboratory built with **Three.js (PBR lighting, shadows & procedural textures)**, native **HTML5 Canvas engineering graphs**, a **Modified Nodal Analysis (MNA)** DC solver, virtual measurement instruments, troubleshooting scenarios, and validated engineering calculators — deployable directly to **GitHub Pages**.

---

## Workspace Views (5 Tabs)

1. **3D Lab** — **18 interactive 3D modules** across Electrical Fundamentals, AC Circuits, Semiconductors & Power Electronics, Electrical Machines, Industrial Electricity, and Renewable Energy.
2. **Transient** — Live RC Charge, RC Discharge, RL Step, and Series RLC (RK4) transient response laboratory.
3. **Instruments** — Synchronized **Digital Multimeter** (`V`, `I`, `Ω`) and **Virtual Oscilloscope** (`CH1: V(t)`, `CH2: I(t)`, timebase & gain).
4. **Troubleshoot** — 4 bilingual fault diagnosis scenarios with readings, hints, and interactive diagnosis quiz.
5. **Tools** — **10 validated engineering calculators** with unit labels, warnings, and copy actions.

---

## Key Features

- **18 Interactive 3D Modules** (`js/data.js`, `js/scenes.js`, `js/charts.js`):
  - **Fundamentals:** Ohm's Law, Power & Energy, Kirchhoff's Laws (KCL & KVL), Series & Parallel, Voltage Divider.
  - **AC & Electromagnetism:** AC Power Triangle, Magnetism & Induction, Capacitor & RC, AC Transformer, 3-Phase Power, Series RLC Resonance.
  - **Semiconductors & Power Electronics:** Diode & Rectifier, Full-Wave Bridge Rectifier, Capacitor Filtering, Zener Voltage Regulator.
  - **Machines, Industrial & Renewables:** DC Motor & Back-EMF, Star–Delta Starter (Y–Δ), Solar PV & MPPT.
- **Terminal-to-Terminal 3D Wiring**: `getTerminalWorldPosition()` routing with brass binding lugs and zero wires intersecting component bodies.
- **Dark Mode Primary + Full Light Theme**: Deep-navy Dark theme default with a complete Light engineering theme toggle (`☾ / ☀`, persisted in `localStorage`).
- **Simulation Controls**: `Pause / Resume` (`Space`), Speed (`0.5×`, `1×`, `2×`, `4×`), `Reset View` (`R`), `Fullscreen` (`F`), one-click Presets, and CSV export.
- **Bilingual (EN / FR)**: Complete English and French UI, lessons, worked examples, common mistakes, quizzes, and troubleshooting scenarios.

---

## Physics & Engineering Accuracy

- **MNA DC Solver (`js/solver.js`)**: Verified nodal analysis solver (`solveDCNodal`) + complex AC impedance (`computeACImpedance`).
- **Magnetism & Induction (`faraday`)**: Finite-solenoid equation `L = μ₀·μᵣ·N²·A / ℓ` (`μᵣ = 200`, `ℓ = 0.12 m`, `r = 0.02 m`).
- **Voltage Divider (`voltage_divider`)**: Dynamically flags `V_out > 3.35 V` for 3.3 V microcontroller safety and documents the unloaded open-circuit assumption.
- **AC Transformer (`transformer`)**: Explicitly modeled as an ideal transformer (`P_in = P_out`), with localized EN/FR step-up/step-down labels.
- **Semiconductors**: Silicon diode drop (`0.7 V` half-wave / `1.4 V` full-wave bridge), capacitor ripple approximation `V_r ≈ I_dc / (2fC)`, and Zener shunt regulation check (`I_z > 0`).
- **Machines & Renewables**: DC motor Back-EMF `E_b = V − I_a·R_a`, Star–Delta ratio `I_Δ = 3 × I_Y`, and Solar PV irradiance scaling `I_sc ∝ G`.

---

## Run Locally, Test & Deploy

```bash
cd electro3d-lab

# Run automated validation suite (requires Node.js)
node tests/validate.mjs

# Start local dev server
python -m http.server 8000
# Open http://localhost:8000
```

**GitHub Pages:** Push to a public repository → **Settings → Pages** → select `main` / `(root)` → **Save**.

---

## Project Structure

```text
electro3d-lab/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js              # App router, themes, i18n, search, quiz & CSV export
│   ├── charts.js           # Native Canvas live engineering graphs (18 modules)
│   ├── data.js             # 18 modules, quizzes, worked examples & EN/FR text
│   ├── instruments.js      # Virtual Digital Multimeter & Oscilloscope
│   ├── scenes.js           # Three.js PBR scenes & terminal-to-terminal wiring
│   ├── solver.js           # MNA DC nodal solver & complex AC impedance
│   ├── tools.js            # 10 validated engineering calculators
│   ├── transient.js        # RC / RL / RLC (RK4) transient response lab
│   └── troubleshooting.js  # Fault diagnosis scenarios
├── tests/
│   └── validate.mjs        # Automated math & solver test suite (7 tests)
├── LICENSE
├── PROJECT_SUMMARY.md
└── README.md
```

---

## Roadmap (Not Yet Implemented)

- Interactive drag-and-drop 2D/3D circuit editor.
- PDF engineering report generator.
- Save/load/share project JSON import & export.

---

**Author:** Bilal Lamzaouak  
**License:** [MIT](LICENSE)
