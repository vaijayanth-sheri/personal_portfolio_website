---
title: "Solar + EV Configurator"
id: "solar-ev-config"
category: "projects"
project_status: "Completed"
status: "verified-from-repo"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["solar-pv", "ev", "gis", "streamlit", "shapely", "folium", "pvgis", "reportlab"]
---

# Solar + EV Configurator

## 1. Project Name
Solar + EV Configurator

## 2. Short Description
A spatial and financial modelling web application that lets users trace a rooftop on a map, fetch localized PVGIS solar irradiance, factor in EV charging and battery loads, and export a customized PDF report.

## 3. Objective
Provide homeowners, energy consultants, and solar pre-sales teams with an interactive, location-aware dimensioning and ROI evaluation tool for distributed energy resources (DERs).

## 4. Problem Being Addressed
Standard residential solar calculators often lack spatial rooftop awareness, dynamic EV load sizing, or transparent financial overrides for local tariffs and battery storage.

## 5. Motivation
To reduce pre-sales and planning friction by combining rooftop polygon area computation, localized EU PVGIS irradiance data, and bilingual (EN/DE) PDF reporting in one guided tool.

## 6. Technologies and Tools
- **Interface & Mapping**: Python, Streamlit, Folium (Leaflet), Geopy
- **Geospatial & Data**: Shapely, Pandas, Requests
- **External Data**: European Commission PVGIS API (automatic switching between `PVGIS-SARAH2` and `PVGIS-ERA5`)
- **Reporting**: ReportLab (PDF generation)

## 7. Architecture and Implementation
Modular Python codebase separating `map_draw`, `irradiance`, `sizing`, `finance`, and `report` modules with `st.session_state` managing multi-step flows: `Address Geocoding (Geopy) -> Interactive Roof Drawing (Folium) -> Polygon Area (Shapely) -> PVGIS API -> Yield & EV Load Processing (Pandas) -> Financial Engine -> PDF Report (ReportLab)`.

## 8. Key Features
- Interactive address geocoding and rooftop polygon drawing with automatic usable area (m²) and kWp calculation.
- Automatic PVGIS database selection (`PVGIS-SARAH2` vs. `PVGIS-ERA5`) based on geographic bounding boxes.
- Dynamic EV load sizing (EV count, daily mileage, charger efficiency) and optional battery storage modelling.
- Simple vs. expert override modes (tilt, azimuth, system losses, degradation, panel density), bilingual EN/DE support, and itemized ReportLab PDF exports flagging default vs. custom values.

## 9. Sheri's Contribution
Full-Stack Developer responsible for modular backend design, geospatial area calculation, PVGIS API integration, financial payback modelling, i18n, and PDF reporting.

## 10. Current Development Status
**Completed** (July 2025; deployed on HuggingFace Spaces with public GitHub repo).

## 11. Challenges and Technical Decisions
- **Geographic API coverage**: Implemented bounding-box logic to switch between `PVGIS-SARAH2` and `PVGIS-ERA5` automatically depending on location.
- **Engineering transparency**: Flagged default vs. user-overridden parameters explicitly in generated PDF reports.

## 12. Future Improvements
`[NEEDS INPUT]`

## 13. Public Repository and Demonstration Links
- **Live Demo**: https://huggingface.co/spaces/Vaijayanth-sheri/project-solar-ev-configurator
- **GitHub Repository**: https://github.com/vaijayanth-sheri/Project_Solar_EV_Configurator
