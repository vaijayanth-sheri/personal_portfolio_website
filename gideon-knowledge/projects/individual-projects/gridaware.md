---
title: "GridAware EV Optimizer"
id: "gridaware"
category: "projects"
project_status: "Completed"
status: "confirmed-chronology"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["ev-charging", "smart-grid", "python", "dash", "react", "fastapi", "pandas", "awattar", "epex-spot"]
---

# GridAware EV Optimizer

## 1. Project Name
GridAware EV Optimizer *(also referenced as GridAware – Smart EV Charging Dashboard)*

## 2. Short Description
A web dashboard developed across two confirmed implementation stages (initially Python/Dash, later React/FastAPI/Recharts) that fetches German day-ahead electricity spot prices (Awattar / EPEX Spot) and recommends the lowest-cost continuous EV charging window.

## 3. Objective
Help EV owners on dynamic electricity tariffs reduce charging costs and align charging demand with low-price, high-renewable hours.

## 4. Problem Being Addressed
EV owners on dynamic tariffs often lack a simple tool that translates hourly spot market prices into an actionable charging schedule tailored to their specific battery capacity, state of charge (SoC), charging power, and efficiency losses.

## 5. Motivation
To combine European power market data with quantitative time-series optimization in a clean, consumer-accessible smart-grid application.

## 6. Technologies and Tools
Both implementations are confirmed as distinct development stages:
- **Earlier Implementation (Python/Dash)**: Python, Dash, Plotly, `dcc.Store`, Pandas, `requests` *(source: `media/Project Summaries/Project_GridAware.md`)*
- **Later Implementation (React/FastAPI)**: React (Vite), Recharts, Lucide React, FastAPI, Python, Pandas *(source: `src/data/projects.js`)*
- **External Data**: Awattar Germany Market REST API (day-ahead hourly prices), with local JSON fallback (`last_prices.json`) documented in the Python/Dash stage

## 7. Architecture and Implementation
- **Earlier stage (Python/Dash)**: `Awattar API -> Python/Pandas rolling-sum optimization -> Dash dcc.Store session persistence -> Plotly interactive charts`.
- **Later stage (React/FastAPI)**: Decoupled React (Vite) frontend consuming a FastAPI + Pandas quantitative backend that calculates optimal continuous charging blocks from user EV parameters (battery capacity, current/target SoC, max charging power, AC/DC efficiency losses) and renders interactive Recharts area plots.
- *(Note: Feature parity between both stages—such as whether local fallback caching from the Dash version is identical in the FastAPI version—has not been independently audited against live code.)*

## 8. Key Features
- Live German day-ahead spot price ingestion via the Awattar DE API.
- Rolling-window optimization algorithm in Pandas identifying the minimum-cost continuous charging block.
- EV parameter configuration (battery capacity, current/target SoC, charging power, AC/DC efficiency losses; fractional-hour precision documented in the later React/FastAPI stage).
- Interactive price-overlay visualizations highlighting optimal charging windows and estimated cost savings.

## 9. Sheri's Contribution
Full-Stack Developer and Product Owner responsible for requirements specification (PRD), market API integration, Pandas optimization engine, and both the earlier Dash and later React/FastAPI implementations.

## 10. Current Development Status
**Completed** (July 2025; development chronology from Python/Dash to React/FastAPI/Recharts is confirmed).

## 11. Challenges and Technical Decisions
- **Two-stage evolution (Confirmed)**: Initially built in Python/Dash (`media/Project Summaries/Project_GridAware.md`) and subsequently evolved into a decoupled React/FastAPI/Recharts web application (`src/data/projects.js`).
- **API resilience**: In the Python/Dash implementation, network error handling and a local `last_prices.json` fallback were added so the app degrades gracefully if live market data is unreachable.

## 12. Future Improvements
`[NEEDS INPUT]`

## 13. Public Repository and Demonstration Links
- **GitHub Repository**: https://github.com/vaijayanth-sheri/GridAware-Smart-EV-Charging-Dashboard
- **Vercel Demo Reference (later React/FastAPI stage, `src/data/projects.js`)**: https://gridaware-ev-optimizer.vercel.app/
- **Hugging Face Spaces Demo Reference (earlier Python/Dash stage, `imp links for projects.txt`)**: https://huggingface.co/spaces/Vaijayanth-sheri/gridaware
- *(Deployment qualification: Both demo URLs are preserved as stage references; simultaneous live availability and operational status of both deployments have not been independently verified.)*
