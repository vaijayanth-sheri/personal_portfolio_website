---
title: "PyPSA Code Generator"
id: "pypsa-gen"
category: "projects"
project_status: "Completed"
status: "verified-from-repo"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["pypsa", "python", "streamlit", "jinja2", "regex", "developer-tools"]
---

# PyPSA Code Generator

## 1. Project Name
PyPSA Code Generator *(also referenced as PyPSA Code Generator Dashboard)*

## 2. Short Description
A developer-focused Streamlit application that lets power system modellers visually configure PyPSA network components and generates validated, executable Python scripts using Jinja2 templates.

## 3. Objective
Accelerate PyPSA network setup and eliminate boilerplate syntax and topology errors before script execution.

## 4. Problem Being Addressed
Hand-coding PyPSA network topologies requires extensive boilerplate and frequent API reference checks; missing bus definitions or duplicate component names are typically only discovered at runtime.

## 5. Motivation
To provide a visual IDE-style builder for power system modellers that generates clean Python code while catching logical topology errors in real time.

## 6. Technologies and Tools
- **Interface**: Python, Streamlit (tabbed forms, session state)
- **Code Generation**: Jinja2 templating
- **Validation**: Custom Regex-based semantic parsing (`validators.py`)
- **Domain Libraries**: PyPSA, Pandas, NumPy

## 7. Architecture and Implementation
Modular structure (`components/`, `utils/`, `templates/`). `Streamlit Forms -> Python Input Validation -> Jinja2 Template Rendering -> Session State -> Cross-Component Regex Semantic Validation -> Clipboard-Ready Python Code Output`.

## 8. Key Features
- Visual configuration across 8 core PyPSA components (Buses, Loads, Generators, StorageUnits, Lines, Links, Transformers, Carriers).
- "Basic" and "Advanced" parameter modes with inline tooltips and documentation links.
- Clean Jinja2-based script generation rather than brittle string concatenation.
- Real-time semantic validation flagging unreferenced buses and duplicate component names before code execution.

## 9. Sheri's Contribution
Python Developer and Tool Architect responsible for component forms, Jinja2 templates, custom Regex validation engine, and Streamlit UI.

## 10. Current Development Status
**Completed** (April 2024 – July 2024; deployed on HuggingFace Spaces with public GitHub repo).

## 11. Challenges and Technical Decisions
- **Pre-execution topology validation**: Built Regex parsers to inspect generated code blocks across Streamlit session state so missing bus references are caught without executing PyPSA.
- **Managing parameter complexity**: Separated essential vs. advanced PyPSA arguments into progressive disclosure modes.

## 12. Future Improvements
Documented future ideas in project notes include full network export, CSV/Excel data integration, and visual network topology maps.

## 13. Public Repository and Demonstration Links
- **Live Demo**: https://huggingface.co/spaces/Vaijayanth-sheri/pypsa-code-generator
- **GitHub Repository**: https://github.com/vaijayanth-sheri/pypsa-code-generator
