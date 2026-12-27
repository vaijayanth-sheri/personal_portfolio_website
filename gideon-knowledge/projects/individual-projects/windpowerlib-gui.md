---
title: "Windpowerlib Data Generator"
id: "windpowerlib-gui"
category: "projects"
project_status: "Completed"
status: "verified-from-repo"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["wind-energy", "windpowerlib", "etl", "streamlit", "pandas", "reportlab"]
---

# Windpowerlib Data Generator

## 1. Project Name
Windpowerlib Data Generator *(also referenced as Windpowerlib Dashboard)*

## 2. Short Description
An API-driven Python/Streamlit analytical application that fetches and normalizes multi-source meteorological datasets and runs hub-height wind shear physics via `windpowerlib` to estimate turbine energy yield.

## 3. Objective
Standardize meteorological data ingestion and make physics-based wind turbine yield simulations accessible without manual scripting.

## 4. Problem Being Addressed
Wind feasibility studies normally require custom scripts to pull weather data from disparate APIs, convert units (Kelvin, Pascals), build strict `windpowerlib` MultiIndex DataFrames, and run hub-height extrapolations.

## 5. Motivation
To remove ETL friction in wind energy assessments by automating weather harmonization, turbine selection, and PDF feasibility reporting.

## 6. Technologies and Tools
- **Interface & Simulation**: Python, Streamlit, `windpowerlib`
- **ETL & Weather Sources**: Open-Meteo, NASA POWER, PVGIS, EnergyPlus EPW parser, Nominatim geocoding
- **Data Processing**: Pandas (MultiIndex schema normalization), NumPy
- **Reporting**: ReportLab (`reportlab.platypus`), Matplotlib (wind roses and energy plots)

## 7. Architecture and Implementation
`Streamlit UI (Location & Turbine Config) -> Weather API Adapters (NASA POWER, Open-Meteo, PVGIS, EPW) -> Pandas Unit & MultiIndex Normalization -> windpowerlib ModelChain (8,760+ hours) -> Interactive UI, CSV Export & ReportLab PDF Summary`.

## 8. Key Features
- Automated multi-source meteorological ingestion (NASA POWER, Open-Meteo, PVGIS, and EPW files) with unit and timezone standardization.
- Physics-based hub-height wind shear (logarithmic/Hellman) and air density corrections.
- Integration with the OpenEnergy Database (OEDB) turbine library plus custom power curve CSV uploads.
- Automated PDF reports containing Annual Energy, Capacity Factor, wind rose diagrams, and configuration metadata.

## 9. Sheri's Contribution
Data Engineer and Developer responsible for modular API adapters (`datasources_power.py`, `datasources_open_meteo.py`), Pandas MultiIndex ETL, `windpowerlib` integration, and automated PDF reporting (`report_wind.py`).

## 10. Current Development Status
**Completed** (2024; deployed on Streamlit Cloud with public GitHub repo).

## 11. Challenges and Technical Decisions
- **Strict schema harmonization**: Normalized heterogeneous API JSON payloads into consistent units (temperature in Kelvin, pressure in Pascals) and the MultiIndex column hierarchy required by `windpowerlib`.

## 12. Future Improvements
`[NEEDS INPUT]`

## 13. Public Repository and Demonstration Links
- **Live Demo**: https://windpowerlibdatageneratorgui.streamlit.app/
- **GitHub Repository**: https://github.com/vaijayanth-sheri/Windpowerlib_data_generator_GUI
