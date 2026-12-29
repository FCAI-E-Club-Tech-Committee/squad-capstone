/**
 * SynQ UI Controller — Live API Integration
 * Connected to apiService.js (Create, Read, Update, Delete + Loading/Empty/Success/Error states)
 */
import {
  getProjectTasks,
  createTask,
  updateTask,
  deleteTask
} from "./services/apiService.js"; // تأكدي من مسار الملف لو مش جوه فولدر services

// Project ID الافتراضي (عدّليه لو مشروعك ليه ID مختلف في الداتابيز)
const DEFAULT_PROJECT_ID = "proj-1";

document.addEventListener("DOMContentLoaded", () => {
  // DOM Elements
  const tasksContainer = document.getElementById("tasks-container");
  const loadingState = document.getElementById("loading-state");
  const errorState = document.getElementById("error-state");
  const errorMessage = document.getElementById("error-message");
  const emptyState = document.getElementById("empty-state");
  const toastContainer = document.getElementById("toast-container");

  const completionPercent = document.getElementById("completion-percent");
  const completionBar = document.getElementById("completion-bar");
  const completionSubtext = document.getElementById("completion-subtext");

  const retryBtn = document.getElementById("retry-btn");
  const openAddBtn = document.getElementById("open-add-modal-btn");
  const addFirstBtn = document.getElementById("add-first-btn");
  const switcherBtns = document.querySelectorAll(".switcher-btn");

  // Modal Elements
  const modal = document.getElementById("task-modal");
  const modalTitle = document.getElementById("modal-title");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const cancelModalBtn = document.getElementById("cancel-modal-btn");
  const taskForm = document.getElementById("task-form");
  const saveTaskBtn = document.getElementById("save-task-btn");

  const idInput = document.getElementById("task-id-input");
  const titleInput = document.getElementById("task-title-input");
  const priorityInput = document.getElementById("task-priority-input");
  const ownerInput = document.getElementById("task-owner-input");
  const dueInput = document.getElementById("task-due-input");

  let currentTasks = [];

  // Deterministic UI State Controller (Zero Stale States)
  function setUIState(state, message = "") {
    tasksContainer.classList.add("hidden");
    loadingState.classList.add("hidden");
    errorState.classList.add("hidden");
    emptyState.classList.add("hidden");

    if (state === "loading") {
      loadingState.classList.remove("hidden");
    } else if (state === "error") {
      if (message) errorMessage.textContent = message;
      errorState.classList.remove("hidden");
    } else if (state === "empty") {
      emptyState.classList.remove("hidden");
    } else {
      tasksContainer.classList.remove("hidden");
    }
  }

  function showToast(message, isError = false) {
    const toast = document.createElement("div");
    toast.className = `toast ${isError ? "toast--error" : ""}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function updateProgress(tasks) {
    const total = tasks.length;
    const done = tasks.filter((t) => t.completed || t.status === "COMPLETED").length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    completionPercent.textContent = `${pct}%`;
    completionBar.value = pct;
    completionBar.textContent = `${pct}%`;
    completionSubtext.textContent = `${done} of ${total} deliverables verified`;
  }

  function formatDate(dateStr) {
    if (!dateStr) return "";
    const d = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  function renderTasks(tasks) {
    tasksContainer.innerHTML = "";
    updateProgress(tasks);

    if (tasks.length === 0) {
      setUIState("empty");
      return;
    }

    tasks.forEach((task) => {
      const isDone = Boolean(task.completed || task.status === "COMPLETED");
      const li = document.createElement("li");
      li.className = "task-row";
      li.innerHTML = `
        <div class="task-row__left">
          <input type="checkbox" id="chk-${task.id}" class="task-check" ${isDone ? "checked" : ""}>
          <label for="chk-${task.id}" class="task-name">${task.title}</label>
        </div>
        <div class="task-row__right">
          <span class="prio-tag ${task.priority === "HIGH" ? "prio--high" : "prio--medium"}">${task.priority || "MEDIUM"}</span>
          <span class="task-owner">${task.owner || task.assignedTo || "Unassigned"}</span>
          <time class="task-due" datetime="${task.dueDate || ""}">${formatDate(task.dueDate)}</time>
          <div class="task-actions">
            <button type="button" class="btn-icon" data-action="edit" data-id="${task.id}">Edit</button>
            <button type="button" class="btn-icon btn-icon--danger" data-action="delete" data-id="${task.id}">Delete</button>
          </div>
        </div>
      `;

      // Toggle Complete
      const checkbox = li.querySelector(".task-check");
      checkbox.addEventListener("change", async () => {
        checkbox.disabled = true;
        try {
          const updated = await updateTask(task.id, {
            completed: checkbox.checked,
            status: checkbox.checked ? "COMPLETED" : "PENDING"
          });
          const idx = currentTasks.findIndex((t) => t.id === task.id);
          if (idx !== -1) currentTasks[idx] = { ...currentTasks[idx], ...updated };
          updateProgress(currentTasks);
          showToast(checkbox.checked ? "Deliverable marked complete!" : "Deliverable reopened.");
        } catch (err) {
          checkbox.checked = !checkbox.checked;
          showToast(err.message || "Failed to update task.", true);
        } finally {
          checkbox.disabled = false;
        }
      });

      // Edit Button
      li.querySelector('[data-action="edit"]').addEventListener("click", () => openModal(task));

      // Delete Button
      const delBtn = li.querySelector('[data-action="delete"]');
      delBtn.addEventListener("click", async () => {
        delBtn.disabled = true;
        try {
          await deleteTask(task.id);
          currentTasks = currentTasks.filter((t) => t.id !== task.id);
          renderTasks(currentTasks);
          showToast("Deliverable deleted.");
        } catch (err) {
          delBtn.disabled = false;
          showToast(err.message || "Failed to delete task.", true);
        }
      });

      tasksContainer.appendChild(li);
    });

    setUIState("normal");
  }

  async function loadTasks() {
    setUIState("loading");
    try {
      const response = await getProjectTasks(DEFAULT_PROJECT_ID);
      currentTasks = Array.isArray(response) ? response : (response?.data || response?.tasks || []);
      renderTasks(currentTasks);
    } catch (err) {
      setUIState("error", err.message || "Could not load deliverables from the server.");
    }
  }

  // Modal Controls
  function openModal(task = null) {
    taskForm.reset();
    if (task) {
      modalTitle.textContent = "Edit Deliverable";
      idInput.value = task.id;
      titleInput.value = task.title || "";
      priorityInput.value = task.priority || "MEDIUM";
      ownerInput.value = task.owner || task.assignedTo || "";
      dueInput.value = task.dueDate || "";
    } else {
      modalTitle.textContent = "Add Deliverable";
      idInput.value = "";
      dueInput.value = "2026-12-25";
    }
    modal.classList.remove("hidden");
  }

  function closeModal() {
    modal.classList.add("hidden");
  }

  openAddBtn.addEventListener("click", () => openModal());
  addFirstBtn.addEventListener("click", () => openModal());
  closeModalBtn.addEventListener("click", closeModal);
  cancelModalBtn.addEventListener("click", closeModal);

  taskForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      title: titleInput.value.trim(),
      priority: priorityInput.value,
      owner: ownerInput.value.trim(),
      dueDate: dueInput.value
    };
    if (!payload.title || !payload.owner || !payload.dueDate) return;

    saveTaskBtn.disabled = true;
    saveTaskBtn.textContent = "Saving...";

    try {
      const existingId = idInput.value;
      if (existingId) {
        const updated = await updateTask(existingId, payload);
        const idx = currentTasks.findIndex((t) => t.id === existingId);
        if (idx !== -1) currentTasks[idx] = { ...currentTasks[idx], ...(updated || payload) };
        showToast("Deliverable updated successfully!");
      } else {
        const created = await createTask(DEFAULT_PROJECT_ID, payload);
        currentTasks.unshift(created?.data || created);
        showToast("Deliverable added successfully!");
      }
      closeModal();
      renderTasks(currentTasks);
      setActiveSwitcher("normal");
    } catch (err) {
      showToast(err.message || "Failed to save deliverable.", true);
    } finally {
      saveTaskBtn.disabled = false;
      saveTaskBtn.textContent = "Save Deliverable";
    }
  });

  // State Simulator Buttons (for QA / Demo)
  function setActiveSwitcher(mode) {
    switcherBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.sim === mode);
    });
  }

  switcherBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.sim;
      setActiveSwitcher(mode);
      if (mode === "loading") setUIState("loading");
      else if (mode === "error") setUIState("error", "Simulated 404 API error. Click Retry to recover.");
      else if (mode === "empty") setUIState("empty");
      else renderTasks(currentTasks);
    });
  });

  retryBtn.addEventListener("click", () => {
    setActiveSwitcher("normal");
    loadTasks();
  });

  // Initial Load
  loadTasks();
});
