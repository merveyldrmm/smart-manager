//Select elements
const newTaskButton = document.querySelector(".new-task-button");
//Modal elements
const taskModal = document.querySelector(".task-modal");
const closeModalButton = document.querySelector(".close-modal-button");

//Theme button
const themeToggle = document.querySelector(".theme-toggle");
//Open modal
newTaskButton.addEventListener("click", () =>{
    taskModal.classList.add("show");

    taskTitleInput.focus();
});

//Close modal 
closeModalButton.addEventListener("click", () => {
    taskModal.classList.remove("show");
});

//Form elements
const taskForm = document.getElementById("task-form");
const taskTitleInput = document.getElementById("task-title");
const taskList = document.querySelector(".task-list");
const searchInput = document.querySelector(".search-input");
const filterButtons = document.querySelectorAll(".filter-button");

//Current filter
let currentFilter = "all";

//Progress elements
const progressFill = document.querySelector(".progress-fill");
const progressPercentage = document.querySelector(".progress-percentage");

//Tasks array
let tasks = [];

//Save tasks to localStorage
function saveTasks() {
    localStorage.setItem("smartManagerTasks", JSON.stringify(tasks));
}


// Create task element
function createTaskElement(task) {
    const taskItem = document.createElement("li");
    taskItem.classList.add("task-item");

    if (task.completed) {
        taskItem.classList.add("completed");
    }

    taskItem.innerHTML = `
        <span class="task-title">${task.title}</span>

        <div class="task-actions">
            <button class="delete-task-button" type="button">
                🗑️
            </button>

            <button class="complete-task-button" type="button">
                ✓
            </button>
        </div>
    `;

    // Remove empty state
    const emptyState = document.querySelector(".empty-state");
    if (emptyState) {
        emptyState.remove();
    }

    // Complete button
    const completeButton = taskItem.querySelector(".complete-task-button");

    completeButton.addEventListener("click", () => {
        taskItem.classList.toggle("completed");

        task.completed = taskItem.classList.contains("completed");

        saveTasks();
        updateProgress();
    });

    // Delete button
    const deleteButton = taskItem.querySelector(".delete-task-button");

    deleteButton.addEventListener("click", () => {
        const isConfirmed = confirm(
            "Bu görevi silmek istediğinize emin misiniz?"
        );

        if (!isConfirmed) {
            return;
        }

        taskItem.remove();

        tasks = tasks.filter((t) => t !== task);

        saveTasks();

        if (taskList.children.length === 0) {
            taskList.innerHTML = `
                <li class="empty-state">
                    Henüz görev yok. İlk görevinizi ekleyin!
                </li>
            `;
        }

        updateProgress();
    });

    taskList.appendChild(taskItem);
}

//Load tasks from LocalStorage
function loadTasks() {
    const savedTasks = localStorage.getItem("smartManagerTasks");

    if (savedTasks) {
        tasks = JSON.parse(savedTasks);

        tasks.forEach((task) => {
            createTaskElement(task);
        });
        updateProgress();
    }
}

//Apply saved theme
function loadTheme() {
    const savedTheme = localStorage.getItem("smartManagerTheme");

    if(savedTheme === "dark") {
        document.body.classList.add("dark");
        themeToggle.textContent = "☀️";
    }
}

// Toggle theme 
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    if (isDark) {
        localStorage.setItem("smartManagerTheme", "dark");
        themeToggle.textContent = "☀️";
    }
    else {
        localStorage.setItem("smartManagerTheme", "light");
        themeToggle.textContent = "🌙";
    }
});

//Update progress
function updateProgress () {
    const allTasks = document.querySelectorAll(".task-item");
    const completedTasks = document.querySelectorAll(".task-item.completed");

    const total = allTasks.length;
    const completed = completedTasks.length;

    let percentage = 0;

    if (total > 0) {
        percentage = Math.round((completed / total) * 100);
    }

    progressFill.style.width = `${percentage}%`;
    progressPercentage.textContent = `${percentage}%`;
}

// Filter tasks
function filterTasks() {
    const searchText = searchInput.value.toLowerCase().trim();

    const taskItems = document.querySelectorAll(".task-item");

    taskItems.forEach((taskItem) => {
        const title = taskItem
            .querySelector(".task-title")
            .textContent
            .toLowerCase();

        const isCompleted = taskItem.classList.contains("completed");

        // Search control
        const matchesSearch = title.includes(searchText);

        // Filter control
        let matchesFilter = true;

        if (currentFilter === "active") {
            matchesFilter = !isCompleted;
        }

        if (currentFilter === "completed") {
            matchesFilter = isCompleted;
        }

        // Show / hide task
        if (matchesSearch && matchesFilter) {
            taskItem.style.display = "flex";
        } else {
            taskItem.style.display = "none";
        }
    });
}


// Add new task
taskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const taskTitle = taskTitleInput.value.trim();

    //Empty control
    if (taskTitle === "") {
        alert("Lütfen bir görev adı girin.");
        return;
    }

    //Add task to array
    tasks.push({
        title: taskTitle,
        completed:false
    });

    saveTasks();

    createTaskElement(tasks[tasks.length - 1]);

    updateProgress();

    taskTitleInput.value = "";

    taskModal.classList.remove("show");

});

//Search while typing
searchInput.addEventListener("input", filterTasks);

//Filter button event
filterButtons.forEach((button) => {
    button.addEventListener("click", () => {

        //Remove active class from all butons
        filterButtons.forEach((btn) => {
            btn.classList.remove("active");
        });

        //Add active class to clicked button
        button.classList.add("active");

        const buttonText = button.textContent.trim();

        if(buttonText === "Hepsi") {
            currentFilter = "all";
        }

        if(buttonText === "Devam eden") {
            currentFilter = "active";
        }

        if(buttonText === "Tamamlanan") {
            currentFilter = "completed";
        }

        filterTasks();
    });
});

//Initialize app
loadTasks();
loadTheme();
loadTasks();