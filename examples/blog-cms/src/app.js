const apiUrl = '/api/posts';
const form = document.getElementById('post-form');
const titleInput = document.getElementById('post-title');
const authorInput = document.getElementById('post-author');
const bodyInput = document.getElementById('post-body');
const list = document.getElementById('post-list');

async function loadPosts() {
    const response = await fetch(apiUrl);
    const posts = await response.json();
    renderPosts(posts);
}

function renderPosts(posts) {
    list.innerHTML = posts.map(post => `
        <li class="post-item">
            <h2>${post.title}</h2>
            <p>${post.body}</p>
            <div class="post-meta">
                <span>${post.author}</span>
                <span>${new Date(post.created_at).toLocaleString()}</span>
            </div>
        </li>
    `).join('');
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const title = titleInput.value.trim();
    const author = authorInput.value.trim();
    const body = bodyInput.value.trim();

    if (!title || !author || !body) {return;}

    await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, author, body })
    });

    titleInput.value = '';
    authorInput.value = '';
    bodyInput.value = '';
    await loadPosts();
});

loadPosts();
