# Electro3D Lab 4.2 — Project Summary

> **Interactive 3D Virtual Electrical Engineering Laboratory**  
> Built by **Bilal Lamzaouak**

---

## 1. Overview

**Electro3D Lab 4.2** is a zero-build, web-based interactive 3D electrical engineering platform built with **Three.js (PBR)**, **HTML5**, **CSS3**, **native Canvas graphs**, a **Modified Nodal Analysis (MNA)** solver, and **JavaScript (ES Modules)**.

- **Languages:** Bilingual (**English** default / **French** toggle)
- **Themes:** **Dark Mode** primary + complete **Light Engineering Mode** (`☾ / ☀`, persisted in `localStorage`)
- **Automated Validation:** `node tests/validate.mjs` (**7 / 7 PASS**)
- **Deployment:** Zero-build, ready for **GitHub Pages**
- **License:** MIT (`© 2026 Bilal Lamzaouak`)

---

## 2. Included 3D Modules (18 Interactive Experiments)

| # | Module | Level | Main Formula | 3D Visualization |
|---|---|---|---|---|
| 01 | **Ohm's Law** | Beginner | `V = R × I` | Terminal-to-terminal wiring + glowing ceramic resistor (`P = R·I²`) |
| 02 | **Power & Energy** | Beginner | `P = V × I`, `E = P × t` | Spinning kWh meter disc wired to a screw-base bulb + cost estimator |
| 03 | **Kirchhoff's Laws (KCL & KVL)** | Beginner | `ΣI_in = ΣI_out`, `ΣV = 0` | Branching currents at Node A/B (**KCL**) & voltage-drop pillars (**KVL**) |
| 04 | **Series & Parallel Circuits** | Beginner | `R_eq` | Terminal-to-terminal Series & Parallel bulbs with live current speed |
| 05 | **AC Power Triangle** | Intermediate | `S² = P² + Q²`, `cos φ` | Phase-shifted `V(t)` / `I(t)` sine waves + live Power Triangle (`P, Q, S`) |
| 06 | **Magnetism & Induction** | Intermediate | `L = μ₀μᵣN²A/ℓ`, `X_L = 2πfL` | Finite-solenoid copper coil with pulsing magnetic flux rings |
| 07 | **Voltage Divider** | Beginner | `V_out = V_in·R₂/(R₁+R₂)` | Vertical divider with `VCC`/`GND` & ESP32 `3.3 V` safety warning |
| 08 | **Capacitor & RC Circuit** | Intermediate | `τ = R × C` | Parallel-plate capacitor with animated electric-field charging (`1τ / 5τ`) |
| 09 | **AC Transformer** | Intermediate | `V₂/V₁ = N₂/N₁` | Laminated silicon-steel core, dynamic coils & orbiting magnetic flux loop |
| 10 | **3-Phase Power** | Intermediate | `P = √3·V·I·cos φ` | Balanced `120°`-shifted waves (`L1, L2, L3`) + lagging `I_L1 (φ)` wave |
| 11 | **Series RLC Resonance** | Intermediate | `Z = √(R² + (X_L − X_C)²)` | Series `R-L-C` circuit pulsing at resonance frequency `f₀` |
| 12 | **Diode & Rectifier** | Beginner | `V_dc ≈ 0.45·V_rms` | Half-wave silicon diode with cathode band & rectified DC output |
| 13 | **Full-Wave Bridge Rectifier** | Intermediate | `V_dc ≈ 2(V_pk − 1.4)/π` | 4-diode bridge with alternating conduction highlight (`D1+D2` / `D3+D4`) |
| 14 | **Capacitor Filtering** | Intermediate | `V_r ≈ I_dc / (2fC)` | Smoothing capacitor charging/discharging against load resistor |
| 15 | **Zener Voltage Regulator** | Intermediate | `I_z = I_s − I_L` | Reverse-biased Zener shunt regulation with overload warning |
| 16 | **DC Motor & Back-EMF** | Intermediate | `E_b = V − I_a·R_a` | Spinning DC motor with armature current, RPM & torque readout |
| 17 | **Star–Delta Starter (Y–Δ)** | Intermediate | `I_Δ = 3 × I_Y` | Three-phase winding toggle showing Star start vs Delta run |
| 18 | **Solar PV & MPPT** | Beginner | `P_max = V_mp × I_mp` | Irradiance-responsive solar panel & live I–V / P–V curve |

---

## 3. Additional Laboratory Workspaces

- **Transient Lab (`js/transient.js`)**: RC Charge, RC Discharge, RL Step, and Series RLC RK4 transient simulations.
- **Virtual Instruments (`js/instruments.js`)**: Digital Multimeter (`V`, `I`, `Ω`) & Virtual Oscilloscope (`CH1: V(t)`, `CH2: I(t)`, timebase & gain).
- **Troubleshooting Lab (`js/troubleshooting.js`)**: 4 bilingual fault diagnosis scenarios with readings, hints & quiz.

---

## 4. Engineering Tools (`Tools` View — 10 Validated Calculators)

1. **Cable Voltage Drop (`ΔV`)** — Single/Three-phase, Copper/Aluminum, IEC `%` check
2. **Power Factor Correction (`Qc`)** — Capacitor bank sizing (`kVAR`) & current reduction
3. **Ohm's Law & Power Solver** — `I`, `P`, `G` with copy button
4. **Equivalent Resistance (3 Resistors)** — Series & Parallel simultaneously
5. **Three-Phase Power (`3Φ`)** — `P`, `Q`, `S`, and star phase voltage (`V_L / √3`)
6. **RC Time Constant (`τ`)** — `1τ (63.2%)`, `5τ (99.3%)`, stored energy (`mJ`)
7. **Battery Runtime (`Ah`)** — Usable energy (`Wh`), runtime (`h`), average current (`A`)
8. **AC Impedance (Series RLC)** — `Z`, `X_L`, `X_C`, phase angle `φ`, and resonance frequency `f₀`
9. **Transformer Turns Ratio** — `V₂`, `I₂`, turns ratio `a`, and step-up/step-down detection
10. **Motor Efficiency & Torque** — `P_in`, `P_out`, efficiency `η`, and shaft torque (`N·m`)

---

## 5. Run Locally, Test & Deploy

```bash
cd electro3d-lab
node tests/validate.mjs
python -m http.server 8000
```

Open `http://localhost:8000` (press `Ctrl + F5` after updates).  
For **GitHub Pages**, push to a public repository → **Settings → Pages** → select `main` / `(root)` → **Save**.

---

## 6. Known Limitations / Roadmap

- Drag-and-drop 2D/3D circuit editor not yet implemented.
- PDF report generator not yet implemented.
- Versioned project JSON import/export not yet implemented.

---

**Author:** Bilal Lamzaouak  
**License:** MIT
