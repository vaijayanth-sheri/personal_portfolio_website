---
title: "PV-Invest Financial Dashboard"
id: "pv-invest"
category: "projects"
project_status: "Completed"
status: "verified-from-repo"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["project-finance", "solar-pv", "ev-charging", "dash", "pandas", "weasyprint"]
---

# PV-Invest Financial Dashboard

## 1. Project Name
PV-Invest Financial Dashboard *(also referenced as EV Charging + Solar Feasibility Dashboard / Calculator)*

## 2. Short Description
An interactive Python/Dash feasibility dashboard combining physical PV/battery/EV energy modelling with 25-year corporate project finance metrics and automated PDF reporting.

## 3. Objective
Accelerate technical and financial viability assessments for commercial EV charging hubs powered by onsite solar PV and battery storage.

## 4. Problem Being Addressed
Evaluating commercial solar-plus-EV infrastructure requires linking physical energy variables (generation, degradation, self-consumption, grid import/export) with corporate finance models (NPV, IRR, taxes, depreciation, loans, CO2 pricing)—workflows that are usually split across fragile spreadsheets.

## 5. Motivation
To bridge energy systems engineering and corporate project finance in a single interactive tool that outputs investor-ready documentation.

## 6. Technologies and Tools
- **Framework & UI**: Python, Dash, `dash-bootstrap-components`, Plotly
- **Calculation Engine**: Pandas, NumPy, `numpy-financial`
- **Reporting**: WeasyPrint (HTML-to-PDF), Jinja2, Base64 chart encoding

## 7. Architecture and Implementation
`Dash UI Inputs -> Client-side State Store (dcc.Store) -> Calculation Engine (Pandas/NumPy-Financial) -> Plotly Multi-Trace Charts -> WeasyPrint HTML-to-PDF Report Generator`. Client-side `dcc.Store` decouples heavy multi-decade cash flow computations from UI rendering.

## 8. Key Features
- 20–25 year financial modelling computing NPV, IRR, Payback Period, CAPEX/OPEX, loan interest, depreciation, inflation, and corporate tax.
- Physical energy simulation covering PV degradation, battery sizing, self-consumption, and grid import/export.
- Carbon accounting quantifying baseline vs. project CO2 emissions with configurable CO2 pricing.
- One-click static PDF export embedding Base64-encoded Plotly charts and financial tables via WeasyPrint.

## 9. Sheri's Contribution
Energy Data Analyst and Developer responsible for the physical/financial calculation engine, Dash interface, state management, and automated PDF reporting pipeline.

## 10. Current Development Status
**Completed** (July 2025; deployed on HuggingFace Spaces with public GitHub repo).

## 11. Challenges and Technical Decisions
- **Static chart embedding in PDFs**: Converted dynamic Plotly visualizations into Base64-encoded images injected into Jinja2 HTML templates for reliable WeasyPrint PDF rendering.
- **UI responsiveness**: Used `dcc.Store` to isolate multi-year financial recalculations from interactive view switches.

## 12. Future Improvements
`[NEEDS INPUT]`

## 13. Public Repository and Demonstration Links
- **Live Demo**: https://huggingface.co/spaces/Vaijayanth-sheri/ev-solar-feasibility-calculator
- **GitHub Repository**: https://github.com/vaijayanth-sheri/EV-Solar-Feasibility-Calculator
