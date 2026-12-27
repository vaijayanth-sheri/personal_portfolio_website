---
title: "JobTracker & AI Career Assistant"
id: "job-tracker"
category: "projects"
project_status: "Completed"
status: "verified-from-repo"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["nextjs", "supabase", "postgresql", "rls", "gemini", "full-stack"]
---

# JobTracker & AI Career Assistant

## 1. Project Name
JobTracker & AI Career Assistant

## 2. Short Description
A full-stack web application for managing job applications, shared company/job-board directories, skill gaps, and AI-assisted document generation from a centralized candidate profile.

## 3. Objective
Provide a unified, secure career management platform that replaces scattered spreadsheets and manual CV/cover-letter formatting.

## 4. Problem Being Addressed
Job seekers frequently lose track of applications across platforms, duplicate career history across files, and spend substantial manual effort tailoring CVs and cover letters for each role.

## 5. Motivation
To build a practical personal productivity and career-tech product while demonstrating multi-tenant PostgreSQL Row-Level Security (RLS) and structured AI document generation.

## 6. Technologies and Tools
- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS
- **Backend & Database**: Supabase (PostgreSQL, Supabase Auth, Row-Level Security)
- **AI Integration**: Google Gemini 2.5 Flash

## 7. Architecture and Implementation
Built with Next.js 14 Server Components and Supabase. The PostgreSQL schema separates globally shared directories (companies and job boards) from strictly private user records (personal notes, application statuses, candidate profile data) using junction tables and Row-Level Security (RLS) policies. Structured profile data feeds directly into an integrated AI Workshop powered by Gemini 2.5 Flash.

## 8. Key Features
- Centralized Candidate Profile Database (experience, projects, education, skills).
- Global directory vs. private user tracking architecture enforced via PostgreSQL RLS.
- AI Workshop generating tailored cover letters and CVs from structured profile records.
- Application funnel analytics dashboard, skill-gap tracker, and floating Quick Notes widget.

## 9. Sheri's Contribution
Sole Full-Stack Developer and Product Owner responsible for database schema design, RLS security policies, Next.js frontend, and Gemini AI integration.

## 10. Current Development Status
**Completed** (2026; live deployment available).

## 11. Challenges and Technical Decisions
- **Global vs. private data separation**: Designed junction tables and strict RLS policies so users can attach private notes and tracking state to globally shared company records without leaking private data.

## 12. Future Improvements
`[NEEDS INPUT]` — Specify any planned enhancements or whether the GitHub repository will be made public.

## 13. Public Repository and Demonstration Links
- **Live Demo**: https://job-application-tracker-tan-seven.vercel.app/dashboard
- **GitHub Repository**: `[NEEDS INPUT]` *(not listed in `src/data/projects.js`)*
