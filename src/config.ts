import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, "..", ".env") });

export const ASANA_ACCESS_TOKEN = process.env.ASANA_ACCESS_TOKEN;
if (!ASANA_ACCESS_TOKEN) {
  console.error(
    "Error: ASANA_ACCESS_TOKEN is required. Copy .env.example to .env and fill in credentials."
  );
  process.exit(1);
}

export const DEFAULT_WORKSPACE_ID = process.env.ASANA_WORKSPACE_ID || "";
export const DEFAULT_PROJECT_ID = process.env.ASANA_PROJECT_ID || "";
