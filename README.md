# SynQ — Work Together. Grow Together.

![SynQ — Work Together. Grow Together.](SynQ_%20Together%20We%20Grow.png)

**SynQ** is an academic team collaboration workspace for managing projects, tasks, evidence, and contribution records.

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

## 3. Project Scope (MVP)

SynQ focuses on academic team projects. The MVP will allow teams to:

- Create and manage projects, team members, and project goals.
- Break projects into tasks, assign owners and deadlines, and track task status.
- Submit evidence for completed work, such as uploaded files or links.
- Review submitted evidence and maintain contribution logs tied to tasks and submissions.
- Monitor project progress and team workload in one shared workspace.

The MVP does **not** include a campus event directory, event bookmarks, or club organizer tools.

---

## 4. Target Users (2–3 Personas)

- **University Students:** Need to see assigned tasks and deadlines, submit evidence, and have their work recorded.
- **Student Team Leaders:** Need to organize projects, assign and review tasks, and understand team workload.
- **Instructors / Teaching Assistants:** Need visibility into project progress and evidence-backed contribution records to support fair evaluation.

---

## 5. Core MVP Features (20-Week Roadmap)

1. **UI & Layout:** Responsive multi-page workspace with a project overview and Kanban task board (`To Do`, `In Progress`, `Review`, `Done`).
2. **Interactive State & Storage:** Task filtering, status updates, deadline alerts, and workload tracking using JavaScript and `localStorage`.
3. **Project and Task Management:** Create, read, update, and delete projects and tasks; associate evidence (files or links) and contribution records with tasks.
4. **Authentication & Roles:** Role-based access for students, team leaders, and instructors/TAs, including review and approval permissions.

## 6. Initial Page & Component Map

This is the **initial planned map** for the MVP. The current HTML pages are scaffolds; the components and interactions below are planned work, not claims that they are already implemented.

| Page | Purpose | Initial components | Primary ownership |
| :--- | :--- | :--- | :--- |
| `index.html` | Introduce SynQ and help users enter a workspace. | Project introduction, sign-in/register forms, join-project-by-code form. | Sohila — UI/UX; Rahma — auth/data |
| `dashboard.html` | Show team projects and provide a project-level progress view. | Project list, project summary/progress, Kanban task board, deadline indicators, workload summary. | Jana — frontend state & logic |
| `details.html` | Track an individual task and its submitted work. | Task details, evidence upload/link form, review controls, contribution log. | Rahma — data/CRUD; Shimaa — QA |
