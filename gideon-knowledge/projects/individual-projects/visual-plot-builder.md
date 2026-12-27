---
title: "Visual Plot Builder for Jupyter"
id: "plot-builder"
category: "projects"
project_status: "Completed"
status: "verified-from-repo"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["vscode-extension", "react", "typescript", "jupyter", "matplotlib", "seaborn"]
---

# Visual Plot Builder for Jupyter

## 1. Project Name
Visual Plot Builder for Jupyter *(also referenced in notes as Plot Builder / Plot Helper)*

## 2. Short Description
A VS Code extension with a React Webview sidebar that inspects active Jupyter kernel memory for Pandas DataFrames and injects clean, reproducible Matplotlib or Seaborn plotting code directly into the notebook.

## 3. Objective
Speed up Exploratory Data Analysis (EDA) by removing repetitive plotting boilerplate while keeping notebooks 100% code-centric and reproducible.

## 4. Problem Being Addressed
During EDA in Jupyter notebooks, analysts repeatedly interrupt their workflow to look up Matplotlib and Seaborn syntax or reshape DataFrames for multi-series plots.

## 5. Motivation
To bridge visual configuration with reproducible code output—acting as a developer-first code generator rather than an opaque auto-visualization widget.

## 6. Technologies and Tools
- **Frontend**: React Webview inside VS Code sidebar, TypeScript, Webpack
- **Kernel Bridge**: VS Code Extension API, Microsoft Jupyter Extension internal APIs (`executeHidden`, Kernel Sessions)
- **Generated Target Libraries**: Python, Pandas (`.melt()`), Matplotlib, Seaborn

## 7. Architecture and Implementation
`React Webview UI -> NotebookService & DataFrameService (4-tier kernel execution bridge) -> Abstract Factory Code Generators (matplotlibGenerator.ts, seabornGenerator.ts) -> Native Notebook Cell Injection`.

## 8. Key Features
- Zero-configuration live detection of Pandas DataFrame variables and column schemas from active Jupyter kernel memory.
- Multi-library code generation (Matplotlib and Seaborn) using an Abstract Factory pattern.
- Automatic Pandas `.melt()` data transformation generation for multi-series plotting.
- Direct injection of clean, commented, formatted Python code (`sns.despine()`, `plt.tight_layout()`) into a new notebook cell below the active cursor.

## 9. Sheri's Contribution
Tool Architect and Full-Stack Extension Developer responsible for the React Webview, resilient Jupyter kernel bridge, Abstract Factory code generators, and notebook cell insertion logic.

## 10. Current Development Status
**Completed** (2026; public GitHub repository available).

## 11. Challenges and Technical Decisions
- **Locked/changing Microsoft Jupyter APIs**: Engineered a 4-tier fallback execution bridge (gracefully degrading from `executeHidden` to kernel sessions and silent temporary cell polling) to reliably extract DataFrame metadata without disrupting the user's notebook.

## 12. Future Improvements
`[NEEDS INPUT]` — Specify if additional plotting libraries (e.g., Plotly) or Marketplace release are planned.

## 13. Public Repository and Demonstration Links
- **GitHub Repository**: https://github.com/vaijayanth-sheri/Jupyter_plot_helper
- **Live Demo / Marketplace Link**: `[NEEDS INPUT]` *(not published in `src/data/projects.js`)*
