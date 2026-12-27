---
title: "PVLib GUI — Solar Energy Yield Assessment"
id: "pvlib-gui"
category: "projects"
project_status: "Active"
status: "needs-review"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["pvlib", "solar-pv", "streamlit", "react", "fastapi", "pvgis", "open-meteo", "plotly"]
---

# PVLib GUI — Solar Energy Yield Assessment

## 1. Project Name
PVLib GUI — Solar Energy Yield Assessment *(evolved from the earlier Streamlit prototype, Anywhere PV Data Generator / APDG)*

## 2. Short Description
An active solar PV simulation project evolving from an earlier Streamlit prototype (using `pvlib`, NASA POWER, and ReportLab) toward a decoupled React + FastAPI web application for interactive 8,760-hour yield assessment and reporting.

## 3. Objective
Provide engineering-grade, transparent solar PV modelling and hourly generation profiles through an accessible web interface without requiring users to write Python scripts.

## 4. Problem Being Addressed
Commercial PV simulation tools can be opaque and expensive, while script-based `pvlib` workflows require programming expertise and manual weather data harmonization.

## 5. Motivation
Evolve Sheri's earlier Streamlit `pvlib` prototype into a more responsive decoupled React + FastAPI architecture capable of smooth client-side exploration of 8,760-hour datasets.

## 6. Technologies and Tools
Documented across two confirmed evolution stages:
- **Earlier Implementation (Streamlit Prototype)** *(sources: `media/Project Summaries/PVLib_GUI.md`, `imp links for projects.txt`)*: Python, Streamlit, `pvlib`, Pandas, NASA POWER API, PVGIS API, `timezonefinder`, DIRINT/Erbs irradiance decomposition, Matplotlib, ReportLab (PDF), `provenance.json`
- **Later Implementation (React + FastAPI)** *(source: `src/data/projects.js`)*: React, Vite, `react-plotly.js` (Plotly.js), Leaflet, `jsPDF`, FastAPI, Python, Uvicorn, `pvlib`, Pandas, PVGIS API, Open-Meteo API, Nominatim (OpenStreetMap geocoding)
- **NASA POWER usage in the newer React/FastAPI implementation**: `[NEEDS INPUT]`

## 7. Architecture and Implementation
- **Earlier stage (Streamlit)**: Guided multi-step Streamlit wizard ingesting PVGIS, NASA POWER, or uploaded CSV/EPW files, localizing UTC timezones via `timezonefinder`, imputing missing DNI/DHI via DIRINT/Erbs, executing `pvlib` `ModelChain` (PVWatts + Perez/Hay-Davies + Faiman), and generating ReportLab PDFs with explicit provenance logs.
- **Later stage (React + FastAPI)**: Decoupled client-server architecture where the React/Vite frontend handles Leaflet map selection, Nominatim geocoding, interactive multi-resolution Plotly aggregation (hourly/daily/monthly), and `jsPDF`/CSV export, while the FastAPI backend runs `pvlib` `ModelChain` processing with CEC Modules and Sandia Inverters databases.
- *(Migration note: This evolution is active; not every feature from the earlier Streamlit prototype or planned migration scope should be assumed complete in the React/FastAPI version without independent verification.)*

## 8. Key Features
- Interactive site selection (Leaflet map and Nominatim geocoding in the React/FastAPI stage).
- Dynamic weather data retrieval (PVGIS and Open-Meteo documented in the React/FastAPI stage; PVGIS and NASA POWER documented in the earlier Streamlit stage; NASA POWER status in the newer stage is `[NEEDS INPUT]`).
- 8,760-hour `pvlib` `ModelChain` yield simulation and multi-resolution time-series visualization.
- Report and data exports (`jsPDF` and CSV in the React/FastAPI stage; ReportLab PDF and `provenance.json` in the earlier Streamlit stage).

## 9. Sheri's Contribution
Sole Full-Stack Developer responsible for building the original Streamlit prototype and leading the ongoing evolution toward the decoupled React + FastAPI architecture.

## 10. Current Development Status
**Active** (2024 – Present; evolution from Streamlit prototype toward React/FastAPI is confirmed, with some migration feature parity items still `[NEEDS INPUT]`).

## 11. Challenges and Technical Decisions
- **Evolution from Streamlit to React + FastAPI (Confirmed)**: Initiated to overcome monolithic Streamlit rerun latency and support responsive client-side exploration of 8,760-hour datasets.
- **Unverified migration parity**: Whether NASA POWER integration and `provenance.json` export from the Streamlit prototype are implemented in the newer React/FastAPI version remains `[NEEDS INPUT]`.

## 12. Future Improvements
`[NEEDS INPUT]` — Confirm remaining migration milestones between the Streamlit prototype and the React/FastAPI implementation.

## 13. Public Repository and Demonstration Links
- **GitHub Repository**: https://github.com/vaijayanth-sheri/PVLib_data_generator_GUI
- **Vercel Demo Reference (later React/FastAPI stage, `src/data/projects.js`)**: https://pvlib-gui.vercel.app/
- **Streamlit Demo Reference (earlier Streamlit stage, `imp links for projects.txt`)**: https://pvlibdatageneratorgui-nhqbws6dkwrgp8ach48idz.streamlit.app/
- *(Deployment qualification: Both demonstration URLs are preserved for provenance; simultaneous operational status of both deployments has not been independently verified.)*
