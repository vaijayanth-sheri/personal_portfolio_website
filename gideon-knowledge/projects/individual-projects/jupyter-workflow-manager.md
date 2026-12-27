---
title: "Jupyter Workflow Manager"
id: "workflow-mgr"
category: "projects"
project_status: "Completed"
status: "verified-from-repo"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["vscode-extension", "typescript", "jupyter", "python", "developer-tools"]
---

# Jupyter Workflow Manager

## 1. Project Name
Jupyter Workflow Manager *(also referenced in notes as Code Iteration System)*

## 2. Short Description
A custom TypeScript VS Code extension providing file-scoped micro-versioning ("Steps" and "Versions") for Jupyter notebooks and Python scripts, with native diffing and clean pipeline export.

## 3. Objective
Eliminate notebook cell duplication and commented-out code clutter during iterative data science and algorithmic experimentation.

## 4. Problem Being Addressed
During iterative coding in Jupyter notebooks or Python scripts, developers routinely duplicate cells or comment out old logic to preserve experiments, resulting in messy files, kernel state pollution, and extra cleanup before productionization.

## 5. Motivation
To build a lightweight, file-scoped contextual memory layer inside VS Code that supports rapid algorithmic iteration without heavy Git branching for micro-edits.

## 6. Technologies and Tools
- **Extension Stack**: TypeScript, Node.js, VS Code Extension API (TreeViews, Commands, Document/Notebook APIs, Native Diff Viewer)
- **Persistence**: Local file-scoped JSON state graphs (`.workflow.json`)
- **Target Ecosystem**: Python scripts (`.py`) and Jupyter notebooks (`.ipynb`)

## 7. Architecture and Implementation
Decoupled MVC-style extension architecture:
- `extension.ts`: Command registry and lifecycle management.
- `WorkflowResolver.ts`: Monitors active tabs and binds file-scoped workflow state.
- `WorkflowManager.ts`: In-memory business logic for the Steps/Versions graph.
- `StateManager.ts`: Disk I/O and corruption recovery for `.workflow.json`.
- `EditorController.ts`: Executes smart bounded code injection and replacement directly in the active editor.

## 8. Key Features
- Automatic file-scoped workflow graphs mapped per `.py` or `.ipynb` file.
- Logical "Steps" containing multiple swappable "Versions" in a VS Code sidebar TreeView.
- Smart bounded code injection and replacement without disturbing surrounding code.
- Side-by-side comparison via VS Code's native diff viewer using staged temporary files.
- One-click export compiling active step versions into a single clean Python script.

## 9. Sheri's Contribution
Sole VS Code Extension Engineer responsible for architecture, TypeScript implementation, TreeView UI, smart editor controller, and diff/export workflows.

## 10. Current Development Status
**Completed** (2026; public GitHub repository available).

## 11. Challenges and Technical Decisions
- **Safe in-place code replacement**: Used explicit bounding markers inside `EditorController` to overwrite only the targeted step's code block safely.
- **Defensive state handling**: Added fallback paths for closed notebooks, empty selections, and corrupted JSON files.

## 12. Future Improvements
`[NEEDS INPUT]` — Specify if VS Code Marketplace publication or additional notebook features are planned.

## 13. Public Repository and Demonstration Links
- **GitHub Repository**: https://github.com/vaijayanth-sheri/Jupyter_workflow_manager
- **Live Demo / Marketplace Link**: `[NEEDS INPUT]` *(not published in `src/data/projects.js`)*
