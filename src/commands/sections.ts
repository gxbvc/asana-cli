import { Command } from "commander";
import { asanaFetch } from "../api.js";
import { DEFAULT_PROJECT_ID } from "../config.js";

export function registerSections(program: Command) {
  const sections = program.command("sections").description("Manage sections");

  sections
    .command("list")
    .description("List sections in a project")
    .option("-p, --project <gid>", "Project GID", DEFAULT_PROJECT_ID)
    .action(async (opts) => {
      try {
        if (!opts.project) {
          throw new Error(
            "Project GID required. Use --project or set ASANA_PROJECT_ID in .env"
          );
        }
        const resp = await asanaFetch(`/projects/${opts.project}/sections`, {
          params: { opt_fields: "name" },
        });
        const sections = resp.data.map((s: any) => ({
          gid: s.gid,
          name: s.name,
        }));
        console.log(JSON.stringify({ ok: true, data: sections }));
      } catch (err: any) {
        console.log(JSON.stringify({ ok: false, error: err.message }));
        process.exit(1);
      }
    });

  sections
    .command("move <taskGid>")
    .description("Move a task to a section")
    .requiredOption("--to <sectionGid>", "Target section GID")
    .action(async (taskGid, opts) => {
      try {
        await asanaFetch(`/sections/${opts.to}/addTask`, {
          method: "POST",
          body: { task: taskGid },
        });
        console.log(
          JSON.stringify({
            ok: true,
            data: { task: taskGid, section: opts.to },
          })
        );
      } catch (err: any) {
        console.log(JSON.stringify({ ok: false, error: err.message }));
        process.exit(1);
      }
    });
}
