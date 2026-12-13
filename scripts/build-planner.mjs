import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

// Ship only the web export of the same app. The separate account prototype is not involved.
function run(args) {
  const result = spawnSync(process.execPath, args, {
    cwd: "mobile",
    stdio: "inherit",
    env: { ...process.env, EXPO_NO_TELEMETRY: "1", VILLAGE_WEB_PLANNER: "1" },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
const cli = resolve("mobile/node_modules/expo/bin/cli");
if (!existsSync(cli) || process.env.CI || process.env.VERCEL) {
  run([
    process.env.npm_execpath,
    "ci",
    "--include=dev",
    "--no-audit",
    "--no-fund",
  ]);
}
run([
  cli,
  "export",
  "--platform",
  "web",
  "--output-dir",
  "../public/planner",
  "--max-workers",
  "2",
]);
const page = "public/planner/index.html";
const html = readFileSync(page, "utf8");
if (!html.includes("/planner/_expo/"))
  throw new Error("The planner export is missing its base URL");
writeFileSync(
  page,
  html.replace(
    "</head>",
    '<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex"><style>body{background:#f8f6ef}</style></head>',
  ),
);
