---
title: "Open Energy Grid Explorer"
id: "open-energy-grid-explorer"
category: "projects"
project_status: "Experimental Prototype"
status: "needs-review"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["digital-twin", "smart-grid", "react", "fastapi", "leaflet", "asyncio", "munich"]
---

# Open Energy Grid Explorer

## 1. Project Name
Open Energy Grid Explorer

## 2. Short Description
A full-stack digital twin prototype visualizing a multi-layer urban electrical distribution network over Munich (110 kV HV, 11 kV MV, 0.4 kV LV) with a live 5-second backend simulation loop and interactive Ring Main Unit (RMU) switching.

## 3. Objective
Demonstrate structural power distribution hierarchies, bottom-up load aggregation, elastic generation balancing, and dynamic topological switching in an intuitive web map without heavy SCADA overhead.

## 4. Problem Being Addressed
Conventional power flow tools are heavily numerical and rarely provide intuitive multi-voltage spatial visualizations for exploring how topological switching propagates through an urban distribution grid.

## 5. Motivation
To build a clean architectural digital twin prototype prioritizing structural realism, real-time state updates, and clear hierarchical visualization over full AC power-flow physics.

## 6. Technologies and Tools
- **Frontend**: React, Vite, Tailwind CSS, Leaflet Maps (OpenStreetMap tiles), Recharts, TanStack Query, Context API
- **Backend**: Python 3.10+, FastAPI, Asyncio background tasks
- **Data Structures**: Static JSON network graph (adjacency list), in-memory `collections.deque` rolling buffers (1-hour / 720-point history per asset)

## 7. Architecture and Implementation
`Diurnal Load Curves & RMU Toggle Events -> FastAPI Asyncio 5-Second Simulation Loop (Bottom-Up Graph Aggregation) -> In-Memory Deque Buffers -> TanStack Query Polling -> Leaflet Multi-Layer Map & Recharts UI`. Explicitly scoped as a structural prototype rather than a physics-accurate AC power flow solver.

## 8. Key Features
- Multi-layer urban grid hierarchy mapped over Munich (110 kV HV, 11 kV MV, 0.4 kV LV) with custom color-coded Leaflet polylines.
- Continuous 5-second asynchronous simulation computing V, I, P, and Q metrics across assets with 1-hour rolling time-series buffers.
- Interactive Ring Main Unit (RMU) toggling that dynamically recalculates downstream supply and load propagation across the network graph.
- Diurnal consumer demand profiles (e.g., residential evening peaks, steady data-center loads) and elastic gas-turbine balancing against solar variability.

## 9. Sheri's Contribution
Sole Full-Stack Developer responsible for the graph data model, asynchronous FastAPI simulation engine, rolling deque buffers, and React/Leaflet/Recharts frontend.

## 10. Current Development Status
**Experimental Prototype** (2025; functional architectural prototype, not a production SCADA or physics-accurate AC solver).

## 11. Challenges and Technical Decisions
- **Pragmatic scope boundary**: Explicitly defined non-goals (no full AC physics solver, no auth/database overhead) to focus on structural realism, graph traversal, and live streaming responsiveness.
- **Memory-bounded streaming**: Used Python `collections.deque` fixed-size buffers to maintain 1-hour histories in RAM without unbounded memory growth.

## 12. Future Improvements
`[NEEDS INPUT]`

## 13. Public Repository and Demonstration Links
- **GitHub Repository**: `[NEEDS INPUT]` *(not listed in `src/data/projects.js`)*
- **Live Demo**: `[NEEDS INPUT]` *(not listed in `src/data/projects.js`)*
