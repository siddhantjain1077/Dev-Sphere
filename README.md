<<<<<<< HEAD
# DevSphere

DevSphere is an AI-powered developer command center intended to bring project
management, GitHub repositories, developer insights, and automation into one
workspace.

> **Current checkout:** This repository currently contains the Next.js frontend.
> The FastAPI backend, PostgreSQL schema, Docker/AWS deployment files, n8n
> workflows, and GitHub App server implementation are not included here. The
> architecture and integrations below describe the project direction; those
> services must be available separately for end-to-end use.

## What is implemented

The frontend currently includes:

- A dark developer dashboard with a project list and project creation form.
- GitHub repository listing with search and public/private filters.
- Repository metadata and statistics, including stars, forks, issues, and
  watchers.
- Recent commit listing.
- Branch selection and repository file browsing.
- Folder navigation, breadcrumbs, and file content viewing.
- Loading and error displays for the repository and file explorer flows.
- A shared Back button that follows browser history.

Some dashboard areas are placeholders: automation and AI integrations are not
connected, several navigation items only change the page heading, and some
activity/status values are static.

## Intended architecture

The intended request flow is:

```text
Browser
  └── Next.js frontend
        └── FastAPI backend
              ├── PostgreSQL
              └── GitHub App / GitHub API

n8n workflows and AI services are planned integrations.
```

The frontend uses `NEXT_PUBLIC_API_URL` to reach the API. GitHub credentials
and app tokens should be handled by the backend, not placed in browser code or
in `NEXT_PUBLIC_*` environment variables.

## Technology

### Present in this checkout

- Next.js 16 App Router
- React 19 and TypeScript
- Tailwind CSS 4
- Lucide icons and shadcn-style UI components

### Planned or external to this checkout

- FastAPI and Python
- PostgreSQL
- GitHub App integration
- Docker and AWS EC2
- n8n Community Edition
- AI-powered assistant and code analysis

## Getting started

### Requirements

- Node.js compatible with the installed Next.js version
- npm
- A separately running FastAPI backend for project and GitHub data

### Install and run the frontend

From the project directory:

```bash
cd frontend
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Configure the API URL

The frontend defaults to `http://localhost:8000`. If the backend uses another
address, set `NEXT_PUBLIC_API_URL` in `frontend/.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8000
```

If `frontend/.env.local` already exists, add or update only this setting; do
not replace the file. Environment files are ignored by Git. Restart the Next.js
development server after changing the value.

The backend must allow requests from the frontend origin (for local development,
typically `http://localhost:3000`) through its CORS configuration.

## Frontend routes

| Route | Purpose |
| --- | --- |
| `/` | Dashboard and project management |
| `/github` | GitHub repository list |
| `/github/[owner]/[repo]` | Repository details and file explorer |

## Backend API expected by the frontend

The API client in [`frontend/src/lib/api.ts`](frontend/src/lib/api.ts) calls:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/projects/` | List projects |
| `GET` | `/projects/{id}` | Get one project |
| `POST` | `/projects/` | Create a project |
| `GET` | `/github/repositories` | List GitHub repositories |
| `GET` | `/github/repositories/{owner}/{repo}` | Get repository details |
| `GET` | `/github/repositories/{owner}/{repo}/commits?limit={n}` | List recent commits |
| `GET` | `/github/repositories/{owner}/{repo}/branches` | List branches |
| `GET` | `/github/repositories/{owner}/{repo}/contents?path={path}&ref={branch}` | List files and folders |
| `GET` | `/github/repositories/{owner}/{repo}/file?path={path}&ref={branch}` | Read a file |

The frontend expects JSON response shapes represented by the TypeScript
interfaces in `frontend/src/lib/api.ts`. The backend implementation is not in
this checkout, so its authentication, response compatibility, and CORS behavior
have not been verified here.

## Checks

Run these commands from `frontend/`:

```bash
npm run lint
npx tsc --noEmit --incremental false
npm run build
```

## Project layout

```text
.
├── README.md
├── .gitignore
└── frontend/
    ├── src/app/                 # Dashboard and GitHub routes
    ├── src/components/          # Shared and UI components
    ├── src/hooks/               # React hooks
    ├── src/lib/api.ts           # API types and fetch functions
    ├── package.json
    └── next.config.ts
```

Local Claude Code settings belong in `.claude/settings.local.json`; that file
is ignored and should not contain API keys. Never commit API keys, tokens,
`.env` files, or other credentials.

## Deployment and integrations

The project brief describes AWS EC2, Docker, PostgreSQL, n8n, and a GitHub App.
Their deployment and backend configuration files are not present in this
checkout, so no deployment commands or production-readiness claims are made
here. Add those instructions when the corresponding source and infrastructure
configuration are available.
=======
# Dev-Sphere
>>>>>>> ca69f2a8a4ecb34f1deb33547987121f3cf72188
