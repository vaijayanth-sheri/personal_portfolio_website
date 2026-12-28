---
title: "Gideon — Desktop Companion & Command Center"
id: "gideon"
category: "projects"
project_status: "Active"
status: "verified-from-repo"
last_updated: "2026-12-28"
subject: "Vaijayanth Sheri"
tags: ["python", "pyside6", "qt", "desktop-app", "state-machine", "pixel-art"]
---

# Gideon — Desktop Companion & Command Center

## 1. Project Name
Gideon — Desktop Companion & Command Center

## 2. Short Description
A local-first pixel-art Windows desktop companion and interactive Command Center built in Python with PySide6, featuring autonomous movement, floating command bubbles, and a modular core ready for AI integration.

## 3. Objective
Build an extensible, local-first desktop companion ("Body" + "Command Center") with a clean `GideonCore` boundary ready for future local or hybrid AI brain integration.

## 4. Technologies and Tools
- **Desktop UI**: PySide6 (Qt6), Frameless Transparent Window, System Tray
- **Architecture**: Modular `GideonCore` Interface, Autonomous State Machine
- **Persistence**: Local JSON State, Persistent Tasks & History Log
- **Testing**: Pytest Automated Suite

## 5. Key Features
- Frameless, transparent, always-on-top pixel-art character with persistent position, scale, and animation speed.
- Autonomous horizontal walking with sprite flipping, ambient reactions, inactivity sleep, and manual state testing.
- Floating speech bubbles that track Gideon across the screen plus a double-click Quick Command popup.
- Command Center ("Gideon's Office") with local slash-command chat (`/help`, `/walk`, `/sleep`, `/tasks`, `/status`), persistent tasks, live history log, file previews, and permissions boundary view.

## 6. Current Development Status
**Active** (2026; V2 Body complete, V3 AI brain planned).

## 7. Public Repository and Demonstration Links
- **GitHub Repository**: https://github.com/vaijayanth-sheri/gideon
