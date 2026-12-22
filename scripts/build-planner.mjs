import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import sharp from "sharp";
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
// Keep the Home Screen entry independent of the current tab, route and selections.
const iconSizes = [180, 192, 512];
await Promise.all(
  iconSizes.map((size) =>
    sharp("mobile/assets/village-icon.png")
      .resize(size, size)
      .png()
      .toFile(`public/planner/icon-${size}.png`),
  ),
);
const manifest = {
  id: "/planner",
  name: "Your Village",
  short_name: "Your Village",
  description: "Find family support, ask a friend and plan your week.",
  lang: "en-AU",
  start_url: "/planner",
  scope: "/planner",
  display: "standalone",
  background_color: "#F8F6EF",
  theme_color: "#334F43",
  icons: iconSizes
    .filter((size) => size >= 192)
    .map((size) => ({
      src: `/planner/icon-${size}.png`,
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
};
writeFileSync("public/planner/manifest.webmanifest", JSON.stringify(manifest));
writeFileSync(
  page,
  html.replace(
    "</head>",
    `<meta name="referrer" content="no-referrer">
      <meta name="robots" content="noindex">
      <meta name="theme-color" content="${manifest.theme_color}">
      <meta name="apple-mobile-web-app-title" content="Your Village">
      <link rel="manifest" href="/planner/manifest.webmanifest">
      <link rel="apple-touch-icon" sizes="180x180" href="/planner/icon-180.png">
      <style>body{background:${manifest.background_color}}</style>
    </head>`,
  ),
);
