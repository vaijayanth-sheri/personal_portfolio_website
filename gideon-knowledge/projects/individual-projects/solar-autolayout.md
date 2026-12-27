---
title: "Solar AutoLayout Engine"
id: "solar-autolayout"
category: "projects"
project_status: "Completed"
status: "verified-from-repo"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["solar-pv", "gis", "nextjs", "fastapi", "shapely", "leaflet", "pvgis"]
---

# Solar AutoLayout Engine

## 1. Project Name
Solar AutoLayout Engine *(also referenced in project notes as Solar AutoLayout / Solar AutoLayout 2)*

## 2. Short Description
A full-stack, GIS-enabled web application that automates photovoltaic (PV) panel layout generation and energy yield estimation from map polygons or uploaded site plans.

## 3. Objective
Translate spatial site boundaries and engineering constraints into CAD-ready solar module layouts and location-aware energy yield estimates within seconds.

## 4. Problem Being Addressed
Manual solar PV layout drafting in CAD and separate energy yield estimation (e.g., in PVsyst) are slow, error-prone, and fragmented when accounting for roof boundaries, obstacles, edge clearances, and thermal expansion gaps.

## 5. Motivation
To unify geospatial site drawing, algorithmic panel placement, and standardized PVGIS yield forecasting into a single engineering workflow for solar planners and pre-sales teams.

## 6. Technologies and Tools
- **Frontend**: Next.js, TypeScript, React, Tailwind CSS, Zustand, Leaflet (OpenStreetMap & `CRS.Simple`)
- **Backend & Geometry Engine**: Python, FastAPI, Shapely, PyProj (`EPSG:4326` to `EPSG:3857` projection)
- **External Data**: European Commission PVGIS API, Geocoding
- **Export Services**: `ezdxf` (CAD DXF), ReportLab (PDF), PNG, CSV, JSON

## 7. Architecture and Implementation
A decoupled Next.js frontend and FastAPI backend. Users draw site boundaries and obstacles on interactive Leaflet maps or scaled reference images. The frontend sends GeoJSON coordinates to the FastAPI backend, where PyProj projects them into metric space and a Shapely-based grid-walking algorithm places PV panels while respecting setbacks, module orientation, obstacle buffers, and thermal gaps. Zustand separates draft and saved state to avoid redundant heavy recomputations.

## 8. Key Features
- Dual input modes: OpenStreetMap polygon drawing (Leaflet) and uploaded image planning (`CRS.Simple`) with reference scaling.
- Algorithmic PV placement engine handling edge clearances, obstacle clipping, module orientation, and modulo-based thermal expansion gaps.
- High-fidelity yield estimation via PVGIS (Performance Ratio, Specific Yield in kWh/kWp, Capacity Factor, system losses, and CO2 offset).
- Multi-format export engine producing CAD-ready DXF files, PDF reports, PNG, CSV, and JSON datasets.

## 9. Sheri's Contribution
Sole Full-Stack Engineer and GIS Architect responsible for system architecture, geospatial geometry engine, PVGIS integration, Zustand state management, and export pipelines.

## 10. Current Development Status
**Completed** (2026; deployed demo and public repository available).

## 11. Challenges and Technical Decisions
- **Metric projection accuracy**: Transformed geographic coordinates (`EPSG:4326`) into metric space (`EPSG:3857`) using PyProj so panel dimensions, clearances, and thermal gaps remain physically accurate.
- **Draft vs. saved state isolation**: Implemented explicit manual recalculation via Zustand rather than auto-calculating on every vertex drag, preventing unnecessary API and geometry overhead.

## 12. Future Improvements
`[NEEDS INPUT]` — Add planned roadmap items if further versions are intended.

## 13. Public Repository and Demonstration Links
- **Live Demo**: https://solar-auto-layout-pdnoenf7l-sherivaijayanth-9859s-projects.vercel.app/
- **GitHub Repository**: https://github.com/vaijayanth-sheri/Solar_AutoLayout
