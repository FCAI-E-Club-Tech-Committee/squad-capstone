# Capstone Project Proposal: TeamUp

**Team Name:** SynQ  
**Team Repository:** https://github.com/shimaa-2007/squad-SynQ-capstone-backup

---

## 1. Squad Roster & Mandatory Role Matrix

| Member Name | GitHub Username | Assigned Squad Role | Primary Module Ownership |
| :--- | :--- | :--- | :--- |
| Shimaa | `@shimaa-2007` | Git & QA Release Lead | Branch protection, PR release checks, testing & bug triage |
| Jana | `@jana-username` | Frontend State & Logic Lead | Client state management, DOM/localStorage logic, core UI interactions |
| Sohaila | `@sohilaswilam520` | Product & UI/UX Lead | Wireframes, design system, responsive layouts, user flows |
| Rahma | `@rahma-cmd` | Backend & Data Lead | REST API endpoints, database schema, authentication & CRUD logic

## 2. Problem Statement

University students often face challenges when working on group projects, including unclear task responsibilities, unequal workload distribution, missed deadlines, scattered project files, and difficulties tracking individual contributions. Instructors also struggle to monitor team progress and evaluate each student's actual contribution fairly.

**TeamUp** aims to solve these problems by providing a centralized platform for university project management, task assignment, progress tracking, evidence-based submissions, and contribution reporting. Unlike general-purpose project management tools, TeamUp focuses on academic teamwork, accountability, and documented student contributions.

---

## 3. Target Users (2–3 Personas)

* **University Students:** Manage assigned tasks, track deadlines, submit work, and document their contributions.
* **Team Leaders:** Organize projects, assign tasks, monitor progress, review submissions, and identify workload imbalances.
* **Instructors / Teaching Assistants:** Monitor project progress, review documented contributions, and support fair student evaluation.

---

## 4. Core MVP Features (20-Week Roadmap)

1. **Project & Team Workspace (Frontend UI):** Dashboard displaying project status, Kanban board (To Do, In Progress, Review, Done), and overall progress.
2. **Task Management & Deadlines (CRUD / REST API):** Creating, assigning, updating, and tracking tasks with clear deadlines and responsible members.
3. **Submission & Review Flow:** Uploading deliverables or PR links as proof of work, allowing team leaders to approve or request revisions.
4. **Role-Based Access & Contribution Tracking (Authentication):** Separate flows for Students, Team Leaders, and Instructors/TAs with automated contribution logs.

---

## 5. Initial Page & Component Map

* `index.html` — Landing Page & Value Proposition
* `styles.css` — Responsive Design System & Layout Styling
* `app.js` — Client State Management, DOM Events & `localStorage` Logic
