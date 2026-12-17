const form = document.querySelector("#taskForm");
const taskInput = document.querySelector("#taskInput");
const subjectInput = document.querySelector("#subjectInput");
const taskList = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");
const filters = document.querySelectorAll(".filter");

let tasks = JSON.parse(localStorage.getItem("studysprint-tasks") || "[]");
let currentFilter = "all";

document.querySelector("#todayDate").textContent = new Intl.DateTimeFormat("en", {
  weekday: "short", month: "short", day: "numeric"
}).format(new Date());

function saveTasks() {
  localStorage.setItem("studysprint-tasks", JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = "";
  const visibleTasks = tasks.filter(task => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item ${task.done ? "completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark ${task.name} as completed`);
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.name;

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = task.subject;

    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Delete ${task.name}`);
    remove.addEventListener("click", () => {
      tasks = tasks.filter(entry => entry.id !== task.id);
      saveTasks();
      renderTasks();
    });

    item.append(checkbox, name, tag, remove);
    taskList.append(item);
  });

  const total = tasks.length;
  const done = tasks.filter(task => task.done).length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  document.querySelector("#totalCount").textContent = total;
  document.querySelector("#doneCount").textContent = done;
  document.querySelector("#progressText").textContent = `${percent}%`;
  document.querySelector("#progressBar").style.width = `${percent}%`;
  document.querySelector("#progressCaption").textContent =
    total ? `${done} of ${total} tasks completed — keep going!` : "Every task completed is a step forward.";
  emptyState.hidden = visibleTasks.length > 0;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = taskInput.value.trim();
  if (!name) return;

  tasks.unshift({
    id: Date.now(),
    name,
    subject: subjectInput.value,
    done: false
  });

  saveTasks();
  taskInput.value = "";
  currentFilter = "all";
  filters.forEach(button => button.classList.toggle("active", button.dataset.filter === "all"));
  renderTasks();
  taskInput.focus();
});

filters.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filters.forEach(filter => filter.classList.toggle("active", filter === button));
    renderTasks();
  });
});

renderTasks();
