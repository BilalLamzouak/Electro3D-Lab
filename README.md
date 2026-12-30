# ⚡ Electro3D Lab

[![Tests](https://github.com/BilalLamzouak/Electro3D-Lab/actions/workflows/tests.yml/badge.svg)](https://github.com/BilalLamzouak/Electro3D-Lab/actions/workflows/tests.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-22c55e)
![No build step](https://img.shields.io/badge/build-none-38bdf8)

A virtual electrical engineering and industrial automation lab that runs in the browser, in **English, French and Arabic**.

**Live demo:** https://bilallamzouak.github.io/Electro3D-Lab/

![3D lab](docs/lab-3d.png)

## Features

| Area | What you can do |
|---|---|
| **3D Lab** | 18 interactive modules: Ohm, Kirchhoff, AC power, transformers, rectifiers, DC motor, star-delta, solar PV and more. Some scenes have a clickable switch and a voltmeter |
| **Advanced** | 13 lessons on network theorems, electronics, logic and industrial protection, most with a 3D view of the circuit |
| **Practice and Exam** | Random exercises with mistake diagnosis, learning path, timed exam marked out of 20 with PDF result |
| **PLC** | Ladder simulator with timers and a counter, driving an animated conveyor and water tank with hidden faults |
| **Grafcet** | Step and transition editor with AND branches, on the same processes |
| **IIoT** | Dashboard with trends, alarm journal and CSV export |
| **Builder, Transient, Instruments, Troubleshoot, Tools** | Draw DC and RLC circuits, transient responses, multimeter and oscilloscope, fault scenarios, 10 calculators |

It also works offline and can be installed (PWA), has dark and light themes, and saves projects as JSON.

| PLC with a simulated process | IIoT dashboard |
|---|---|
| ![PLC](docs/plc-process.png) | ![IIoT](docs/iiot.png) |

## Run locally

```bash
python -m http.server 8000     # then open http://localhost:8000
node tests/validate.mjs        # automated tests, Node 18+
```

After editing any app file, run `node tools/build-sw.mjs` to refresh the offline cache list. A test fails if you forget.

## Project layout

| Path | Content |
|---|---|
| `js/` | Application: 3D scenes, solvers, and one folder per feature (`plc`, `grafcet`, `plant`, `iiot`, `exam`, `lessons`, `practice`, `i18n`) |
| `tests/` | Automated tests for the calculation and simulation logic |
| `vendor/` | Three.js r160 and fonts, bundled so no CDN is needed |
| `tools/` | Service worker generator |

## Limitations

- These are teaching simulators. Do not use them to select real equipment or design real protection.
- IIoT data comes from the simulator. No hardware or MQTT connection yet.
- Exams are marked in the browser, so they are not tamper-proof.
- Not yet tested on a range of real phones and GPUs.

See [ROADMAP.md](ROADMAP.md) for version history and next steps.

## Author and license

Bilal Lamzaouak. Released under the [MIT License](LICENSE). Bundled Three.js and fonts keep their own licenses.
