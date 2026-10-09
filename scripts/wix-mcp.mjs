import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

export function parseDotEnv(contents) {
  const credentials = {};

  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const match = line.replace(/^export\s+/, "").match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;

    const [, key, rawValue] = match;
    if (key !== "WIX_API_KEY" && key !== "WIX_ACCOUNT_ID") continue;

    const value = rawValue.trim();
    credentials[key] = value.startsWith('"') && value.endsWith('"')
      ? value.slice(1, -1)
      : value;
  }

  for (const key of ["WIX_API_KEY", "WIX_ACCOUNT_ID"]) {
    if (!credentials[key]) throw new Error(`Missing ${key} in .env`);
  }

  return credentials;
}

export function mcpCommand(
  platform,
  nodePath = process.execPath,
  npxCliPath = resolve(dirname(process.execPath), "node_modules", "npm", "bin", "npx-cli.js")
) {
  return platform === "win32"
    ? { command: nodePath, args: [npxCliPath], options: { stdio: "inherit" } }
    : { command: "npx", args: [], options: { stdio: "inherit" } };
}

function start() {
  const envPath = resolve(process.cwd(), ".env");
  let credentials;

  try {
    credentials = parseDotEnv(readFileSync(envPath, "utf8"));
  } catch (error) {
    console.error(`Unable to start the Wix MCP: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  const { command, args: commandArgs, options } = mcpCommand(process.platform);
  const child = spawn(command, [...commandArgs,
    "-y",
    "@wix/mcp-remote@latest",
    "https://mcp.wix.com/mcp",
    "--header",
    `Authorization:${credentials.WIX_API_KEY}`,
    "--header",
    `wix-account-id:${credentials.WIX_ACCOUNT_ID}`
  ], options);

  child.on("exit", (code) => {
    process.exitCode = code ?? 1;
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) start();
