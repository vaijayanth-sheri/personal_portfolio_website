---
title: "Autonomous Research Orchestrator (Agent Job Application Kit)"
id: "research-agent"
category: "projects"
project_status: "Completed"
status: "needs-review"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["automation", "make-com", "gemini", "openai", "web-scraping", "workflow"]
---

# Autonomous Research Orchestrator (Agent Job Application Kit)

## 1. Project Name
Autonomous Research Orchestrator *(also referenced in notes as Agent Job Application Kit)*

## 2. Short Description
A no-code AI workflow built with Make.com that scrapes target company websites, cross-references them against a structured master career profile, and generates tailored CV bullets, cover letters, and outreach drafts stored in Google Workspace.

## 3. Objective
Automate repetitive company research and job-application tailoring into a single-click pipeline with structured, grounded document outputs.

## 4. Problem Being Addressed
Manually researching each target company's mission and tailoring CVs, cover letters, and outreach messages takes hours per application and does not scale well.

## 5. Motivation
To apply systems thinking and resilient API orchestration to a repetitive personal workflow using low-cost / free-tier automation tools.

## 6. Technologies and Tools
- **Orchestration & Triggers**: Make.com, Tally Forms, Webhooks
- **Web Extraction**: Apify / ScrapingBee REST APIs
- **AI / LLM**: Google Gemini Pro *(and OpenAI GPT-4o in earlier iteration)*, constraint-driven system prompts
- **Parsing & Storage**: Regex text/JSON sanitization, Google Docs, Google Sheets

## 7. Architecture and Implementation
`Tally Form (Company URL & Query) -> Make.com Webhook -> Web Scraper API (Apify/ScrapingBee) with Sleep/Wait Handling -> Master Profile Retrieval (Google Docs) -> LLM Synthesis (Gemini/OpenAI) -> Regex JSON/Markdown Sanitization -> Google Docs & Sheets Output`.

## 8. Key Features
- Single-URL trigger via Tally form automating multi-page company context extraction.
- Constraint-driven LLM prompts enforcing strict adherence to verified candidate profile data to minimize hallucination.
- Resilient handling of asynchronous scraping delays (sleep/wait modules) and malformed LLM responses (Regex parsers).
- Automated formatting and logging of tailored cover letters, CV bullets, and outreach emails to Google Docs and Google Sheets.

## 9. Sheri's Contribution
Automation Architect responsible for designing the Make.com scenario, integrating scraping and Google Workspace APIs, engineering constraint-driven prompts, and writing Regex sanitization logic.

## 10. Current Development Status
**Completed** (June 2025; personal no-code automation workflow).

## 11. Challenges and Technical Decisions
- **Hallucination control**: Constrained prompts to ground every generated bullet and claim strictly in the candidate's master profile document.
- **Asynchrony & rate limits**: Added explicit wait modules for scraping completion and adapted LLM providers (switching from OpenAI to Gemini) to work within free-tier constraints.

## 12. Future Improvements
`[NEEDS INPUT]` *(Note: Superseded in part by the full-stack `JobTracker & AI Career Assistant` web application in 2026.)*

## 13. Public Repository and Demonstration Links
- **GitHub Repository**: `[NEEDS INPUT]` *(`src/data/projects.js` currently has placeholder `#`)*
- **Live Demo**: Not applicable (private Make.com automation scenario).
