---
title: "German Job Search Collector"
id: "job-scraper"
category: "projects"
project_status: "Completed"
status: "verified-from-repo"
last_updated: "2026-12-28"
subject: "Vaijayanth Sheri"
tags: ["python", "fastapi", "react", "docker", "jobspy", "pandas"]
---

# German Job Search Collector

## 1. Project Name
German Job Search Collector

## 2. Short Description
A Python, FastAPI, and React web application powered by JobSpy that aggregates live German job postings across boards, displays filterable results, and exports clean CSV datasets.

## 3. Objective
Streamline multi-board German job discovery with both CLI and web interfaces, asynchronous scraping, and one-click CSV export.

## 4. Technologies and Tools
- **Backend**: FastAPI, Python, JobSpy, Pandas, BeautifulSoup4
- **Frontend**: React, Async Job Status Polling, Results Table
- **Deployment**: Docker, Hugging Face Spaces

## 5. Key Features
- Live aggregation from LinkedIn and Indeed via JobSpy with configurable distance, recency, and limits.
- Asynchronous FastAPI REST pipeline (`/api/searches`) with live status polling.
- Dual CLI (`search_jobs.py` + `config.yaml`) and React web table interfaces.
- Clean Pandas-backed CSV export and Dockerized Hugging Face Space deployment.

## 6. Current Development Status
**Completed** (2026; live on Hugging Face Spaces).

## 7. Public Repository and Demonstration Links
- **Live Demo**: https://huggingface.co/spaces/Vaijayanth-sheri/Job_scraper
- **GitHub Repository**: https://github.com/vaijayanth-sheri/job_scraper
