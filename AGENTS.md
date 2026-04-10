# asana-cli

CLI for Asana project management. Defaults to Stacks workspace/project; override with flags for other boards.

## Commands

```bash
asana-cli workspaces                              # List all workspaces
asana-cli projects list [-w <workspace_gid>]      # List projects in workspace
asana-cli sections list [-p <project_gid>]        # List sections (board columns)
asana-cli tasks list [-p <project_gid>]           # List incomplete tasks
asana-cli tasks list --section "In progress"      # Filter by section name
asana-cli tasks list --completed                  # Include completed tasks
asana-cli tasks get <task_gid>                    # Full task details + subtasks + comments
asana-cli tasks search <query> [-w <workspace>]   # Search tasks (requires Asana Premium)
asana-cli tasks create -n "Name" [--due YYYY-MM-DD] [--notes "text"] [--section <gid>] [--assignee email]
asana-cli tasks update <gid> [--name "x"] [--due "x"] [--notes "x"] [--completed]
asana-cli tasks complete <gid>                    # Mark task complete
asana-cli tasks comment <gid> -t "comment text"   # Add a comment
asana-cli sections move <task_gid> --to <section_gid>  # Move task to section
```

## Switching Workspaces/Projects

Default workspace and project are set in `.env`. Override per-command:

```bash
asana-cli projects list --workspace 1213475501889479        # List GXB projects
asana-cli tasks list --project 1209102815870688             # List tasks in specific project
asana-cli sections list --project 1209102815870688          # Sections for specific project
```

## Known Workspaces

| GID | Name |
|-----|------|
| 1209102667743689 | Stacks (default) |
| 1213475501889479 | GXB |
| 11768468836156 | Dynamic Scripting MVP |
| 13217590049987 | Backup Cave |

## Stacks Sections

| GID | Name |
|-----|------|
| 1209102730239324 | Inbox |
| 1209102730239328 | Parking Lot |
| 1212466242859380 | Next |
| 1209102731475690 | In progress |
| 1209102731475693 | Complete |
| 1209102731476004 | 🗑️ |
| 1209286348065014 | Support - Needs Attention |
| 1209286348065015 | Support - Holding |
| 1209286348065016 | Support - Closed |

## Examples

```bash
asana-cli tasks list --section "Next"
asana-cli tasks create -n "Fix login bug" --section 1212466242859380 --due 2026-03-15
asana-cli tasks complete 1209312165853937
asana-cli sections move 1209312165853937 --to 1209102731475693
```

Requires `.env` with `ASANA_ACCESS_TOKEN`, `ASANA_WORKSPACE_ID`, `ASANA_PROJECT_ID`. See `.env.example`.
