# AfriCode Todo App Example

A minimal interactive example that demonstrates Bun-native routing, SQLite persistence, and a simple task UI.

## Run the App

```bash
cd examples/todo-app
bun run server.js
```

Then open `http://localhost:3010` in your browser.

## Features

- Add a todo item
- Toggle completion status
- Delete todos
- Uses Bun `sqlite` and native `fetch`
- Simple static UI with JavaScript module client

## Project Structure

- `server.js` — Bun server and API routes
- `public/index.html` — App shell and UI
- `public/styles.css` — App styling
- `src/app.js` — Client-side state and interaction
- `todo.db` — Local SQLite database file created on startup

## API Endpoints

- `GET /api/todos`
- `POST /api/todos`
- `PATCH /api/todos/:id`
- `DELETE /api/todos/:id`

## Notes

This example is intentionally small to demonstrate how to build an AfriCode-powered app with minimal dependencies and high performance.
