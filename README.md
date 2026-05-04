# React CRUD Multi-Container Demo

This project demonstrates a full CRUD React app running as a multi-container Docker application:

- `frontend`: React + Vite served by Nginx on `http://localhost:8081`
- `api`: Node.js + Express REST API on `http://localhost:5050`
- `db`: PostgreSQL database on host port `55432`

## Run Locally With Docker

```powershell
docker compose up --build
```

Open:

```text
http://localhost:8081
```

If any of those ports are already used, choose your own:

```powershell
$env:FRONTEND_PORT="8082"
$env:API_PORT="5051"
$env:DB_PORT="55433"
docker compose up --build
```

## CRUD Demo

Use the form to create tasks. Each task can be edited, marked complete or active, and deleted. The data is stored in PostgreSQL through the API.

API endpoints:

- `GET /api/health`
- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

## Jenkins Pipeline

The `Jenkinsfile` performs:

1. Checkout
2. Install dependencies
3. Lint frontend and backend
4. Run backend tests
5. Build Docker images
6. Start the multi-container stack and smoke-test the API

For a Windows Jenkins agent, ensure these tools are installed and available in `PATH`:

- Git
- Node.js / npm
- Docker Desktop
- Docker Compose plugin

Create a Jenkins Pipeline job pointing at this Git repository and use `Jenkinsfile` from SCM.

You can also paste the contents of `Jenkinsfile` directly into a Jenkins Pipeline job configured with "Pipeline script".

## Git Commands

```powershell
git init
git add .
git commit -m "Add React CRUD multi-container demo"
git remote add origin <your-repo-url>
git push -u origin main
```
