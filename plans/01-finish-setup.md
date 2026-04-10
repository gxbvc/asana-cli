# asana-cli Implementation Plan

CLI for interacting with Asana project management. Use case: managing tasks and projects for Stacks Audio (and potentially other projects).

**Note:** No Asana project/workspace IDs were found in the Stacks codebase. Before building this tool, confirm that an Asana workspace is actually being used for Stacks, and get the workspace ID and relevant project IDs.

## API Reference

- **Base URL:** `https://app.asana.com/api/1.0/`
- **Auth:** Personal Access Token (PAT) — simplest for CLI use
- **Docs:** https://developers.asana.com/reference/rest-api-reference

## Environment Variables

```env
ASANA_ACCESS_TOKEN=                 # Personal Access Token (create at https://app.asana.com/0/developer-console)
ASANA_WORKSPACE_ID=                 # Default workspace GID
ASANA_PROJECT_ID=                   # Default project GID (optional, for convenience)
```

## Commands to Implement

### Phase 1 — Read

1. **`asana-cli workspaces`** — List workspaces
   - Output: `{ok, data: [{gid, name}]}`
   - Run this first to discover the workspace ID

2. **`asana-cli projects list`** — List projects in workspace
   - `--workspace <gid>` (defaults to ASANA_WORKSPACE_ID)
   - Output: `{ok, data: [{gid, name, archived, color, createdAt}]}`

3. **`asana-cli tasks list`** — List tasks in a project
   - `--project <gid>` (defaults to ASANA_PROJECT_ID)
   - `--assignee me|<email>` — Filter by assignee
   - `--completed` — Include completed tasks
   - `--section <name>` — Filter by section/column
   - `--limit 50`
   - Output: `{ok, data: [{gid, name, assignee, dueOn, completed, section, tags}]}`

4. **`asana-cli tasks get <TASK_GID>`** — Get task details
   - Output: `{ok, data: {gid, name, notes, assignee, dueOn, completed, tags, subtasks, comments, customFields}}`

5. **`asana-cli tasks search <query>`** — Search tasks
   - `--project <gid>` — Scope to project
   - Uses Asana search API

### Phase 2 — Create & Update

6. **`asana-cli tasks create --name "Task name"`** — Create a task
   - `--project <gid>` — Add to project
   - `--assignee <email>` — Assign
   - `--due <YYYY-MM-DD>` — Set due date
   - `--notes "description"` — Task description
   - `--section <name>` — Place in section

7. **`asana-cli tasks update <TASK_GID>`** — Update a task
   - `--name`, `--assignee`, `--due`, `--notes`, `--completed`

8. **`asana-cli tasks complete <TASK_GID>`** — Mark task complete
9. **`asana-cli tasks comment <TASK_GID> --text "comment"`** — Add a comment

### Phase 3 — Sections & Tags

10. **`asana-cli sections list --project <gid>`** — List sections (board columns)
11. **`asana-cli sections move <TASK_GID> --to <SECTION_GID>`** — Move task to section
12. **`asana-cli tags list`** — List tags in workspace

## Implementation Notes

- Asana API uses GIDs (globally unique IDs) for everything — store workspace/project GIDs in .env for convenience
- Rate limit: 1500 req/min — generous for CLI use
- Pagination: use `offset` parameter with `next_page.offset` from response
- Asana's `opt_fields` parameter controls which fields are returned — always specify to avoid extra API calls
- Task search endpoint: `GET /workspaces/{gid}/tasks/search` — supports full-text and field filters
- Consider adding `--pretty` flag for table-formatted output of task lists

## Build & Register

```bash
cd ~/tools/asana-cli
npm install && npm run build && npm link
cp .env.example .env  # fill in ASANA_ACCESS_TOKEN, run `asana-cli workspaces` to get workspace ID
# git init, gh repo create, add to sync.sh + AGENTS.md
```
