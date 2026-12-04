# Capstone Project Proposal: SynQ

## 1. Squad Roster & Mandatory Role Matrix

| Member Name | GitHub Username | Assigned Squad Role | Primary Module Ownership |
| :--- | :--- | :--- | :--- |
| Sohila Ahmed | `@sohilaswilam520`| Product & UI/UX Lead | Wireframes, Semantic HTML, Responsive CSS |
| Jana Farid | `@Jana13555 · she/her` | Frontend State & Logic Lead | JS DOM/Events, localStorage, Client State |
| Rahma Ahmed| `@rahma-cmd` | Backend & Data Lead | Data Modeling, JSON Schemas, Future API & DB |
| Shimaa Aboelela | `@shimaa-2007` | Git & QA Release Lead | Repo Governance, Branch Protection, PR Reviews |

---

## 2. Problem Statement

University students often face major challenges when collaborating on group projects, including unclear task responsibilities, unequal workload distribution, missed deadlines, scattered project files across messaging apps, and difficulties proving individual contributions. At the same time, instructors and TAs struggle to monitor team progress and evaluate each student's actual effort fairly. **SynQ** solves this pain point by providing a centralized academic project management workspace that links tasks directly to verified work submissions and contribution logs.

---

## 3. Target Users (2–3 Personas)

- **University Students:** Need a clear view of their assigned tasks, deadlines, and a simple way to upload deliverables/links as proof of their contribution.
- **Student Team Leaders:** Need to organize projects, assign tasks with clear deadlines, review submitted work, and balance workload across team members.
- **Instructors / Teaching Assistants:** Need visibility into overall team progress and documented, evidence-backed contribution logs to grade students fairly.

---

## 4. Core MVP Features (20-Week Roadmap)

1. **Feature 1 (UI & Layout):** Responsive multi-page workspace (`index.html`, `dashboard.html`, `details.html`) featuring a clean Kanban board (`To Do`, `In Progress`, `Review`, `Done`) and project progress overview.
2. **Feature 2 (Interactive State & Storage):** Dynamic client-side task filtering, status updates, deadline alerts, and workload distribution tracking using JS DOM manipulation and `localStorage`.
3. **Feature 3 (CRUD & Backend API):** Full Create, Read, Update, and Delete operations for projects, tasks, evidence uploads (files/PR links), and automated student contribution logs.
4. **Feature 4 (Authentication & Roles):** Role-based access control separating views and permissions for Students, Team Leaders (approval/revision rights), and Instructors/TAs.

---

## 5. Initial Page & Component Map

- `index.html` — **Landing Page & Value Proposition:** Project introduction, role-based Login/Register forms, and join-project-by-code entry *(Owner: Sohila — UI/UX & Rahma — Auth)*.
- `dashboard.html` — **Main Interactive Workspace:** Active projects list, interactive Kanban task board, deadline indicators, and team workload summary *(Owner: Jana — Frontend State & Logic)*.
- `details.html` — **Item Inspection / Form Submission View:** Detailed task view, evidence upload form (files/links), leader review/approval controls, and student contribution log table *(Owner: Rahma — Data/CRUD & Shimaa — QA)*.
