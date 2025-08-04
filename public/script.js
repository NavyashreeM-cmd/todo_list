document.addEventListener("DOMContentLoaded", loadTasks);

document.getElementById("taskForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    const task = document.getElementById("taskInput").value;
    if (task === "") return alert("Enter task");

    await fetch("/add-task", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `task=${task}`
    });
    loadTasks();
    document.getElementById("taskInput").value = "";
});

async function loadTasks() {
    const res = await fetch("/get-tasks");
    const tasks = await res.json();
    const taskList = document.getElementById("taskList");
    taskList.innerHTML = "";

    tasks.forEach(task => {
        const li = document.createElement("li");
        li.classList.add("task-item");

        // ✅ Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.onchange = () => updateTask(task._id, checkbox.checked, input.value);

        // ✅ Editable input
        const input = document.createElement("input");
        input.type = "text";
        input.value = task.task;
        input.classList.add("task-input");
        input.onchange = () => updateTask(task._id, checkbox.checked, input.value);

        // ✅ Delete button (Moved inside loop)
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.classList.add("delete-btn");
        deleteBtn.style.marginLeft = "10px";
        deleteBtn.onclick = () => deleteTask(task._id);

        // Append elements
        li.appendChild(checkbox);
        li.appendChild(input);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });
}

async function updateTask(id, completed, task) {
    await fetch(`/update-task/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `completed=${completed}&task=${task}`
    });
    loadTasks();
}

async function deleteTask(id) {
    await fetch(`/delete-task/${id}`, { method: "DELETE" });
    loadTasks();
}

function logout() {
    window.location.href = "/logout";
}
