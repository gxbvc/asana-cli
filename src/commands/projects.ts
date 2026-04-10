import { Command } from "commander";
import { asanaFetch } from "../api.js";
import { DEFAULT_WORKSPACE_ID } from "../config.js";

export function registerProjects(program: Command) {
  const projects = program
    .command("projects")
    .description("Manage projects");

  projects
    .command("list")
    .description("List projects in a workspace")
    .option("-w, --workspace <gid>", "Workspace GID", DEFAULT_WORKSPACE_ID)
    .action(async (opts) => {
      try {
        if (!opts.workspace) {
          throw new Error("Workspace GID required. Use --workspace or set ASANA_WORKSPACE_ID in .env");
        }
        const resp = await asanaFetch(`/workspaces/${opts.workspace}/projects`, {
          params: { opt_fields: "name,archived,color,created_at", limit: "100" },
        });
        const projects = resp.data.map((p: any) => ({
          gid: p.gid,
          name: p.name,
          archived: p.archived,
          color: p.color,
        }));
        console.log(JSON.stringify({ ok: true, data: projects }));
      } catch (err: any) {
        console.log(JSON.stringify({ ok: false, error: err.message }));
        process.exit(1);
      }
    });
}
