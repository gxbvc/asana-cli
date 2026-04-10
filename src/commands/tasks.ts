import { Command } from "commander";
import { asanaFetch, asanaFetchAll } from "../api.js";
import { DEFAULT_PROJECT_ID, DEFAULT_WORKSPACE_ID } from "../config.js";

const TASK_LIST_FIELDS =
  "name,assignee.name,due_on,completed,completed_at,memberships.section.name,tags.name,created_at";
const TASK_DETAIL_FIELDS =
  "name,notes,html_notes,assignee.name,due_on,completed,completed_at,tags.name,created_at,modified_at,memberships.section.name,custom_fields.name,custom_fields.display_value,num_subtasks";

export function registerTasks(program: Command) {
  const tasks = program.command("tasks").description("Manage tasks");

  tasks
    .command("list")
    .description("List tasks in a project")
    .option("-p, --project <gid>", "Project GID", DEFAULT_PROJECT_ID)
    .option("-s, --section <name>", "Filter by section name")
    .option("--completed", "Include completed tasks (excluded by default)")
    .option("-l, --limit <n>", "Max tasks to return", "100")
    .action(async (opts) => {
      try {
        if (!opts.project) {
          throw new Error(
            "Project GID required. Use --project or set ASANA_PROJECT_ID in .env"
          );
        }

        const allTasks = await asanaFetchAll(
          `/projects/${opts.project}/tasks`,
          {
            params: {
              opt_fields: TASK_LIST_FIELDS,
              limit: opts.limit,
            },
          }
        );

        let filtered = allTasks;

        // Filter out completed by default
        if (!opts.completed) {
          filtered = filtered.filter((t: any) => !t.completed);
        }

        // Filter by section name
        if (opts.section) {
          const sectionLower = opts.section.toLowerCase();
          filtered = filtered.filter((t: any) =>
            t.memberships?.some(
              (m: any) =>
                m.section?.name?.toLowerCase().includes(sectionLower)
            )
          );
        }

        const tasks = filtered.map((t: any) => ({
          gid: t.gid,
          name: t.name,
          assignee: t.assignee?.name || null,
          dueOn: t.due_on || null,
          completed: t.completed,
          section:
            t.memberships?.[0]?.section?.name || null,
          tags: t.tags?.map((tag: any) => tag.name) || [],
        }));

        console.log(JSON.stringify({ ok: true, data: tasks }));
      } catch (err: any) {
        console.log(JSON.stringify({ ok: false, error: err.message }));
        process.exit(1);
      }
    });

  tasks
    .command("get <gid>")
    .description("Get task details")
    .action(async (gid) => {
      try {
        const resp = await asanaFetch(`/tasks/${gid}`, {
          params: { opt_fields: TASK_DETAIL_FIELDS },
        });
        const t = resp.data;

        // Fetch subtasks if any
        let subtasks: any[] = [];
        if (t.num_subtasks > 0) {
          const subResp = await asanaFetch(`/tasks/${gid}/subtasks`, {
            params: { opt_fields: "name,completed,assignee.name,due_on" },
          });
          subtasks = subResp.data.map((s: any) => ({
            gid: s.gid,
            name: s.name,
            completed: s.completed,
            assignee: s.assignee?.name || null,
            dueOn: s.due_on || null,
          }));
        }

        // Fetch recent stories (comments)
        const storiesResp = await asanaFetch(`/tasks/${gid}/stories`, {
          params: {
            opt_fields: "type,text,created_by.name,created_at",
          },
        });
        const comments = storiesResp.data
          .filter((s: any) => s.type === "comment")
          .map((s: any) => ({
            text: s.text,
            author: s.created_by?.name || null,
            createdAt: s.created_at,
          }));

        const task = {
          gid: t.gid,
          name: t.name,
          notes: t.notes || "",
          assignee: t.assignee?.name || null,
          dueOn: t.due_on || null,
          completed: t.completed,
          completedAt: t.completed_at || null,
          createdAt: t.created_at,
          modifiedAt: t.modified_at,
          section: t.memberships?.[0]?.section?.name || null,
          tags: t.tags?.map((tag: any) => tag.name) || [],
          customFields: t.custom_fields
            ?.filter((f: any) => f.display_value)
            .map((f: any) => ({
              name: f.name,
              value: f.display_value,
            })) || [],
          subtasks,
          comments,
        };

        console.log(JSON.stringify({ ok: true, data: task }));
      } catch (err: any) {
        console.log(JSON.stringify({ ok: false, error: err.message }));
        process.exit(1);
      }
    });

  tasks
    .command("search <query>")
    .description("Search tasks by text")
    .option("-w, --workspace <gid>", "Workspace GID", DEFAULT_WORKSPACE_ID)
    .option("-p, --project <gid>", "Scope to project")
    .option("--completed", "Include completed tasks")
    .action(async (query, opts) => {
      try {
        if (!opts.workspace) {
          throw new Error(
            "Workspace GID required. Use --workspace or set ASANA_WORKSPACE_ID in .env"
          );
        }
        const params: Record<string, string> = {
          "text": query,
          "opt_fields": TASK_LIST_FIELDS,
        };
        if (opts.project) {
          params["projects.any"] = opts.project;
        }
        if (!opts.completed) {
          params["completed"] = "false";
        }

        const resp = await asanaFetch(
          `/workspaces/${opts.workspace}/tasks/search`,
          { params }
        );

        const tasks = resp.data.map((t: any) => ({
          gid: t.gid,
          name: t.name,
          assignee: t.assignee?.name || null,
          dueOn: t.due_on || null,
          completed: t.completed,
          section: t.memberships?.[0]?.section?.name || null,
          tags: t.tags?.map((tag: any) => tag.name) || [],
        }));

        console.log(JSON.stringify({ ok: true, data: tasks }));
      } catch (err: any) {
        console.log(JSON.stringify({ ok: false, error: err.message }));
        process.exit(1);
      }
    });

  tasks
    .command("create")
    .description("Create a new task")
    .requiredOption("-n, --name <name>", "Task name")
    .option("-p, --project <gid>", "Add to project", DEFAULT_PROJECT_ID)
    .option("--assignee <email>", "Assign to user (email)")
    .option("--due <YYYY-MM-DD>", "Due date")
    .option("--notes <text>", "Task description")
    .option("--section <gid>", "Place in section (GID)")
    .action(async (opts) => {
      try {
        const body: any = { name: opts.name };
        if (opts.project) body.projects = [opts.project];
        if (opts.assignee) body.assignee = opts.assignee;
        if (opts.due) body.due_on = opts.due;
        if (opts.notes) body.notes = opts.notes;

        const resp = await asanaFetch("/tasks", {
          method: "POST",
          body,
        });

        // Move to section if specified
        if (opts.section) {
          await asanaFetch(`/sections/${opts.section}/addTask`, {
            method: "POST",
            body: { task: resp.data.gid },
          });
        }

        console.log(
          JSON.stringify({
            ok: true,
            data: {
              gid: resp.data.gid,
              name: resp.data.name,
              url: `https://app.asana.com/0/0/${resp.data.gid}`,
            },
          })
        );
      } catch (err: any) {
        console.log(JSON.stringify({ ok: false, error: err.message }));
        process.exit(1);
      }
    });

  tasks
    .command("update <gid>")
    .description("Update a task")
    .option("-n, --name <name>", "New name")
    .option("--assignee <email>", "Assign to user")
    .option("--due <YYYY-MM-DD>", "Due date")
    .option("--notes <text>", "Description")
    .option("--completed", "Mark completed")
    .action(async (gid, opts) => {
      try {
        const body: any = {};
        if (opts.name) body.name = opts.name;
        if (opts.assignee) body.assignee = opts.assignee;
        if (opts.due) body.due_on = opts.due;
        if (opts.notes) body.notes = opts.notes;
        if (opts.completed) body.completed = true;

        const resp = await asanaFetch(`/tasks/${gid}`, {
          method: "PUT",
          body,
        });

        console.log(
          JSON.stringify({
            ok: true,
            data: { gid: resp.data.gid, name: resp.data.name },
          })
        );
      } catch (err: any) {
        console.log(JSON.stringify({ ok: false, error: err.message }));
        process.exit(1);
      }
    });

  tasks
    .command("complete <gid>")
    .description("Mark a task complete")
    .action(async (gid) => {
      try {
        const resp = await asanaFetch(`/tasks/${gid}`, {
          method: "PUT",
          body: { completed: true },
        });
        console.log(
          JSON.stringify({
            ok: true,
            data: { gid: resp.data.gid, name: resp.data.name, completed: true },
          })
        );
      } catch (err: any) {
        console.log(JSON.stringify({ ok: false, error: err.message }));
        process.exit(1);
      }
    });

  tasks
    .command("comment <gid>")
    .description("Add a comment to a task")
    .requiredOption("-t, --text <text>", "Comment text")
    .action(async (gid, opts) => {
      try {
        const resp = await asanaFetch(`/tasks/${gid}/stories`, {
          method: "POST",
          body: { text: opts.text },
        });
        console.log(
          JSON.stringify({
            ok: true,
            data: {
              gid: resp.data.gid,
              text: resp.data.text,
              createdAt: resp.data.created_at,
            },
          })
        );
      } catch (err: any) {
        console.log(JSON.stringify({ ok: false, error: err.message }));
        process.exit(1);
      }
    });
}
