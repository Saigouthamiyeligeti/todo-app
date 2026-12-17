# Todo App

A todo app built with React, using JSON Server as a mock REST API.

## Features

- Add, edit and delete todos
- Mark todos as done and clear finished ones
- Search, filter (All, Active, Done) and sort A–Z
- A separate list for each user name
- Error message when a request to the server fails

## Tech stack

- React (Create React App)
- JSON Server

## Getting started

You need [Node.js](https://nodejs.org/) installed.

```bash
git clone https://github.com/Saigouthamiyeligeti/todo-app.git
cd todo-app
npm install
npm install --save-dev json-server
```

Start the API in one terminal (http://localhost:5000):

```bash
npm run server
```

Start the app in a second terminal (http://localhost:3000):

```bash
npm start
```

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/todos?userId=u_<name>` | Get one user’s todos |
| POST | `/todos` | Add a todo |
| PATCH | `/todos/:id` | Edit a todo or mark it done |
| DELETE | `/todos/:id` | Delete a todo |

## Limitations

The name screen is **not** authentication. Anyone can enter another name or call the API directly, so don’t store private information. JSON Server is meant for local development, not production.

## Possible improvements

- Real login and a database
- Tests
- Move to Vite and deploy