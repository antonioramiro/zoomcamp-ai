function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

const csrftoken = getCookie('csrftoken');

async function addTask() {
    const input = document.getElementById('newTaskInput');
    const title = input.value.trim();
    if (!title) return;

    try {
        const response = await fetch('/api/add/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrftoken
            },
            body: JSON.stringify({ title: title })
        });

        if (response.ok) {
            const task = await response.json();
            appendTask(task);
            input.value = '';
            const emptyState = document.getElementById('emptyState');
            if (emptyState) emptyState.remove();
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function appendTask(task) {
    const taskList = document.getElementById('taskList');
    const div = document.createElement('div');
    div.className = 'task-item';
    div.dataset.id = task.id;
    div.innerHTML = `
        <div class="checkbox" onclick="toggleTask(${task.id})"></div>
        <div class="task-content">
            ${task.title}
        </div>
        <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
    `;
    taskList.prepend(div);
}

async function toggleTask(id) {
    const taskItem = document.querySelector(`.task-item[data-id="${id}"]`);
    const checkbox = taskItem.querySelector('.checkbox');
    const content = taskItem.querySelector('.task-content');
    const isCompleted = checkbox.classList.contains('checked');

    // Optimistic update
    checkbox.classList.toggle('checked');
    content.classList.toggle('completed');

    try {
        await fetch(`/api/update/${id}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrftoken
            },
            body: JSON.stringify({ completed: !isCompleted })
        });
    } catch (error) {
        // Revert on error
        checkbox.classList.toggle('checked');
        content.classList.toggle('completed');
        console.error('Error:', error);
    }
}

async function deleteTask(id) {
    if (!confirm('Are you sure?')) return;

    const taskItem = document.querySelector(`.task-item[data-id="${id}"]`);

    try {
        const response = await fetch(`/api/delete/${id}/`, {
            method: 'DELETE',
            headers: {
                'X-CSRFToken': csrftoken
            }
        });

        if (response.ok) {
            taskItem.remove();
            const taskList = document.getElementById('taskList');
            if (taskList.children.length === 0) {
                taskList.innerHTML = `
                    <div class="task-item" id="emptyState" style="justify-content: center; color: var(--apple-gray);">
                        No reminders yet
                    </div>
                `;
            }
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        addTask();
    }
}
