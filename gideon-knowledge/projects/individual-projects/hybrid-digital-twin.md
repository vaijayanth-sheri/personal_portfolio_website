---
title: "Hybrid PV+Wind+Storage Digital Twin"
id: "re-sim"
category: "projects"
project_status: "Completed"
status: "verified-from-repo"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["digital-twin", "microgrid", "pv", "wind", "battery", "streamlit", "openweathermap"]
---

# Hybrid PV+Wind+Storage Digital Twin

## 1. Project Name
Hybrid PV+Wind+Storage Digital Twin

## 2. Short Description
An interactive Python/Streamlit digital twin simulating 24-hour physical generation from solar PV and wind turbines, battery state-of-charge (SOC) dispatch, and grid exchange against the German BDEW H0 household load profile.

## 3. Objective
Provide an interactive forecasting sandbox for microgrid designers, planners, and researchers to test how asset sizing and live weather affect battery cycling and grid reliance.

## 4. Problem Being Addressed
Sizing hybrid renewable microgrids requires balancing intermittent weather-driven generation against fluctuating load while modelling chronological battery dispatch and grid interaction.

## 5. Motivation
To translate physical wind, solar, and Energy Management System (EMS) equations into an accessible visual simulation driven by real-time weather forecasts.

## 6. Technologies and Tools
- **Interface & Visualization**: Python, Streamlit, Plotly (multi-axis time-series charts)
- **Simulation & Data**: Pandas, NumPy
- **External Data**: OpenWeatherMap REST API (live conditions and 3-hour forecasts), BDEW H0 standard German load profile

## 7. Architecture and Implementation
`Asset Configuration + OpenWeatherMap API + BDEW H0 Load Profile -> Pandas/NumPy Hourly Physics & EMS Simulation Loop -> Streamlit KPIs, Multi-Axis Plotly Charts & CSV Export`. Uses hardware specification dictionaries (`PANEL_MODELS`, `TURBINE_MODELS`) and synthetic fallback data if external APIs are unavailable.

## 8. Key Features
- Granular asset configuration for PV panels, wind turbines (rotor diameter, hub height, cut-in/cut-out speeds), and battery storage (capacity, efficiency, initial SOC).
- Live 24-hour weather ingestion via OpenWeatherMap API with hourly interpolation.
- Physics-based generation equations (cloud-adjusted solar irradiance, wind power equation with power-law hub-height correction) and chronological battery EMS dispatch logic.
- Multi-axis Plotly dashboards tracking generation, load, SOC, peak load, and net grid import/export.

## 9. Sheri's Contribution
Energy Systems Modeller and Developer responsible for physical equations, EMS dispatch loop, API integration, fallback handling, and Streamlit/Plotly dashboard.

## 10. Current Development Status
**Completed** (June 2025 – July 2025; deployed on HuggingFace Spaces with public GitHub repo).

## 11. Challenges and Technical Decisions
- **Chronological EMS state**: Implemented sequential state-of-charge tracking across hourly steps so surplus/deficit routing respects battery efficiency and capacity bounds before importing/exporting from the grid.
- **Resilience**: Added synthetic load/weather fallbacks and `st.session_state` caching to handle API failures cleanly.

## 12. Future Improvements
`[NEEDS INPUT]`

## 13. Public Repository and Demonstration Links
- **Live Demo**: https://huggingface.co/spaces/Vaijayanth-sheri/project-hybrid-digital-twin
- **GitHub Repository**: https://github.com/vaijayanth-sheri/Project_Hybrid_Digital_Twin
