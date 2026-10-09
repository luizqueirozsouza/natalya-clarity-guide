import assert from "node:assert/strict";
import test from "node:test";

import { mcpCommand, parseDotEnv } from "./wix-mcp.mjs";

test("parses the Wix credentials from a dotenv file", () => {
  const values = parseDotEnv(`
# Credentials for the Wix MCP
WIX_API_KEY="api-key"
WIX_ACCOUNT_ID=account-id
`);

  assert.deepEqual(values, {
    WIX_API_KEY: "api-key",
    WIX_ACCOUNT_ID: "account-id"
  });
});

test("rejects a dotenv file without both Wix credentials", () => {
  assert.throws(
    () => parseDotEnv("WIX_API_KEY=api-key\n"),
    /WIX_ACCOUNT_ID/
  );
});

test("runs the Windows npx command through the shell", () => {
  assert.deepEqual(mcpCommand("win32", "node.exe", "npx-cli.js"), {
    args: ["npx-cli.js"],
    command: "node.exe",
    options: { stdio: "inherit" }
  });
});
