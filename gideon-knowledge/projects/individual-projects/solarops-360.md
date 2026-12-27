---
title: "SolarOps360: Unified Solar Planning Platform"
id: "solar-ops-360"
category: "projects"
project_status: "Experimental Prototype"
status: "needs-review"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["solar-pv", "digital-twin", "prototype", "streamlit", "dash", "pvlib", "scada"]
---

# SolarOps360: Unified Solar Planning Platform

## 1. Project Name
SolarOps360: Unified Solar Planning Platform

## 2. Short Description
A Lab-stage architectural blueprint and experimental prototype exploring a unified platform for end-to-end solar PV project lifecycle management—spanning site feasibility, energy simulation, financial modelling, and SCADA/IoT monitoring concepts.

## 3. Objective
Design and validate a modular architecture that consolidates fragmented solar EPC, asset management, and O&M workflows into one cohesive platform.

## 4. Problem Being Addressed
Solar project teams typically juggle disconnected software tools for site mapping, yield simulation, financial payback spreadsheets, and real-time SCADA/O&M monitoring, creating data silos and inconsistencies.

## 5. Motivation
To practice end-to-end product ownership and systems architecture by authoring a full Product Requirements Document (PRD), a 16-step roadmap, and a modular UI prototype.

## 6. Technologies and Tools
**Current definitive architecture: `[NEEDS INPUT]` (unresolved conflict across repository sources)**

Neither of the following repository references is selected as the definitive current architecture:
- **Documented prototype stack** *(sources: `src/data/lab.js` and `media/Project Summaries/Project SolarOps-360.md`)*: Python, Streamlit and Dash/Plotly prototypes, `pvlib`, Modbus (`pyModbusTCP`), PVGIS, Open-Meteo, with modular `ui.py` / `logic.py` separation and planned FastAPI/InfluxDB layers.
- **Unverified claim in portfolio home data** *(source: `src/data/home.js`)*: References a "React+Supabase ecosystem" with modular simulation and financial layers. This claim is preserved as unverified pending confirmation.

## 7. Architecture and Implementation
Per `media/Project Summaries/Project SolarOps-360.md` and `src/data/lab.js`, the prototype is structured around 14 engineering modules covering 33 scoped features (from `site_mapping` and `simulation_engine` to `financial_model` and `alerts_faults`), separating UI shells from domain logic files (`ui.py` vs. `logic.py`) with centralized configuration registries. Whether a React + Supabase implementation exists remains unverified (`[NEEDS INPUT]`).

## 8. Key Features
- **Documented in prototype**: Multi-module UI shell evaluated in Python (Streamlit and Dash/Plotly), sidebar navigation, KPI card layouts, PRD, and 16-step technical roadmap.
- **Scoped / Blueprinted (not verified as production SCADA)**: End-to-end `pvlib` yield simulation, 25-year IRR/LCOE modelling, Modbus/MQTT live telemetry ingestion, predictive maintenance, and fault alerts.

## 9. Sheri's Contribution
Product Architect and Lead Developer responsible for the PRD, 16-step roadmap, 14-module architecture design, and comparative UI prototyping.

## 10. Current Development Status
**Experimental Prototype** (Ongoing / Lab Stage — conceptual blueprint and prototype, NOT a completed production SCADA platform).

## 11. Challenges and Technical Decisions
- **Framework evaluation**: Built comparative UI prototypes in both Streamlit and Dash to evaluate trade-offs for dense engineering dashboards.
- **Unresolved architecture record**: Current definitive technology stack remains `[NEEDS INPUT]` due to the unresolved discrepancy between the documented Python/Streamlit/Dash/PVLib/Modbus prototype (`lab.js`, project summary) and the unverified React/Supabase mention (`home.js`).

## 12. Future Improvements
`[NEEDS INPUT]` — Confirm current target stack and whether backend integrations (e.g., FastAPI, InfluxDB, live SCADA connectors, or Supabase) are actively planned.

## 13. Public Repository and Demonstration Links
- **GitHub Repository**: `[NEEDS INPUT]` *(not published in `src/data/lab.js`; `home.js` has `#`)*
- **Live Demo**: `[NEEDS INPUT]` *(not published in `src/data/lab.js`; `home.js` has `#`)*
