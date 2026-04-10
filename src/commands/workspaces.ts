import { Command } from "commander";
import { asanaFetch } from "../api.js";

export function registerWorkspaces(program: Command) {
  program
    .command("workspaces")
    .description("List all workspaces")
    .action(async () => {
      try {
        const resp = await asanaFetch("/workspaces");
        const workspaces = resp.data.map((w: any) => ({
          gid: w.gid,
          name: w.name,
        }));
        console.log(JSON.stringify({ ok: true, data: workspaces }));
      } catch (err: any) {
        console.log(JSON.stringify({ ok: false, error: err.message }));
        process.exit(1);
      }
    });
}
