// Copyright (c) 2026 tuaninhit. All rights reserved.
import assert from "node:assert/strict";
import { readFile, access, readdir, stat } from "node:fs/promises";
import { contrast } from "./color-math.mjs";
import { workbenchColors } from "../src/workbench.mjs";
const root = new URL("../", import.meta.url);
const read = async (path) =>
  JSON.parse(await readFile(new URL(path, root), "utf8"));
const manifest = await read("package.json");
const p = await read("src/palette.json");
const variants = await read("src/variants.json");
assert.deepEqual(
  (await readdir(new URL("themes/", root))).sort(),
  variants.map((v) => v.path.split("/").at(-1)).sort(),
  "Unexpected or stale theme file",
);
assert.equal(
  new Set(variants.map((v) => v.id)).size,
  variants.length,
  "Duplicate variant ID",
);
assert.equal(
  new Set(variants.map((v) => v.path)).size,
  variants.length,
  "Duplicate output path",
);
assert.deepEqual(
  manifest.contributes.themes.map(({ label, path }) => ({ label, path })),
  variants.map(({ label, path }) => ({ label, path })),
  "Manifest and variants must agree",
);
for (const variant of variants) {
  for (const [role, color] of Object.entries(variant.overrides)) {
    assert(role in p, `Unknown palette role: ${role}`);
    assert(
      /^#[\da-f]{6}$/i.test(color),
      `Invalid override: ${variant.id}/${role}`,
    );
  }
}
const hex = /^#[\da-f]{6}([\da-f]{2})?$/i;
assert(manifest.categories.includes("Themes"));
assert(
  !manifest.main && !manifest.browser && !manifest.activationEvents,
  "Keep the extension declarative",
);
assert.equal(manifest.author, "tuaninhit");
await access(new URL("LICENSE", root));
await access(new URL("THIRD-PARTY-NOTICES.txt", root));
if (manifest.icon) {
  const icon = await stat(new URL(manifest.icon, root));
  assert(
    icon.isFile() && icon.size <= 1024 * 1024,
    "Marketplace icon must not exceed 1024 KB",
  );
}
for (const [role, color] of Object.entries(p))
  assert(/^#[\da-f]{6}$/i.test(color), role);
for (const entry of manifest.contributes.themes) {
  const theme = await read(entry.path);
  const selectors = theme.tokenColors.flatMap((rule) =>
    Array.isArray(rule.scope) ? rule.scope : [rule.scope],
  );
  assert.equal(
    new Set(selectors).size,
    selectors.length,
    `Duplicate TextMate selector in ${entry.label}`,
  );
  const variant = variants.find((v) => v.path === entry.path);
  const regions = workbenchColors(variant, { ...p, ...variant.overrides });
  assert.equal(theme.name, entry.label);
  assert.equal(theme.semanticHighlighting, true);
  assert(
    !("editor.selectionForeground" in theme.colors),
    "Normal themes cannot rely on HC-only selection foreground",
  );
  assert.equal(theme.type, variant.type);
  assert.equal(entry.uiTheme, variant.type === "light" ? "vs" : "vs-dark");
  for (const [key, color] of Object.entries(theme.colors))
    assert(hex.test(color), key);
  for (const rule of theme.tokenColors) {
    assert(rule.scope.length > 0);
    assert(hex.test(rule.settings.foreground), rule.name);
  }
  for (const [key, value] of Object.entries(theme.semanticTokenColors)) {
    if (typeof value === "string") assert(hex.test(value), key);
    else if (value.foreground) assert(hex.test(value.foreground), key);
  }
  const foregrounds = new Set([
    theme.colors["editor.foreground"],
    ...theme.tokenColors.map((r) => r.settings.foreground),
    ...Object.values(theme.semanticTokenColors)
      .map((v) => (typeof v === "string" ? v : v.foreground))
      .filter(Boolean),
  ]);
  for (const background of [
    "editor.background",
    "editor.lineHighlightBackground",
    "editor.selectionBackground",
  ]) {
    for (const fg of foregrounds) {
      const ratio = contrast(fg, theme.colors[background]);
      assert(ratio >= 4.5, `${fg} on ${background}: ${ratio.toFixed(2)} < 4.5`);
    }
  }
  if (variant.id === "light") {
    const quiet = await read("src/vendor/quiet-light-colors.json");
    for (const [key, value] of Object.entries(quiet)) {
      if (key in regions) assert.equal(theme.colors[key], regions[key]);
      else if (key === "editor.selectionBackground")
        assert.equal(theme.colors[key], variant.overrides.selection);
      else if (key === "list.activeSelectionForeground")
        assert.equal(theme.colors[key], variant.overrides.foreground);
      else if (key === "errorForeground")
        assert.equal(theme.colors[key], variant.overrides.error);
      else
        assert.equal(
          theme.colors[key],
          value,
          `Quiet Light UI mismatch: ${key}`,
        );
    }
  }
  console.log(
    `${entry.label}: ${foregrounds.size} text colors pass 4.5:1 on editor, line and selection backgrounds.`,
  );
}
console.log(
  "Checks passed. These are static checks, not a complete accessibility or visual audit.",
);
