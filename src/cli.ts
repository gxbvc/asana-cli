import { Command } from "commander";
import "./config.js";
import { registerWorkspaces } from "./commands/workspaces.js";
import { registerProjects } from "./commands/projects.js";
import { registerTasks } from "./commands/tasks.js";
import { registerSections } from "./commands/sections.js";

const program = new Command();

program
  .name("asana-cli")
  .description("CLI for Asana project management")
  .version("1.0.0");

registerWorkspaces(program);
registerProjects(program);
registerTasks(program);
registerSections(program);

program.parseAsync().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
