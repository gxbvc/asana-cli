# asana-cli

CLI for interacting with Asana project management. Manage tasks, projects, and sections across multiple workspaces.

## Prerequisites

- Node.js 18+
- Asana Personal Access Token ([create one here](https://app.asana.com/0/developer-console))

## Setup

```bash
npm install
npm run build
npm link
cp .env.example .env  # Fill in ASANA_ACCESS_TOKEN
asana-cli workspaces   # Get workspace IDs, add to .env
```

## Usage

```bash
# Discover workspaces and projects
asana-cli workspaces
asana-cli projects list

# List tasks (uses default project from .env)
asana-cli tasks list
asana-cli tasks list --section "In progress"
asana-cli tasks list --completed

# Task details
asana-cli tasks get <gid>

# Create and manage tasks
asana-cli tasks create --name "Fix bug" --due 2026-03-15 --section <section_gid>
asana-cli tasks update <gid> --name "Updated name"
asana-cli tasks complete <gid>
asana-cli tasks comment <gid> --text "Done!"

# Sections (board columns)
asana-cli sections list
asana-cli sections move <task_gid> --to <section_gid>

# Switch workspace/project
asana-cli projects list --workspace <other_workspace_gid>
asana-cli tasks list --project <other_project_gid>
```

## Output

All commands output JSON to stdout: `{"ok": true, "data": ...}` or `{"ok": false, "error": "..."}`.

## Note

Task search (`asana-cli tasks search`) requires an Asana Premium plan.
