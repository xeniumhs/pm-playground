# PM Playground

This repository contains a minimal pnpm workspace initialized for JavaScript
development. Run the following steps from Windows PowerShell.

## Prerequisites

Install and configure these tools before initializing or developing the project:

- [Git](https://git-scm.com/download/win)
- [Node.js](https://nodejs.org/) (includes npm)
- pnpm
- Docker Desktop, if you plan to use containers
- Visual Studio Code, if you use VS Code for development

Confirm that each tool is available:

```powershell
node --version
npm --version
pnpm --version
git --version
docker --version
docker compose version
code --version
```

The versions do not need to match exactly, but Node.js and pnpm must run
without errors. If Docker is installed, confirm that its engine is running:

```powershell
docker info
```

## Install pnpm

The repository pins pnpm in `package.json`. Enable Corepack, which is included
with supported Node.js releases, and activate pnpm:

```powershell
corepack enable
corepack prepare pnpm@12.30.1 --activate
pnpm --version
```

You can use the following alternative if Corepack is unavailable:

```powershell
npm install --global pnpm
```

## Initialize or open the project

Clone the repository if you do not already have a local copy:

```powershell
git clone <repository-url>
Set-Location pm-playground
```

If the repository is already open in VS Code or exists on your computer, open
it with:

```powershell
Set-Location D:\Desktop\Intern\pm-playground
code .
```

The rest of this guide assumes the PowerShell terminal is at the repository
root, where `package.json`, `pnpm-workspace.yaml`, and `pnpm-lock.yaml` are
located.

## Install dependencies

Install the workspace dependencies and create or update the lockfile:

```powershell
pnpm install
```

The installation creates `node_modules/` locally. This directory is ignored by
Git and should not be committed.

## Workspace initialization details

For a brand-new repository, the project metadata and workspace file are
created with:

```powershell
pnpm init
New-Item pnpm-workspace.yaml -ItemType File
```

In this workspace, `pnpm-workspace.yaml` declares which packages belong to the
monorepo:

```yaml
packages: []
```

The empty `packages` list is currently intentional: no packages or applications
have been added yet. When package directories are added, replace it with the
appropriate workspace patterns, for example:

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

> **Do not run `pnpm init` again in an existing project** unless you need to
> recreate or intentionally replace `package.json`.

## Review project configuration

Inspect the package metadata and ignore rules:

```powershell
Get-Content package.json
Get-Content pnpm-workspace.yaml
Get-Content .gitignore
```

At this stage, `package.json` defines the project name and pins pnpm to
`12.30.1`. It also contains a placeholder test script that intentionally exits
with an error until real tests are added.

## Check Git state

Verify that the repository is available and review its status:

```powershell
git branch --show-current
git status --short --branch
```

Before starting work, create or switch to a feature branch:

```powershell
git switch -c feature/<short-description>
```

## Environment files

Do not commit secrets or local configuration. The existing `.gitignore`
excludes:

- `node_modules/`
- `.env` and `.env.*`
- `dist/`
- `coverage/`

The `.gitignore` explicitly keeps `.env.example` trackable so it can document
required environment variables without exposing real values:

```powershell
New-Item .env.example -ItemType File
# Add variable names only, for example:
# API_URL=
```

## Verify setup

Run the repository-level checks after initialization:

```powershell
pnpm install
git status --short --branch
docker info
```

Docker is not required unless a future package or service depends on it. The
project currently has no application start command or test suite configured.

Creating and switching to new branch
``` git switch -c xen/setup-workspace```
