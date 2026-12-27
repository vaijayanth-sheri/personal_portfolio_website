---
title: "Solar Inverter Optimizer"
id: "inverter-optimizer"
category: "projects"
project_status: "Completed"
status: "verified-from-repo"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["solar-pv", "inverter-sizing", "pvlib", "pvgis", "streamlit", "plotly"]
---

# Solar Inverter Optimizer

## 1. Project Name
Solar Inverter Optimizer

## 2. Short Description
A bilingual (English/German) Python/Streamlit engineering application that automates PV string sizing, validates temperature-adjusted inverter voltage constraints, ranks feasible inverters, and simulates annual yield and clipping losses via `pvlib` and PVGIS.

## 3. Objective
Eliminate manual spreadsheet errors in PV inverter selection by mathematically validating MPPT operating bounds and quantifying annual clipping losses.

## 4. Problem Being Addressed
Matching PV modules to inverters requires navigating coupled electrical constraints—maximum cold-weather open-circuit voltage (`Voc`), minimum hot-weather MPPT voltage (`Vmp`), string partitioning across MPPTs, and target AC/DC ratios—while estimating energy clipping impact.

## 5. Motivation
To digitalize technical PV string/inverter validation into a fast, auditable engineering tool with explainable selection rationale.

## 6. Technologies and Tools
- **Interface & Visualization**: Python, Streamlit, Plotly (English & German UI)
- **Constraint & Simulation Engine**: Custom Python constraint solver (`sizing.py`, `inverter_matcher.py`), `pvlib` (`ModelChain`, PVWatts DC/AC), Pandas, NumPy
- **External Data**: PVGIS API (Typical Meteorological Year / TMY)
- **Export**: Auditable CSV reports

## 7. Architecture and Implementation
Modular codebase (`app.py`, `ui/`, `logic/`, `utils/`): `Streamlit Inputs -> Temperature-Adjusted Voltage & String Sizing Engine -> Inverter Matcher & Layout Ranking -> PVGIS TMY + pvlib ModelChain Yield & Clipping Simulation -> Plotly Charts & CSV Export`.

## 8. Key Features
- Automated string sizing (`find_best_layout()`) respecting cold `Voc` and hot `Vmp` temperature coefficients and MPPT limits.
- Algorithmic ranking of feasible inverter topologies by electrical safety, target AC/DC ratio, and estimated clipping losses.
- Annual yield and clipping loss simulation using fetched PVGIS TMY data and `pvlib`.
- Bilingual (EN/DE) interface and auditable CSV exports with explicit engineering rationale.

## 9. Sheri's Contribution
Energy Systems Engineer and Developer responsible for the temperature-voltage constraint solver, inverter ranking algorithm, `pvlib`/PVGIS integration, and multilingual Streamlit dashboard.

## 10. Current Development Status
**Completed** (2025; deployed on HuggingFace Spaces with public GitHub repo).

## 11. Challenges and Technical Decisions
- **Optimal string partitioning**: Iterated backward from maximum to minimum safe string lengths to maximize MPPT utilization cleanly without violating voltage limits.
- **Explainability**: Surfaced the explicit rationale and validation checks behind every recommended inverter rather than outputting a black-box score.

## 12. Future Improvements
`[NEEDS INPUT]`

## 13. Public Repository and Demonstration Links
- **Live Demo**: https://huggingface.co/spaces/Vaijayanth-sheri/Project-inverter-sizing
- **GitHub Repository**: https://github.com/vaijayanth-sheri/Project_inverter_sizing
