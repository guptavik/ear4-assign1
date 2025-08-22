class TaskManager {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.editingTaskId = null;
        this.init();
    }

    async init() {
        await this.loadTasks();
        this.bindEvents();
        this.renderTasks();
    }

    // Load tasks from Chrome storage
    async loadTasks() {
        try {
            // Check if chrome.storage is available
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
                const result = await chrome.storage.local.get(['tasks']);
                this.tasks = result.tasks || [];
            } else {
                // Fallback to localStorage for testing
                console.warn('Chrome storage not available, using localStorage');
                const stored = localStorage.getItem('tasks');
                this.tasks = stored ? JSON.parse(stored) : [];
            }
        } catch (error) {
            console.error('Error loading tasks:', error);
            this.tasks = [];
        }
    }

    // Save tasks to Chrome storage
    async saveTasks() {
        try {
            // Check if chrome.storage is available
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
                await chrome.storage.local.set({ tasks: this.tasks });
            } else {
                // Fallback to localStorage for testing
                localStorage.setItem('tasks', JSON.stringify(this.tasks));
            }
        } catch (error) {
            console.error('Error saving tasks:', error);
        }
    }

    // Bind event listeners
    bindEvents() {
        // Add task button
        const addTaskBtn = document.getElementById('addTaskBtn');
        if (addTaskBtn) {
            addTaskBtn.addEventListener('click', () => {
                this.addTask();
            });
        }

        // Enter key in task input
        const taskInput = document.getElementById('taskInput');
        if (taskInput) {
            taskInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addTask();
                }
            });
        }

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // Modal events
        const closeBtn = document.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeEditModal();
            });
        }

        const cancelEditBtn = document.getElementById('cancelEditBtn');
        if (cancelEditBtn) {
            cancelEditBtn.addEventListener('click', () => {
                this.closeEditModal();
            });
        }

        const saveTaskBtn = document.getElementById('saveTaskBtn');
        if (saveTaskBtn) {
            saveTaskBtn.addEventListener('click', () => {
                this.saveEditedTask();
            });
        }

        // Close modal when clicking outside
        const editModal = document.getElementById('editModal');
        if (editModal) {
            editModal.addEventListener('click', (e) => {
                if (e.target.id === 'editModal') {
                    this.closeEditModal();
                }
            });
        }

        // Enter key in edit modal
        const editTaskInput = document.getElementById('editTaskInput');
        if (editTaskInput) {
            editTaskInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.saveEditedTask();
                }
            });
        }

        // Event delegation for task buttons
        const taskList = document.getElementById('taskList');
        if (taskList) {
            taskList.addEventListener('click', (e) => {
                const taskItem = e.target.closest('.task-item');
                if (!taskItem) return;
                
                const taskId = taskItem.dataset.taskId;
                
                if (e.target.classList.contains('status-btn')) {
                    this.cycleTaskStatus(taskId);
                } else if (e.target.classList.contains('in-progress-btn')) {
                    this.setTaskInProgress(taskId);
                } else if (e.target.classList.contains('edit-btn')) {
                    this.editTask(taskId);
                } else if (e.target.classList.contains('delete-btn')) {
                    this.deleteTask(taskId);
                }
            });
        }
    }

    // Generate unique ID for tasks
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Add new task
    async addTask() {
        const taskInput = document.getElementById('taskInput');
        const prioritySelect = document.getElementById('prioritySelect');
        const dueDateInput = document.getElementById('dueDateInput');

        const taskText = taskInput.value.trim();
        if (!taskText) {
            taskInput.focus();
            return;
        }

        const newTask = {
            id: this.generateId(),
            text: taskText,
            priority: prioritySelect.value,
            dueDate: dueDateInput.value || null,
            status: 'in-progress', // Default to work in progress
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(newTask);
        await this.saveTasks();

        // Clear form
        taskInput.value = '';
        prioritySelect.value = 'medium';
        dueDateInput.value = '';

        this.renderTasks();
        taskInput.focus();
    }

    // Set task to in-progress status
    async setTaskInProgress(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            // Handle legacy tasks that might have 'completed' property
            if (task.hasOwnProperty('completed')) {
                task.status = task.completed ? 'complete' : 'pending';
                delete task.completed;
                delete task.completedAt;
            }
            
            task.status = 'in-progress';
            task.updatedAt = new Date().toISOString();
            await this.saveTasks();
            this.renderTasks();
        }
    }

    // Cycle through task states: pending → in-progress → complete → pending
    async cycleTaskStatus(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            // Handle legacy tasks that might have 'completed' property
            if (task.hasOwnProperty('completed')) {
                task.status = task.completed ? 'complete' : 'pending';
                delete task.completed;
                delete task.completedAt;
            }
            
            switch (task.status) {
                case 'pending':
                    task.status = 'in-progress';
                    break;
                case 'in-progress':
                    task.status = 'complete';
                    task.completedAt = new Date().toISOString();
                    break;
                case 'complete':
                    task.status = 'pending';
                    delete task.completedAt;
                    break;
                default:
                    task.status = 'in-progress';
            }
            
            task.updatedAt = new Date().toISOString();
            await this.saveTasks();
            this.renderTasks();
        }
    }

    // Delete task
    async deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            await this.saveTasks();
            this.renderTasks();
        }
    }

    // Open edit modal
    editTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        this.editingTaskId = taskId;
        
        document.getElementById('editTaskInput').value = task.text;
        document.getElementById('editPrioritySelect').value = task.priority;
        document.getElementById('editDueDateInput').value = task.dueDate || '';
        
        document.getElementById('editModal').style.display = 'block';
        document.getElementById('editTaskInput').focus();
    }

    // Save edited task
    async saveEditedTask() {
        const editTaskInput = document.getElementById('editTaskInput');
        const editPrioritySelect = document.getElementById('editPrioritySelect');
        const editDueDateInput = document.getElementById('editDueDateInput');

        const taskText = editTaskInput.value.trim();
        if (!taskText) {
            editTaskInput.focus();
            return;
        }

        const task = this.tasks.find(t => t.id === this.editingTaskId);
        if (task) {
            task.text = taskText;
            task.priority = editPrioritySelect.value;
            task.dueDate = editDueDateInput.value || null;
            task.updatedAt = new Date().toISOString();

            await this.saveTasks();
            this.renderTasks();
            this.closeEditModal();
        }
    }

    // Close edit modal
    closeEditModal() {
        document.getElementById('editModal').style.display = 'none';
        this.editingTaskId = null;
    }

    // Set filter
    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        
        this.renderTasks();
    }

    // Get filtered tasks
    getFilteredTasks() {
        return this.tasks.filter(task => {
            // Handle legacy tasks
            if (task.hasOwnProperty('completed')) {
                task.status = task.completed ? 'complete' : 'pending';
                delete task.completed;
            }
            
            switch (this.currentFilter) {
                case 'pending':
                    return task.status === 'pending';
                case 'in-progress':
                    return task.status === 'in-progress';
                case 'complete':
                    return task.status === 'complete';
                default:
                    return true; // Show all
            }
        });
    }

    // Format date for display
    formatDate(dateString) {
        if (!dateString) return '';
        
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        
        const isToday = date.toDateString() === today.toDateString();
        const isTomorrow = date.toDateString() === tomorrow.toDateString();
        const isOverdue = date < today && !isToday;
        
        let formattedDate;
        if (isToday) {
            formattedDate = 'Today';
        } else if (isTomorrow) {
            formattedDate = 'Tomorrow';
        } else {
            formattedDate = date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
            });
        }
        
        return { formattedDate, isOverdue };
    }

    // Get priority class
    getPriorityClass(priority) {
        return `priority-${priority}`;
    }

    // Create a single task element using DOM methods
    createTaskElement(task) {
        const { formattedDate, isOverdue } = this.formatDate(task.dueDate);
        
        // Handle legacy tasks
        if (task.hasOwnProperty('completed')) {
            task.status = task.completed ? 'complete' : 'pending';
            delete task.completed;
        }
        
        // Main task item container
        const taskItem = document.createElement('div');
        taskItem.className = `task-item ${task.status}`;
        taskItem.dataset.taskId = task.id;
        
        // Task header
        const taskHeader = document.createElement('div');
        taskHeader.className = 'task-header';
        
        // Task content
        const taskContent = document.createElement('div');
        taskContent.className = 'task-content';
        taskContent.textContent = task.text;
        
        // Task actions
        const taskActions = document.createElement('div');
        taskActions.className = 'task-actions';
        
        // Status button
        const statusBtn = document.createElement('button');
        statusBtn.className = 'task-btn status-btn';
        
        // Set button appearance based on current status
        switch (task.status) {
            case 'pending':
                statusBtn.title = 'Start work (move to in-progress)';
                statusBtn.textContent = '▶';
                statusBtn.classList.add('pending-btn');
                break;
            case 'in-progress':
                statusBtn.title = 'Mark as complete';
                statusBtn.textContent = '✓';
                statusBtn.classList.add('progress-btn');
                break;
            case 'complete':
                statusBtn.title = 'Move back to pending';
                statusBtn.textContent = '↺';
                statusBtn.classList.add('complete-btn');
                break;
            default:
                statusBtn.title = 'Start work';
                statusBtn.textContent = '▶';
                statusBtn.classList.add('pending-btn');
        }
        
        // Edit button
        const editBtn = document.createElement('button');
        editBtn.className = 'task-btn edit-btn';
        editBtn.title = 'Edit task';
        editBtn.textContent = '✎';
        
        // In-progress button (only show for pending and completed tasks)
        let inProgressBtn = null;
        if (task.status === 'pending' || task.status === 'complete') {
            inProgressBtn = document.createElement('button');
            inProgressBtn.className = 'task-btn in-progress-btn';
            inProgressBtn.title = 'Start working on this task';
            inProgressBtn.textContent = '⚡';
        }

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-btn delete-btn';
        deleteBtn.title = 'Delete task';
        deleteBtn.textContent = '✕';
        
        // Assemble actions
        taskActions.appendChild(statusBtn);
        if (inProgressBtn) {
            taskActions.appendChild(inProgressBtn);
        }
        taskActions.appendChild(editBtn);
        taskActions.appendChild(deleteBtn);
        
        // Assemble header
        taskHeader.appendChild(taskContent);
        taskHeader.appendChild(taskActions);
        
        // Task meta
        const taskMeta = document.createElement('div');
        taskMeta.className = 'task-meta';
        
        // Status badge
        const statusBadge = document.createElement('span');
        statusBadge.className = `status-badge status-${task.status}`;
        statusBadge.textContent = task.status.replace('-', ' ').toUpperCase();
        taskMeta.appendChild(statusBadge);
        
        // Priority badge
        const priorityBadge = document.createElement('span');
        priorityBadge.className = `priority-badge ${this.getPriorityClass(task.priority)}`;
        priorityBadge.textContent = task.priority;
        taskMeta.appendChild(priorityBadge);
        
        // Due date
        if (formattedDate) {
            const dueDateSpan = document.createElement('span');
            dueDateSpan.className = `due-date ${isOverdue ? 'overdue' : ''}`;
            dueDateSpan.textContent = formattedDate;
            taskMeta.appendChild(dueDateSpan);
        }
        
        // Assemble final task item
        taskItem.appendChild(taskHeader);
        taskItem.appendChild(taskMeta);
        
        return taskItem;
    }

    // Render tasks
    renderTasks() {
        const taskList = document.getElementById('taskList');
        const emptyState = document.getElementById('emptyState');
        
        const filteredTasks = this.getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            taskList.style.display = 'none';
            emptyState.style.display = 'block';
            
            // Update empty state message based on filter
            const emptyMessages = {
                all: 'No tasks yet. Add your first task above!',
                pending: 'No pending tasks.',
                'in-progress': 'No tasks in progress.',
                complete: 'No completed tasks yet.'
            };
            emptyState.querySelector('p').textContent = emptyMessages[this.currentFilter];
            return;
        }
        
        taskList.style.display = 'block';
        emptyState.style.display = 'none';
        
        // Clear existing tasks
        taskList.innerHTML = '';
        
        // Add each task using DOM methods
        filteredTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            taskList.appendChild(taskElement);
        });
    }


}

// Initialize the task manager when the popup loads
let taskManager;

// Add error handling for the initialization
function initializeTaskManager() {
    try {
        taskManager = new TaskManager();
        // Make taskManager globally accessible for button clicks
        window.taskManager = taskManager;
        console.log('Task Manager initialized successfully');
    } catch (error) {
        console.error('Error initializing Task Manager:', error);
    }
}

// Use both DOMContentLoaded and window load as fallbacks
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeTaskManager);
} else {
    // DOM is already loaded
    initializeTaskManager();
}
