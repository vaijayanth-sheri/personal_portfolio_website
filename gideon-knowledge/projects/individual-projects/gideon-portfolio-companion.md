---
title: "Gideon Portfolio Companion"
id: "gideon-portfolio-companion"
category: "projects"
project_status: "Active"
status: "verified-from-repo"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["react", "vite", "finite-state-machine", "interactive-character", "portfolio"]
---

# Gideon Portfolio Companion

## 1. Project Name
Gideon Portfolio Companion

## 2. Short Description
An autonomous, interactive 2D pixel-art chibi character integrated directly into Vaijayanth Sheri's portfolio website, featuring finite-state-machine behaviour, viewport roaming with protected-element avoidance, environmental awareness, and a guided visitor interaction panel.

## 3. Objective
Create a lightweight, self-contained interactive portfolio companion that feels alive without requiring AI in V1, while establishing a loosely coupled architecture ready for a future V2 Gemini-powered RAG conversational layer.

## 4. Problem Being Addressed
Static portfolio websites can feel passive, while conventional chatbot widgets often feel generic, intrusive, or disconnected from the page's content and layout.

## 5. Motivation
To build an original, performant character system with independent movement, page-context awareness, and visitor interaction that enhances portfolio exploration without ever blocking site usability.

## 6. Technologies and Tools
- **Frontend**: React 18, Vite, CSS Modules, `react-router-dom` v6
- **Architecture**: Custom deterministic Finite-State Machine (`StateMachine`), `BehaviourEngine`, `MovementController` (`requestAnimationFrame` + GPU `translate3d`), `DestinationSelector`, `EnvironmentObserver` (`IntersectionObserver` + debounced DOM caching), `AnimationController`, and `InteractionManager`
- **Assets**: Transparent PNG sprite poses (`idle`, `blink`, `walk-1`, `walk-2`, `wave`, `think`, `sit`, `sleep`)

## 7. Architecture and Implementation
Mounted at the root layout (`src/components/layout/Layout.jsx`) inside a `pointer-events: none` fixed viewport overlay (`src/components/gideon/GideonCompanion.jsx`). Movement updates the character container's `translate3d` directly via a DOM ref to avoid per-frame React re-renders. Protected elements (navbar, buttons, links, forms, headings, cards, dialogs) are cached on debounced scroll/resize/mutation events. Semantic `data-gideon-zone` attributes expose page context (`home`, `about`, `experience`, `projects`, `skills`, `lab`, `contact`).

## 8. Key Features
- 8-state autonomous FSM (`IDLE`, `WALKING`, `LOOKING`, `THINKING`, `RESTING`, `SLEEPING`, `GREETING`, `INTERACTING`) with configurable weights and previous-state resume.
- Free desktop viewport roaming avoiding protected UI regions; simplified safe bottom-corner mode on mobile.
- Cursor proximity awareness, meaningful scroll pause, tab-visibility pause/resume, and `prefers-reduced-motion` support.
- Click-to-interact panel with grounded V1 topic chips, direct route navigation, theme adaptation (dark/light), and a Hide/Wake toggle.

## 9. Sheri's Contribution
Product Owner and System Designer authoring the Gideon Technical Specification v1.0, character identity direction, and V2 knowledge-base architecture.

## 10. Current Development Status
**Active** — **V1 Completed and Deployed** (December 2026); **V2 (Gemini API + RAG conversational intelligence) Planned** (knowledge base preparation currently in progress).

## 11. Challenges and Technical Decisions
- **Zero per-frame React re-renders**: Drove movement transforms directly via a DOM ref inside `requestAnimationFrame` while keeping React state only for discrete state/frame changes.
- **No backend in V1**: Intentionally separated character personality and autonomy from AI, displaying an honest non-functional V2 placeholder rather than pretending V1 is an operational LLM chatbot.

## 12. Future Improvements
- **V2 Conversational Intelligence**: Connect the approved `gideon-knowledge/` Markdown corpus to a lightweight RAG service powered by Google's Gemini API (FastAPI backend planned).

## 13. Public Repository and Demonstration Links
- **GitHub Repository**: https://github.com/vaijayanth-sheri/personal_portfolio_website
- **Live Demo**: Embedded directly on Vaijayanth Sheri's deployed portfolio website (`[NEEDS INPUT]` for production domain URL).
