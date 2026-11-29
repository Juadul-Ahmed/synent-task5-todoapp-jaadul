
/* =========================================
   1. APPLICATION STATE
========================================= */

const STORAGE_KEY = "taskflow_tasks";

let tasks = loadTasks();
let currentFilter = "all";

/* =========================================
   2. DOM ELEMENTS
========================================= */

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");

const totalCount = document.getElementById("total-count");
const completedCount = document.getElementById("completed-count");
const pendingCount = document.getElementById("pending-count");

const filterButtons = document.querySelectorAll(".filter-btn");
const navItems = document.querySelectorAll(".nav-item");

/* =========================================
   3. LOAD TASKS FROM LOCAL STORAGE
========================================= */

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (!savedTasks) {
            return [];
        }

        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) {
            return [];
        }

        return parsedTasks.filter(task =>
            task &&
            typeof task.id === "string" &&
            typeof task.text === "string" &&
            typeof task.completed === "boolean"
        );

    } catch (error) {
        console.error("Failed to load tasks:", error);
        return [];
    }
}

/* =========================================
   4. SAVE TASKS TO LOCAL STORAGE
========================================= */

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error("Failed to save tasks:", error);
        alert("Unable to save tasks. Please check your browser storage.");
    }
}

/* =========================================
   5. ADD NEW TASK
========================================= */

function addTask(text) {
    const newTask = {
        id: crypto.randomUUID(),
        text: text,
        completed: false
    };

    tasks.unshift(newTask);

    saveTasks();
    renderTasks();
}

// Listen for form submission
taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (!taskText) {
        taskInput.focus();
        return;
    }

    addTask(taskText);

    taskInput.value = "";
    taskInput.focus();
});

/* =========================================
   6. TOGGLE TASK COMPLETION
========================================= */

function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderTasks();
}

/* =========================================
   7. DELETE TASK
========================================= */

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

/* =========================================
   8. CREATE TASK ELEMENT
========================================= */

function createTaskElement(task) {
    const taskItem = document.createElement("div");
    taskItem.className = "task-item";

    if (task.completed) {
        taskItem.classList.add("completed");
    }

    // Completion button
    const completeButton = document.createElement("button");
    completeButton.type = "button";
    completeButton.className = "complete-btn";
    completeButton.textContent = task.completed ? "✓" : "";

    completeButton.setAttribute(
        "aria-label",
        task.completed ? "Mark as active" : "Mark as completed"
    );

    completeButton.addEventListener("click", () => {
        toggleTask(task.id);
    });

    // Task text
    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = task.text;

    // Delete button
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "✕";
    deleteButton.setAttribute("aria-label", "Delete task");

    deleteButton.addEventListener("click", () => {
        deleteTask(task.id);
    });

    taskItem.append(
        completeButton,
        taskText,
        deleteButton
    );

    return taskItem;
}

/* =========================================
   9. FILTER TASKS
========================================= */

function getFilteredTasks() {
    if (currentFilter === "active") {
        return tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        return tasks.filter(task => task.completed);
    }

    return tasks;
}

/* =========================================
   10. RENDER TASKS
========================================= */

function renderTasks() {
    taskList.replaceChildren();

    const filteredTasks = getFilteredTasks();

    if (filteredTasks.length === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "empty-state";

        const emptyIcon = document.createElement("div");
        emptyIcon.className = "empty-icon";
        emptyIcon.textContent = "✓";

        const emptyTitle = document.createElement("h3");
        emptyTitle.textContent =
            currentFilter === "completed"
                ? "No completed tasks yet"
                : currentFilter === "active"
                    ? "No pending tasks"
                    : "No tasks yet";

        const emptyMessage = document.createElement("p");
        emptyMessage.textContent =
            currentFilter === "all"
                ? "Add your first task and start being productive."
                : "Your tasks will appear here when available.";

        emptyState.append(
            emptyIcon,
            emptyTitle,
            emptyMessage
        );

        taskList.appendChild(emptyState);

    } else {
        filteredTasks.forEach(task => {
            taskList.appendChild(createTaskElement(task));
        });
    }

    updateStatistics();
    updateFilterStyles();
}

/* =========================================
   11. UPDATE DASHBOARD STATISTICS
========================================= */

function updateStatistics() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    totalCount.textContent = total;
    completedCount.textContent = completed;
    pendingCount.textContent = pending;
}

/* =========================================
   12. FILTER EVENT LISTENERS
========================================= */

function setFilter(filter) {
    currentFilter = filter;
    renderTasks();
}

// Sidebar navigation
navItems.forEach(item => {
    item.addEventListener("click", () => {
        setFilter(item.dataset.filter);
    });
});

// Task toolbar filters
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        setFilter(button.dataset.filter);
    });
});

/* =========================================
   13. UPDATE FILTER STYLES
========================================= */

function updateFilterStyles() {
    navItems.forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.filter === currentFilter
        );
    });

    filterButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );
    });
}

/* =========================================
   14. INITIALIZE APPLICATION
========================================= */

renderTasks();

console.log("TaskFlow initialized successfully!");
