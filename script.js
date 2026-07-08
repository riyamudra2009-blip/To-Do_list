// Select important elements from the page.
const todoForm = document.getElementById("todo-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const totalCount = document.getElementById("total-count");
const completedCount = document.getElementById("completed-count");
const clearAllButton = document.getElementById("clear-all-btn");

// Load tasks from local storage when the page opens.
let tasks = JSON.parse(localStorage.getItem("todoTasks")) || [];
let editingTaskId = null;

// Save the current tasks to local storage.
function saveTasks() {
  localStorage.setItem("todoTasks", JSON.stringify(tasks));
}

// Update the counters at the top of the app.
function updateStats() {
  const completedTasks = tasks.filter((task) => task.completed).length;
  totalCount.textContent = tasks.length;
  completedCount.textContent = completedTasks;
}

// Render all tasks to the list.
function renderTasks() {
  taskList.innerHTML = "";

  if (tasks.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.className = "empty-state";
    emptyState.textContent = "No tasks yet. Add your first one!";
    taskList.appendChild(emptyState);
    updateStats();
    return;
  }

  tasks.forEach((task) => {
    const listItem = document.createElement("li");
    listItem.className = `task-item ${task.completed ? "completed" : ""}`;

    if (editingTaskId === task.id) {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "edit-input";
      editInput.value = task.text;
      editInput.maxLength = 80;
      editInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          saveEditedTask(task.id, editInput.value);
        } else if (event.key === "Escape") {
          cancelEditingTask();
        }
      });

      const editActions = document.createElement("div");
      editActions.className = "task-actions";

      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.className = "save-btn";
      saveButton.textContent = "Save";
      saveButton.addEventListener("click", () => saveEditedTask(task.id, editInput.value));

      const cancelButton = document.createElement("button");
      cancelButton.type = "button";
      cancelButton.className = "cancel-btn";
      cancelButton.textContent = "Cancel";
      cancelButton.addEventListener("click", cancelEditingTask);

      editActions.appendChild(saveButton);
      editActions.appendChild(cancelButton);

      listItem.appendChild(editInput);
      listItem.appendChild(editActions);
      taskList.appendChild(listItem);
      requestAnimationFrame(() => editInput.focus());
      return;
    }

    const taskButton = document.createElement("button");
    taskButton.type = "button";
    taskButton.className = "task-text";
    taskButton.textContent = task.text;
    taskButton.addEventListener("click", () => toggleTask(task.id));

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "edit-btn";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => editTask(task.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.setAttribute("aria-label", `Delete ${task.text}`);
    deleteButton.innerHTML = "&times;";
    deleteButton.addEventListener("click", (event) => {
      event.stopPropagation();
      deleteTask(task.id);
    });

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);

    listItem.appendChild(taskButton);
    listItem.appendChild(actions);
    taskList.appendChild(listItem);
  });

  updateStats();
}

// Add a new task from the form.
function addTask(event) {
  event.preventDefault();

  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: Date.now(),
    text,
    completed: false,
  });

  taskInput.value = "";
  saveTasks();
  renderTasks();
  taskInput.focus();
}

// Toggle the completed state of a task.
function toggleTask(taskId) {
  tasks = tasks.map((task) =>
    task.id === taskId ? { ...task, completed: !task.completed } : task
  );

  saveTasks();
  renderTasks();
}

// Start editing the selected task inline.
function editTask(taskId) {
  editingTaskId = taskId;
  renderTasks();
}

// Save the new text for a task.
function saveEditedTask(taskId, updatedText) {
  const trimmedText = updatedText.trim();
  if (!trimmedText) {
    window.alert("Task cannot be empty.");
    return;
  }

  tasks = tasks.map((task) =>
    task.id === taskId ? { ...task, text: trimmedText } : task
  );

  editingTaskId = null;
  saveTasks();
  renderTasks();
}

// Cancel the inline edit mode.
function cancelEditingTask() {
  editingTaskId = null;
  renderTasks();
}

// Remove one task from the list.
function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasks();
  renderTasks();
}

// Clear every task from the list.
function clearAllTasks() {
  if (tasks.length === 0) {
    return;
  }

  const confirmed = window.confirm("Clear all tasks?");
  if (!confirmed) {
    return;
  }

  tasks = [];
  saveTasks();
  renderTasks();
}

// Connect event listeners.
todoForm.addEventListener("submit", addTask);
clearAllButton.addEventListener("click", clearAllTasks);

// Show tasks when the page loads.
renderTasks();
