---
title: "Postgres Console"
id: "postgres-console"
category: "projects"
project_status: "Completed"
status: "verified-from-repo"
last_updated: "2026-12-27"
subject: "Vaijayanth Sheri"
tags: ["postgresql", "sql", "sqlalchemy", "streamlit", "pandas", "internal-tools"]
---

# Postgres Console

## 1. Project Name
Postgres Console

## 2. Short Description
A lightweight, browser-based PostgreSQL SQL client and schema explorer built with Python, Streamlit, and SQLAlchemy, designed for safe ad-hoc querying and in-memory CSV/Excel extraction on cloud-native databases.

## 3. Objective
Provide immediate, zero-installation browser access to PostgreSQL databases for schema inspection, safe data previewing, and full dataset exports.

## 4. Problem Being Addressed
Analysts and engineers often need quick ad-hoc SQL queries and exports from cloud PostgreSQL databases (such as Neon) without installing heavy desktop clients like pgAdmin or DBeaver—while protecting production/shared databases from runaway preview queries.

## 5. Motivation
To build a clean internal data engineering utility demonstrating cloud SSL handling, connection pooling, safe query wrapping, and stateless in-memory file exports.

## 6. Technologies and Tools
- **Interface**: Python, Streamlit (`st.session_state`, `st.secrets`)
- **Database Layer**: SQLAlchemy, `pg8000`, PostgreSQL, SSL Contexts
- **Data & Export**: Pandas (`pd.read_sql`), `io.BytesIO`, `openpyxl` (Excel), CSV

## 7. Architecture and Implementation
`Streamlit Connection Form / Secrets -> SQLAlchemy Connection Pool (pool_size=2, max_overflow=0, SSL) -> Metadata Inspector & Safe Subquery Executor -> In-Memory Buffer (BytesIO) -> Preview Table or CSV/Excel Download`.

## 8. Key Features
- Dynamic PostgreSQL connection form with fallback to Streamlit secrets and explicit SSL context support for serverless Postgres (e.g., Neon).
- Interactive schema, table, view, and column metadata inspector (types, nullability).
- Custom SQL editor wrapping preview queries in safety-limited subqueries (`SELECT * FROM (...) AS subq LIMIT X`).
- Separate full-dataset extraction pipeline exporting CSV and Excel files completely in RAM via `io.BytesIO` for stateless cloud deployments.

## 9. Sheri's Contribution
Data Tools Engineer responsible for SQLAlchemy connection pooling, SSL context configuration, safe subquery wrapping, metadata browsing, and in-memory export pipelines.

## 10. Current Development Status
**Completed** (2025; deployed on HuggingFace Spaces with public GitHub repo).

## 11. Challenges and Technical Decisions
- **Database protection vs. utility**: Separated safety-limited preview execution from full dataset extraction so exploratory queries cannot overload the database.
- **Stateless deployment**: Used `io.BytesIO` buffers instead of temporary disk files and bounded SQLAlchemy pool sizes (`pool_size=2`, `max_overflow=0`).

## 12. Future Improvements
`[NEEDS INPUT]`

## 13. Public Repository and Demonstration Links
- **Live Demo**: https://huggingface.co/spaces/Vaijayanth-sheri/postgres-console
- **GitHub Repository**: https://github.com/vaijayanth-sheri/Project_postgres_console
