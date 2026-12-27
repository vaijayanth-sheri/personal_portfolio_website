---
title: "PacCEM: Pacific Capacity Expansion Model"
id: "paccem"
category: "projects"
project_status: "Completed"
status: "needs-review"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["pypsa", "linopy", "streamlit", "capacity-expansion", "optimization", "power-systems"]
---

# PacCEM: Pacific Capacity Expansion Model

## 1. Project Name
PacCEM (Pacific Capacity Expansion Model)

## 2. Short Description
A Python-based application wrapping the PyPSA optimization framework in a guided Streamlit GUI to make power grid capacity expansion modelling accessible without coding.

## 3. Objective
Enable utility managers, regulators, researchers, and students—especially for small or isolated island grids—to configure and run multi-carrier capacity expansion optimizations without writing Python scripts.

## 4. Problem Being Addressed
Power system capacity expansion modelling typically requires advanced programming and optimization expertise, creating a steep barrier for non-programming planners in smaller or isolated grids.

## 5. Motivation
To democratize rigorous linear programming grid optimization by combining PyPSA and industry-standard solvers with an intuitive multi-tab workflow.

## 6. Technologies and Tools
- **Interface & Visualization**: Python, Streamlit, Plotly, Folium (`streamlit-folium`)
- **Optimization & Modelling**: PyPSA, Linopy, Pyomo
- **Solvers**: HiGHS, Gurobi, CBC
- **Data Processing**: Pandas (8,760-hour time-series mapping), Excel ingestion, NetCDF export

## 7. Architecture and Implementation
Follows a decoupled pipeline: `Excel Upload -> Streamlit Session State -> Data Mapping -> PyPSA Network Creation -> Solver Optimization -> Results Extraction (KPIs, Plotly HTML, NetCDF) -> UI Display & ZIP Export`. A five-tab guided workflow manages setup, automated column mapping, simulation execution, and multi-scenario comparison.

## 8. Key Features
- No-code scenario configuration supporting CO2 caps, renewable energy targets, reserve margins, and minimum battery state-of-charge (SOC) across multiple carriers (Solar, Wind, Hydro, Diesel, Gas, BESS).
- Automated Excel column-to-PyPSA component mapping for 8,760-hour load and generation profiles.
- Interactive Plotly charts (LCOE, annuitized CAPEX/OPEX, hourly dispatch, SOC) and Folium geographic asset maps.
- Multi-scenario comparison and packaged ZIP export (data, interactive HTML charts, NetCDF outputs).

## 9. Sheri's Contribution
Energy Systems Software Engineer responsible for the Streamlit UI architecture, Pandas ETL mapping pipeline, PyPSA/Linopy constraint formulation, solver integration, and reporting module.

## 10. Current Development Status
**Completed** (August 2025 – October 2025).

## 11. Challenges and Technical Decisions
- **Workflow simplification**: Decomposed complex optimization inputs into a guided multi-tab sequence with persistent Streamlit session state so non-technical planners can run valid models reliably.

## 12. Future Improvements
Documented future ideas in project notes include transmission line capacity expansion and customizable technology cost multipliers.

## 13. Public Repository and Demonstration Links
- **GitHub Repository**: `[NEEDS INPUT]` *(`src/data/projects.js` currently links only to the root profile `https://github.com/vaijayanth-sheri`)*
- **Live Demo**: `[NEEDS INPUT]` *(`src/data/home.js` currently has `[TODO: add URL]`)*
