// Copyright (c) 2026 tuaninhit. All rights reserved.
import { access, readdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const candidates = process.argv[2] ? [resolve(process.argv[2])] : [];
if (
  !candidates.length &&
  process.platform === "win32" &&
  process.env.LOCALAPPDATA
) {
  const install = join(
    process.env.LOCALAPPDATA,
    "Programs",
    "Microsoft VS Code",
  );
  candidates.push(join(install, "resources", "app"));
  try {
    for (const entry of await readdir(install, { withFileTypes: true })) {
      if (entry.isDirectory())
        candidates.push(join(install, entry.name, "resources", "app"));
    }
  } catch {
    /* Report missing app below. */
  }
}
let grammarPath, servicePath;
for (const app of candidates) {
  const grammar = join(
    app,
    "extensions/javascript/syntaxes/JavaScript.tmLanguage.json",
  );
  const service = join(
    app,
    "extensions/node_modules/typescript/lib/typescript.js",
  );
  try {
    await access(grammar);
    await access(service);
    grammarPath = grammar;
    servicePath = service;
    break;
  } catch {
    /* Try the next app location. */
  }
}
if (!grammarPath)
  throw new Error(
    'Pass the VS Code resources/app path: npm run qa:local -- "<path>"',
  );
for (const [script, args] of [
  ["build.mjs", []],
  ["check.mjs", []],
  ["inspect-js.mjs", [grammarPath]],
  ["inspect-semantic.mjs", [servicePath]],
  ["audit-colors.mjs", []],
]) {
  const result = spawnSync(
    process.execPath,
    [join(root, "scripts", script), ...args],
    { cwd: root, stdio: "inherit" },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
