const apiUrl = '/api/todos';
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');

async function loadTodos() {
    const response = await fetch(apiUrl);
    const todos = await response.json();
    renderTodos(todos);
}

function renderTodos(todos) {
    list.innerHTML = todos.map(todo => `
        <li class="todo-item ${todo.completed ? 'completed' : ''}">
            <input type="checkbox" data-id="${todo.id}" ${todo.completed ? 'checked' : ''} />
            <span>${todo.title}</span>
            <button data-id="${todo.id}" class="delete-button">Delete</button>
        </li>
    `).join('');
}

async function addTodo(title) {
    await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
    });
    await loadTodos();
}

async function toggleTodo(id, completed) {
    await fetch(`${apiUrl}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed })
    });
    await loadTodos();
}

async function deleteTodo(id) {
    await fetch(`${apiUrl}/${id}`, {
        method: 'DELETE'
    });
    await loadTodos();
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const title = input.value.trim();
    if (!title) {return;}
    await addTodo(title);
    input.value = '';
});

list.addEventListener('click', async (event) => {
    const target = event.target;
    const id = target.dataset.id;
    if (!id) {return;}

    if (target.matches('.delete-button')) {
        await deleteTodo(id);
        return;
    }

    if (target.matches('input[type="checkbox"]')) {
        await toggleTodo(id, target.checked);
    }
});

loadTodos();
