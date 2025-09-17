// Task Manager JavaScript

// DOM Elements
const sidebar = document.getElementById('sidebar');
const sidebarOpen = document.getElementById('sidebar-open');
const sidebarToggle = document.getElementById('sidebar-toggle');
const navAll = document.getElementById('nav-all');
const navCompleted = document.getElementById('nav-completed');
const navPending = document.getElementById('nav-pending');
const navSettings = document.getElementById('nav-settings');
const pageTitle = document.getElementById('page-title');
const themeToggle = document.getElementById('theme-toggle');
const addTaskBtn = document.getElementById('add-task-btn');
const searchInput = document.getElementById('search-input');
const filterStatus = document.getElementById('filter-status');
const filterPriority = document.getElementById('filter-priority');
const filterDueDate = document.getElementById('filter-due-date');
const taskList = document.getElementById('task-list');
const taskModal = document.getElementById('task-modal');
const modalTitle = document.getElementById('modal-title');
const taskForm = document.getElementById('task-form');
const taskTitle = document.getElementById('task-title');
const taskDescription = document.getElementById('task-description');
const taskDueDate = document.getElementById('task-due-date');
const taskPriority = document.getElementById('task-priority');
const cancelBtn = document.getElementById('cancel-btn');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

// Global Variables
let tasks = [];
let currentFilter = 'all';
let currentView = 'all';
let editingTaskId = null;
let draggedElement = null;

// Load tasks from localStorage
function loadTasks() {
    const storedTasks = localStorage.getItem('tasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Render tasks
function renderTasks() {
    taskList.innerHTML = '';
    let filteredTasks = tasks;

    // Apply view filter
    if (currentView === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    } else if (currentView === 'pending') {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    // Apply status filter
    if (filterStatus.value !== 'all') {
        filteredTasks = filteredTasks.filter(task =>
            filterStatus.value === 'completed' ? task.completed : !task.completed
        );
    }

    // Apply priority filter
    if (filterPriority.value !== 'all') {
        filteredTasks = filteredTasks.filter(task => task.priority === filterPriority.value);
    }

    // Apply due date filter
    if (filterDueDate.value) {
        filteredTasks = filteredTasks.filter(task => task.dueDate === filterDueDate.value);
    }

    // Apply search filter
    const searchTerm = searchInput.value.toLowerCase();
    if (searchTerm) {
        filteredTasks = filteredTasks.filter(task =>
            task.title.toLowerCase().includes(searchTerm) ||
            task.description.toLowerCase().includes(searchTerm)
        );
    }

    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        taskList.appendChild(taskElement);
    });
}

// Create task element
function createTaskElement(task) {
    const div = document.createElement('div');
    div.className = `task-card bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 priority-${task.priority} ${task.completed ? 'completed' : ''}`;
    div.draggable = true;
    div.dataset.id = task.id;

    const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date';
    const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;

    div.innerHTML = `
        <div class="flex items-start justify-between">
            <div class="flex-1">
                <h3 class="task-title text-lg font-semibold mb-1 ${task.completed ? 'line-through text-gray-500' : ''}">${task.title}</h3>
                <p class="text-gray-600 dark:text-gray-400 mb-2">${task.description || 'No description'}</p>
                <div class="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                    <span class="flex items-center">
                        <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                        </svg>
                        ${dueDate}
                    </span>
                    <span class="capitalize">${task.priority} priority</span>
                </div>
                ${isOverdue ? '<span class="text-red-500 text-sm font-medium">Overdue</span>' : ''}
            </div>
            <div class="flex items-center space-x-2 ml-4">
                <button class="complete-btn p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" aria-label="${task.completed ? 'Mark as incomplete' : 'Mark as complete'}">
                    <svg class="w-5 h-5 ${task.completed ? 'text-green-500' : 'text-gray-400'}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                </button>
                <button class="edit-btn p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" aria-label="Edit task">
                    <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                </button>
                <button class="delete-btn p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" aria-label="Delete task">
                    <svg class="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                </button>
            </div>
        </div>
    `;

    // Add event listeners
    div.querySelector('.complete-btn').addEventListener('click', () => toggleComplete(task.id));
    div.querySelector('.edit-btn').addEventListener('click', () => openEditModal(task.id));
    div.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id));

    // Drag and drop
    div.addEventListener('dragstart', handleDragStart);
    div.addEventListener('dragend', handleDragEnd);
    div.addEventListener('dragover', handleDragOver);
    div.addEventListener('drop', handleDrop);

    return div;
}

// Add new task
function addTask(title, description, dueDate, priority) {
    const newTask = {
        id: generateId(),
        title,
        description,
        dueDate,
        priority,
        completed: false,
        createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    showToast('Task added successfully!');
}

// Edit task
function editTask(id, title, description, dueDate, priority) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.title = title;
        task.description = description;
        task.dueDate = dueDate;
        task.priority = priority;
        saveTasks();
        renderTasks();
        showToast('Task updated successfully!');
    }
}

// Delete task
function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
        showToast('Task deleted successfully!');
    }
}

// Toggle complete
function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        showToast(task.completed ? 'Task marked as complete!' : 'Task marked as incomplete!');
    }
}

// Open add modal
function openAddModal() {
    editingTaskId = null;
    modalTitle.textContent = 'Add New Task';
    taskForm.reset();
    taskModal.classList.remove('hidden');
    taskTitle.focus();
}

// Open edit modal
function openEditModal(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        editingTaskId = id;
        modalTitle.textContent = 'Edit Task';
        taskTitle.value = task.title;
        taskDescription.value = task.description;
        taskDueDate.value = task.dueDate;
        taskPriority.value = task.priority;
        taskModal.classList.remove('hidden');
        taskTitle.focus();
    }
}

// Close modal
function closeModal() {
    taskModal.classList.add('hidden');
    editingTaskId = null;
    taskForm.reset();
}

// Show toast
function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Theme toggle
function toggleTheme() {
    if (document.documentElement.classList.contains('dark')) {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    } else {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }
    updateThemeIcon();
}

function updateThemeIcon() {
    const isDark = document.documentElement.classList.contains('dark');
    themeToggle.innerHTML = isDark ?
        `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
        </svg>` :
        `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
        </svg>`;
}

// Drag and drop handlers
function handleDragStart(e) {
    draggedElement = e.target;
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target.outerHTML);
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    draggedElement = null;
    document.querySelectorAll('.task-card').forEach(card => {
        card.classList.remove('drag-over');
    });
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (e.target.classList.contains('task-card')) {
        e.target.classList.add('drag-over');
    }
}

function handleDrop(e) {
    e.preventDefault();
    const target = e.target.closest('.task-card');
    if (target && draggedElement !== target) {
        const draggedId = draggedElement.dataset.id;
        const targetId = target.dataset.id;
        const draggedIndex = tasks.findIndex(t => t.id === draggedId);
        const targetIndex = tasks.findIndex(t => t.id === targetId);

        // Reorder tasks array
        const [draggedTask] = tasks.splice(draggedIndex, 1);
        tasks.splice(targetIndex, 0, draggedTask);

        saveTasks();
        renderTasks();
    }
}

// Navigation
function setView(view) {
    currentView = view;
    document.querySelectorAll('#sidebar nav a').forEach(link => {
        link.classList.remove('bg-blue-100', 'dark:bg-blue-900', 'text-blue-700', 'dark:text-blue-300');
    });
    switch (view) {
        case 'all':
            navAll.classList.add('bg-blue-100', 'dark:bg-blue-900', 'text-blue-700', 'dark:text-blue-300');
            pageTitle.textContent = 'All Tasks';
            break;
        case 'completed':
            navCompleted.classList.add('bg-blue-100', 'dark:bg-blue-900', 'text-blue-700', 'dark:text-blue-300');
            pageTitle.textContent = 'Completed Tasks';
            break;
        case 'pending':
            navPending.classList.add('bg-blue-100', 'dark:bg-blue-900', 'text-blue-700', 'dark:text-blue-300');
            pageTitle.textContent = 'Pending Tasks';
            break;
        case 'settings':
            navSettings.classList.add('bg-blue-100', 'dark:bg-blue-900', 'text-blue-700', 'dark:text-blue-300');
            pageTitle.textContent = 'Settings';
            break;
    }
    renderTasks();
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    renderTasks();

    // Load theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
    }
    updateThemeIcon();

    // Sidebar
    sidebarOpen.addEventListener('click', () => sidebar.classList.remove('-translate-x-full'));
    sidebarToggle.addEventListener('click', () => sidebar.classList.add('-translate-x-full'));

    // Navigation
    navAll.addEventListener('click', (e) => { e.preventDefault(); setView('all'); });
    navCompleted.addEventListener('click', (e) => { e.preventDefault(); setView('completed'); });
    navPending.addEventListener('click', (e) => { e.preventDefault(); setView('pending'); });
    navSettings.addEventListener('click', (e) => { e.preventDefault(); setView('settings'); });

    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);

    // Add task
    addTaskBtn.addEventListener('click', openAddModal);

    // Modal
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = taskTitle.value.trim();
        const description = taskDescription.value.trim();
        const dueDate = taskDueDate.value;
        const priority = taskPriority.value;

        if (editingTaskId) {
            editTask(editingTaskId, title, description, dueDate, priority);
        } else {
            addTask(title, description, dueDate, priority);
        }
        closeModal();
    });

    cancelBtn.addEventListener('click', closeModal);

    // Close modal on outside click
    taskModal.addEventListener('click', (e) => {
        if (e.target === taskModal) {
            closeModal();
        }
    });

    // Filters
    searchInput.addEventListener('input', renderTasks);
    filterStatus.addEventListener('change', renderTasks);
    filterPriority.addEventListener('change', renderTasks);
    filterDueDate.addEventListener('change', renderTasks);

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
        if (e.key === 'n' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            openAddModal();
        }
    });

    // Initial view
    setView('all');
});
