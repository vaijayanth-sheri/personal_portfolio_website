---
title: "Solar PV Yield Calculator & Report Generator"
id: "pv-yield-calculator"
category: "projects"
project_status: "Completed"
status: "verified-from-repo"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["solar-pv", "pvlib", "pvgis", "streamlit", "reportlab", "bilingual"]
---

# Solar PV Yield Calculator & Report Generator

## 1. Project Name
Solar PV Yield Calculator *(listed in `src/data/projects.js` as Solar PV Yield report generator)*

## 2. Short Description
A bilingual (English/German) Python/Streamlit solar feasibility application using `pvlib` and PVGIS 5.3 TMY data to simulate 8,760 hours of annual PV generation and output automated PDF reports.

## 3. Objective
Bridge the gap between simplistic online solar calculators and expensive proprietary engineering software by delivering fast, physics-based feasibility assessments and client-ready reports.

## 4. Problem Being Addressed
Early-stage commercial and residential solar feasibility studies require accurate hourly physics simulations and clean client documentation without lengthy manual setup.

## 5. Motivation
To build a DACH-ready (EN/DE) feasibility tool supporting both rapid pre-sales estimates and detailed engineering parameter overrides.

## 6. Technologies and Tools
- **Interface & Visualization**: Python, Streamlit, Plotly
- **Physics & Data**: `pvlib` (NREL SPA, Perez transposition, SAPM thermal, PVWatts), Pandas, NumPy, Geopy
- **External Data**: PVGIS 5.3 API (Typical Meteorological Year / TMY)
- **Reporting**: ReportLab (automated multi-page PDFs with embedded PNG charts)

## 7. Architecture and Implementation
Modular Python architecture (`models/`, `services/`, `views/`): `Geopy/Streamlit Inputs -> PVGIS 5.3 API -> Pandas 8,760-Hour Cleaning & Interpolation -> pvlib Physics Simulation -> Plotly Visualizations & ReportLab Bilingual PDF / CSV Output`.

## 8. Key Features
- Automated 8,760-hour TMY retrieval from PVGIS 5.3 with Pandas resampling, linear interpolation, and forward/backward filling for missing hours.
- Physics-based solar positioning (NREL SPA), Perez irradiance transposition, SAPM cell temperature, and PVWatts DC/AC modelling.
- Dual UX modes: "Quick Mode" for fast estimates and "Pro Mode" for engineering overrides (albedo, transposition model, module type, DC/AC ratio).
- Full English and German localization across both the UI and generated ReportLab PDF reports.

## 9. Sheri's Contribution
Full-Stack Python Developer responsible for the modular architecture, PVGIS cleaning pipeline, `pvlib` simulation service, EN/DE localization, and ReportLab PDF engine.

## 10. Current Development Status
**Completed** (2025; deployed on HuggingFace Spaces with public GitHub repo).

## 11. Challenges and Technical Decisions
- **Upstream API gaps**: Built explicit row-count validation and hourly interpolation/fill logic so occasional missing hours or NaN values from PVGIS never crash `pvlib` simulations.
- **Dual audience design**: Separated Quick Mode and Pro Mode so non-technical sales staff and solar engineers can share the same tool.

## 12. Future Improvements
`[NEEDS INPUT]`

## 13. Public Repository and Demonstration Links
- **Live Demo**: https://huggingface.co/spaces/Vaijayanth-sheri/PV-Yield-Report-Generator
- **GitHub Repository**: https://github.com/vaijayanth-sheri/PV_report_generator
