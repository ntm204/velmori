// Copyright (c) 2026 tuaninhit. All rights reserved.
import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { contrast, composite, distance } from "./color-math.mjs";
const root = new URL("../", import.meta.url);
await mkdir(new URL("artifacts/reports/", root), { recursive: true });
const read = async (path) =>
  JSON.parse(await readFile(new URL(path, root), "utf8"));
const base = await read("src/palette.json");
const variants = await read("src/variants.json");
for (const variant of variants) {
  const p = { ...base, ...variant.overrides };
  const suffix = variant.id === "dark" ? "" : `-${variant.id}`;
  const t = await read(variant.path);
  const c = t.colors;
  const syntaxRoles = [
    "foreground",
    "variable",
    "mutableVar",
    "parameter",
    "muted",
    "comment",
    "punctuation",
    "keyword",
    "control",
    "string",
    "number",
    "function",
    "asyncFn",
    "property",
    "type",
    "error",
  ];
  // Some neutral roles intentionally share a color.
  const uniqueRoles = syntaxRoles.filter(
    (role) =>
      (role !== "variable" || p.variable !== p.foreground) &&
      (role !== "comment" || p.comment !== p.muted),
  );
  assert.equal(
    new Set(uniqueRoles.map((role) => p[role])).size,
    uniqueRoles.length,
    "Unintended duplicate syntax colors",
  );
  const backgrounds = {
    editor: c["editor.background"],
    line: c["editor.lineHighlightBackground"],
    selection: c["editor.selectionBackground"],
    search: c["editor.findMatchBackground"],
  };
  for (const [name, key] of Object.entries({
    inactiveSelection: "editor.inactiveSelectionBackground",
    reference: "editor.wordHighlightBackground",
    writeReference: "editor.wordHighlightStrongBackground",
    searchOther: "editor.findMatchHighlightBackground",
    bracket: "editorBracketMatch.background",
    debugFrame: "editor.stackFrameHighlightBackground",
    focusedFrame: "editor.focusedStackFrameHighlightBackground",
    mergeCurrent: "merge.currentHeaderBackground",
    mergeIncoming: "merge.incomingHeaderBackground",
  })) {
    for (const base of ["editor", "line"])
      backgrounds[`${name}/${base}`] = composite(c[key], backgrounds[base]);
  }
  for (const [name, key] of Object.entries({
    selectedOccurrences: "editor.selectionHighlightBackground",
    textOccurrences: "editor.wordHighlightTextBackground",
    searchRange: "editor.findRangeHighlightBackground",
  })) {
    if (!c[key]) continue;
    for (const base of ["editor", "line", "selection"])
      backgrounds[`${name}/${base}`] = composite(c[key], backgrounds[base]);
  }
  if (c["terminal.selectionBackground"])
    assert(
      contrast(c["terminal.foreground"], c["terminal.selectionBackground"]) >=
        4.5,
      "Terminal selected text",
    );
  for (const kind of ["inserted", "removed"]) {
    backgrounds[`${kind}/line`] = composite(
      c[`diffEditor.${kind}LineBackground`],
      backgrounds.editor,
    );
    backgrounds[`${kind}/text`] = composite(
      c[`diffEditor.${kind}TextBackground`],
      backgrounds[`${kind}/line`],
    );
  }
  // Combined overlay scenarios are conservative approximations, not renderer snapshots.
  backgrounds["selection+reference"] = composite(
    c["editor.wordHighlightBackground"],
    backgrounds.selection,
  );
  backgrounds["selection+writeReference"] = composite(
    c["editor.wordHighlightStrongBackground"],
    backgrounds.selection,
  );
  backgrounds["selection+search"] = composite(
    c["editor.findMatchHighlightBackground"],
    backgrounds.selection,
  );
  const actualForegrounds = [
    ...new Set([
      c["editor.foreground"],
      ...t.tokenColors.map((rule) => rule.settings.foreground),
      ...Object.values(t.semanticTokenColors)
        .map((v) => (typeof v === "string" ? v : v.foreground))
        .filter(Boolean),
    ]),
  ];
  let worst = { ratio: Infinity };
  const effectiveForeground = (name, fg) =>
    name === "search" && c["editor.findMatchForeground"]
      ? c["editor.findMatchForeground"]
      : name.startsWith("searchOther/") &&
          c["editor.findMatchHighlightForeground"]
        ? c["editor.findMatchHighlightForeground"]
        : fg;
  for (const [name, bg] of Object.entries(backgrounds)) {
    for (const fg of actualForegrounds) {
      const renderedFg = effectiveForeground(name, fg);
      const ratio = contrast(renderedFg, bg);
      if (ratio < worst.ratio) worst = { ratio, fg: renderedFg, bg, name };
      assert(
        ratio >= 4.5,
        `${fg} on ${name} (${bg}): ${ratio.toFixed(2)} < 4.5`,
      );
    }
  }
  const uiPairs = [
    ["sidebar", c["sideBar.foreground"], c["sideBar.background"]],
    ["status", c["statusBar.foreground"], c["statusBar.background"]],
    ["inactive tab", c["tab.inactiveForeground"], c["tab.inactiveBackground"]],
    ["placeholder", c["input.placeholderForeground"], c["input.background"]],
    ["button", c["button.foreground"], c["button.background"]],
    [
      "suggest selection",
      c["editorSuggestWidget.selectedForeground"],
      c["editorSuggestWidget.selectedBackground"],
    ],
    [
      "hover",
      c["editorHoverWidget.foreground"],
      c["editorHoverWidget.background"],
    ],
    ["terminal text", c["terminal.foreground"], c["terminal.background"]],
    [
      "active list selection",
      c["list.activeSelectionForeground"],
      c["list.activeSelectionBackground"],
    ],
    [
      "inactive list selection",
      c["list.inactiveSelectionForeground"],
      c["list.inactiveSelectionBackground"],
    ],
    ["active tab", c["tab.activeForeground"], c["tab.activeBackground"]],
    [
      "debug status",
      c["statusBar.debuggingForeground"],
      c["statusBar.debuggingBackground"],
    ],
    ["quick input", c["quickInput.foreground"], c["quickInput.background"]],
    [
      "notification",
      c["notifications.foreground"],
      c["notifications.background"],
    ],
    ["activity bar", c["activityBar.foreground"], c["activityBar.background"]],
  ];
  for (const [name, fg, bg] of uiPairs)
    assert(contrast(fg, bg) >= 4.5, `UI: ${name}`);
  assert(
    contrast(c.errorForeground, backgrounds.editor) >= 4.5,
    "Generic error text",
  );
  for (const key of [
    "ansiCyan",
    "ansiMagenta",
    "ansiBrightCyan",
    "ansiBrightMagenta",
  ])
    assert(
      contrast(c[`terminal.${key}`], c["terminal.background"]) >= 4.5,
      `Terminal: ${key}`,
    );
  for (const [name, fg] of [
    ["focus", c.focusBorder],
    ["error", p.error],
    ["warning", p.warning],
  ]) {
    assert(contrast(fg, backgrounds.editor) >= 3, `${name} indicator`);
  }
  const pairs = [];
  for (let i = 0; i < syntaxRoles.length; i++) {
    for (let j = i + 1; j < syntaxRoles.length; j++) {
      const a = syntaxRoles[i],
        b = syntaxRoles[j];
      pairs.push({ a, b, d: distance(p[a], p[b]) });
    }
  }
  pairs.sort((a, b) => a.d - b.d);
  let report = `# Color audit — ${variant.label}\n\n`;
  report +=
    "Run `npm run audit:colors` after build. Values are model calculations, not screenshots or user measurements.\n\n";
  report += `Checked ${actualForegrounds.length} text colors × ${Object.keys(backgrounds).length} backgrounds and ${uiPairs.length} UI text pairs. Minimum: **${worst.ratio.toFixed(2)}:1**, ${worst.fg} on ${worst.name} (${worst.bg}).\n\n`;
  report +=
    "| Role | Hex | Editor | Selection | Search | Worst tested background |\n| --- | --- | ---: | ---: | ---: | ---: |\n";
  for (const role of syntaxRoles)
    report += `| ${role} | ${p[role]} | ${contrast(p[role], backgrounds.editor).toFixed(2)} | ${contrast(effectiveForeground("selection", p[role]), backgrounds.selection).toFixed(2)} | ${contrast(effectiveForeground("search", p[role]), backgrounds.search).toFixed(2)} | ${Math.min(...Object.entries(backgrounds).map(([name, bg]) => contrast(effectiveForeground(name, p[role]), bg))).toFixed(2)} |\n`;
  if (c["editor.findMatchForeground"])
    report +=
      "\nSearch uses its explicit foreground color, rather than each syntax foreground. Table and checks account for this override.\n";
  if (c["editor.selectionForeground"])
    report +=
      "\nSelected text uses the explicit selection foreground; syntax hues temporarily become a unified dark selection text. Table and checks account for it.\n";
  report +=
    "\n## Closest pairs in Oklab\n\nEuclidean Oklab distance (0–1 coordinates), **not CIEDE2000**, not a validated code-reading or color-vision-deficiency threshold. Small values identify candidates for review; they do not prove confusion. Neutral text roles intentionally stay related; control flow also uses bold and bindings use italic.\n\n| Pair | Distance |\n| --- | ---: |\n";
  for (const { a, b, d } of pairs.slice(0, 12))
    report += `| ${a} / ${b} | ${d.toFixed(4)} |\n`;
  report +=
    "\n## Computed backgrounds\n\n| State | Composite hex |\n| --- | --- |\n";
  for (const [name, bg] of Object.entries(backgrounds))
    report += `| ${name} | ${bg} |\n`;
  report +=
    "\n## Limits\n\nNo claim of colorblind safety or complete WCAG compliance. Alpha stacking is an sRGB approximation; verify actual VS Code rendering, extension overrides, OS contrast modes, ANSI foreground/background combinations and overlapping highlights. Grayscale swatches remove hue only; they are NOT a simulation of protanopia/deuteranopia/tritanopia.\n";
  await writeFile(
    new URL(`artifacts/reports/COLOR-AUDIT${suffix}.md`, root),
    report,
  );
  console.log(
    `${variant.label}: ${actualForegrounds.length} colors, ${Object.keys(backgrounds).length} backgrounds; minimum ${worst.ratio.toFixed(2)}:1 (${worst.name}).`,
  );
}
