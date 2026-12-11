// Read-only analysis of published JavaScript; never imports or executes corpus code.
import assert from "node:assert/strict";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import textmate from "vscode-textmate";
import oniguruma from "vscode-oniguruma";
const require = createRequire(import.meta.url);
assert(
  process.argv[2] && process.argv[3],
  "Pass JavaScript grammar and typescript.js paths",
);
const ts = require(resolve(process.argv[3]));
const root = fileURLToPath(new URL("../", import.meta.url));
const sha = (text) => createHash("sha256").update(text).digest("hex");
const sources = [
  {
    id: "lodash-4.17.21",
    dir: "",
    url: "https://www.npmjs.com/package/lodash/v/4.17.21",
  },
  {
    id: "ramda-0.30.1",
    dir: "src",
    url: "https://www.npmjs.com/package/ramda/v/0.30.1",
  },
  {
    id: "underscore-1.13.7",
    dir: "modules",
    url: "https://www.npmjs.com/package/underscore/v/1.13.7",
  },
  {
    id: "async-3.2.6",
    dir: "",
    url: "https://www.npmjs.com/package/async/v/3.2.6",
  },
  {
    id: "dayjs-1.11.13",
    dir: "esm",
    url: "https://www.npmjs.com/package/dayjs/v/1.11.13",
  },
];
async function walk(dir, recurse) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (
      entry.isDirectory() &&
      recurse &&
      !["locale", "dist", "node_modules"].includes(entry.name)
    )
      files.push(...(await walk(join(dir, entry.name), true)));
    else if (
      entry.isFile() &&
      /\.(?:m?js|cjs)$/.test(entry.name) &&
      !/\.min\.|bundle/.test(entry.name)
    )
      files.push(join(dir, entry.name));
  }
  return files.sort();
}
const seen = new Set(),
  buckets = [],
  counts = {};
for (const source of sources) {
  const packageRoot = join(root, "artifacts/corpus", source.id, "package");
  const candidates = await walk(
    join(packageRoot, source.dir),
    source.dir !== "",
  );
  const bucket = [];
  for (const file of candidates) {
    const text = await readFile(file, "utf8");
    const lines = text.split(/\r?\n/),
      hash = sha(text);
    if (
      text.length < 64 ||
      text.length > 60000 ||
      lines.length < 4 ||
      lines.some((line) => line.length > 800) ||
      seen.has(hash)
    )
      continue;
    seen.add(hash);
    bucket.push({
      file,
      text,
      hash,
      package: source.id,
      path: relative(packageRoot, file).replaceAll("\\", "/"),
      lines: lines.length,
    });
  }
  buckets.push(bucket);
  counts[source.id] = { eligible: bucket.length, selected: 0 };
}
const selected = [];
// Deterministic round-robin prevents taking all 1,000 entries from one package.
while (selected.length < 1000) {
  let added = false;
  for (const bucket of buckets)
    if (bucket.length && selected.length < 1000) {
      const entry = bucket.shift();
      selected.push(entry);
      counts[entry.package].selected++;
      added = true;
    }
  if (!added)
    throw new Error(
      `Only ${selected.length} eligible unique files; do not inflate the dataset`,
    );
}
const variants = JSON.parse(
  await readFile(join(root, "src/variants.json"), "utf8"),
);
const themes = await Promise.all(
  variants.map(async (v) => ({
    ...v,
    theme: JSON.parse(await readFile(join(root, v.path), "utf8")),
  })),
);
const wasm = await readFile(
  require.resolve("vscode-oniguruma/release/onig.wasm"),
);
await oniguruma.loadWASM(
  wasm.buffer.slice(wasm.byteOffset, wasm.byteOffset + wasm.byteLength),
);
const grammarText = await readFile(process.argv[2], "utf8");
const registries = themes.map(
  (v) =>
    new textmate.Registry({
      onigLib: Promise.resolve({
        createOnigScanner: (p) => new oniguruma.OnigScanner(p),
        createOnigString: (t) => new oniguruma.OnigString(t),
      }),
      theme: {
        settings: [
          {
            settings: {
              foreground: v.theme.colors["editor.foreground"],
              background: v.theme.colors["editor.background"],
            },
          },
          ...v.theme.tokenColors,
        ],
      },
      loadGrammar: async (scope) =>
        scope === "source.js"
          ? textmate.parseRawGrammar(grammarText, process.argv[2])
          : null,
    }),
);
const grammars = await Promise.all(
  registries.map((r) => r.loadGrammar("source.js")),
);
const localFile = join(root, "samples/javascript/core.js");
const localText = await readFile(localFile, "utf8");
const snapshots = new Map([
  ...selected.map((e) => [e.file, e.text]),
  [localFile, localText],
]);
const options = {
  allowJs: true,
  checkJs: false,
  noResolve: true,
  target: ts.ScriptTarget.ESNext,
  maxNodeModuleJsDepth: 0,
};
const host = {
  getScriptFileNames: () => [...snapshots.keys()],
  getScriptVersion: () => "1",
  getScriptSnapshot: (file) => {
    const text = snapshots.get(file) ?? ts.sys.readFile(file);
    return text === undefined ? undefined : ts.ScriptSnapshot.fromString(text);
  },
  getCompilationSettings: () => options,
  getCurrentDirectory: () => root,
  getDefaultLibFileName: (o) => ts.getDefaultLibFilePath(o),
  fileExists: ts.sys.fileExists,
  readFile: ts.sys.readFile,
  readDirectory: ts.sys.readDirectory,
};
const service = ts.createLanguageService(host);
const types = [
  "class",
  "enum",
  "interface",
  "namespace",
  "typeParameter",
  "type",
  "parameter",
  "variable",
  "enumMember",
  "property",
  "function",
  "method",
];
const modifierNames = [
  "declaration",
  "static",
  "async",
  "readonly",
  "defaultLibrary",
  "local",
];
const stats = {
  files: selected.length,
  lines: 0,
  bytes: 0,
  textmateTokens: themes.map(() => 0),
  semanticTokens: 0,
  transitions: themes.map(() => ({})),
  semanticTypes: {},
  mapTypes: {},
  syntaxDiagnostics: 0,
  stoppedEarlyLines: 0,
};
const mapExamples = [];
const transitionExamples = {};
function semanticStyle(theme, type, modifiers) {
  const result =
    typeof theme.semanticTokenColors[type] === "string"
      ? { foreground: theme.semanticTokenColors[type] }
      : { ...theme.semanticTokenColors[type] };
  for (const key of [
    `${type}:javascript`,
    ...modifiers.map((m) => `${type}.${m}:javascript`),
  ]) {
    const rule = theme.semanticTokenColors[key];
    if (typeof rule === "string") result.foreground = rule;
    else if (rule) Object.assign(result, rule);
  }
  return result;
}
for (let index = 0; index < selected.length; index++) {
  const entry = selected[index];
  stats.lines += entry.lines;
  stats.bytes += Buffer.byteLength(entry.text);
  const tokenRows = [];
  const lines = entry.text.split(/\r?\n/);
  for (let variantIndex = 0; variantIndex < themes.length; variantIndex++) {
    const rows = [];
    let state = textmate.INITIAL;
    for (const line of lines) {
      const result = grammars[variantIndex].tokenizeLine2(line, state);
      state = result.ruleStack;
      if (result.stoppedEarly) stats.stoppedEarlyLines++;
      stats.textmateTokens[variantIndex] += result.tokens.length / 2;
      rows.push(result.tokens);
    }
    tokenRows.push(rows);
  }
  const sf = service.getProgram().getSourceFile(entry.file);
  stats.syntaxDiagnostics += service.getSyntacticDiagnostics(entry.file).length;
  const spans = service.getEncodedSemanticClassifications(
    entry.file,
    { start: 0, length: entry.text.length },
    ts.SemanticClassificationFormat.TwentyTwenty,
  ).spans;
  for (let i = 0; i < spans.length; i += 3) {
    const [start, length, encoded] = spans.slice(i, i + 3),
      type = types[(encoded >> 8) - 1];
    const modifiers = modifierNames.filter(
      (_, bit) => (encoded & (1 << bit)) !== 0,
    );
    const name = entry.text.slice(start, start + length);
    stats.semanticTokens++;
    stats.semanticTypes[type] = (stats.semanticTypes[type] ?? 0) + 1;
    if (["map", "filter", "reduce", "forEach", "then"].includes(name)) {
      const key = `${name}:${type}`;
      stats.mapTypes[key] = (stats.mapTypes[key] ?? 0) + 1;
      if (mapExamples.length < 40)
        mapExamples.push({
          package: entry.package,
          path: entry.path,
          name,
          type,
          modifiers,
        });
    }
    const { line, character } = sf.getLineAndCharacterOfPosition(start);
    for (let vi = 0; vi < themes.length; vi++) {
      const row = tokenRows[vi][line];
      let meta;
      for (let j = 0; j < row.length; j += 2)
        if (row[j] <= character) meta = row[j + 1];
      const before = registries[vi].getColorMap()[(meta >>> 15) & 511];
      const after = semanticStyle(themes[vi].theme, type, modifiers).foreground;
      if (after && before.toUpperCase() !== after.toUpperCase()) {
        const key = `${type}: ${before} → ${after}`;
        stats.transitions[vi][key] = (stats.transitions[vi][key] ?? 0) + 1;
        if (vi === 0) {
          const bucket = (transitionExamples[key] ??= []);
          if (bucket.length < 4 && !bucket.some((e) => e.name === name))
            bucket.push({
              package: entry.package,
              path: entry.path,
              name,
              line: line + 1,
              modifiers,
            });
        }
      }
    }
  }
  if ((index + 1) % 100 === 0)
    console.log(`Corpus: ${index + 1}/1000 files processed`);
}
assert.equal(stats.files, 1000);
assert.equal(stats.stoppedEarlyLines, 0, "Tokenizer stopped early");
const localSpans = service.getEncodedSemanticClassifications(
  localFile,
  { start: 0, length: localText.length },
  ts.SemanticClassificationFormat.TwentyTwenty,
).spans;
const localTokens = [];
for (let i = 0; i < localSpans.length; i += 3) {
  const [start, length, encoded] = localSpans.slice(i, i + 3);
  const name = localText.slice(start, start + length);
  if (
    [
      "map",
      "filter",
      "label",
      "MemberStore",
      "members",
      "member",
      "name",
      "trim",
    ].includes(name)
  )
    localTokens.push({
      name,
      type: types[(encoded >> 8) - 1],
      modifiers: modifierNames.filter((_, bit) => (encoded & (1 << bit)) !== 0),
      line: localText.slice(0, start).split("\n").length,
    });
}
const target = localText.indexOf(".map(label)");
assert(target >= 0);
const mapToken = localTokens.find(
  (t) =>
    t.name === "map" &&
    t.line === localText.slice(0, target).split("\n").length,
);
const labelTokens = localTokens.filter((t) => t.name === "label");
assert.equal(mapToken?.type, "method");
assert(
  labelTokens.length >= 2 && labelTokens.every((t) => t.type === "function"),
);
const identity = [];
for (const source of sources) {
  const tar = await readFile(
    join(root, "artifacts/corpus-downloads", source.id + ".tgz"),
  );
  identity.push({ ...source, sha256: sha(tar), ...counts[source.id] });
}
await writeFile(
  join(root, "docs/CORPUS-MANIFEST.json"),
  JSON.stringify(
    {
      method:
        "Deterministic package/path order, round-robin; SHA256 dedupe; no execution",
      sources: identity,
      files: selected.map(({ package: pkg, path, hash, lines }) => ({
        package: pkg,
        path,
        sha256: hash,
        lines,
      })),
    },
    null,
    2,
  ) + "\n",
);
await writeFile(
  join(root, "artifacts/corpus-results.json"),
  JSON.stringify(
    {
      typescript: ts.version,
      grammarSha256: sha(grammarText),
      stats,
      mapExamples,
      transitionExamples,
      localTokens,
    },
    null,
    2,
  ) + "\n",
);
let report = "# Audit 1,000 published JavaScript files\n\n";
report +=
  "This is a token/role stability study, NOT 1,000 user studies or proof of aesthetic quality. Published npm modules include transpiled output; not all are handwritten repository originals. No corpus code was imported or executed.\n\n";
report +=
  "| Source | Eligible unique files | Selected |\n| --- | ---: | ---: |\n";
for (const s of identity)
  report += `| [${s.id}](${s.url}) | ${s.eligible} | ${s.selected} |\n`;
report += `\nTotal: **${stats.files}** distinct file hashes, **${stats.lines}** lines, **${stats.bytes}** UTF-8 bytes. ${stats.semanticTokens} semantic tokens; TextMate token counts: ${themes.map((v, i) => v.label + ": " + stats.textmateTokens[i]).join(", ")}. Syntax diagnostics: ${stats.syntaxDiagnostics}; tokenizer early stops: ${stats.stoppedEarlyLines}.\n\n`;
report +=
  "## Limits\n\nPinned versions selected for reproducibility, not dependency recommendations. Only five utility/date/async libraries; excludes frameworks/JSX, minified/bundled files, locale data, files over 60k characters or with lines over 800 chars. noResolve=true means external package imports are not fully resolved. Semantic and lexical colors can legitimately differ as type information arrives. Mismatch counts are candidates for inspection, not automatically bugs. This is not eye tracking, colorblind testing, renderer pixel testing or a representative sample of all JavaScript.\n\n";
report +=
  "## Observed iterative/callback names\n\n| Name:type | Occurrences |\n| --- | ---: |\n";
for (const [key, count] of Object.entries(stats.mapTypes).sort())
  report += `| ${key} | ${count} |\n`;
report +=
  "\n## Actual local core.js\n\n| Name | Line | Semantic type | Modifiers |\n| --- | ---: | --- | --- |\n";
for (const t of localTokens)
  report += `| ${t.name} | ${t.line} | ${t.type} | ${t.modifiers.join(", ")} |\n`;
report +=
  "\n`.map(label)` in the actual local fixture: map=method; label=function at declaration and callback reference. Both intentionally use the callable color and upright style. Parentheses, dot and semicolon are punctuation, not part of the function name. This is not evidence of a class-color conflict. A callback passed as a value is still a function symbol, even without `label()` syntax.\n\n";
for (let vi = 0; vi < themes.length; vi++) {
  report += `## ${themes[vi].label}: most frequent lexical → semantic color changes\n\n| Transition | Count |\n| --- | ---: |\n`;
  for (const [key, count] of Object.entries(stats.transitions[vi])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15))
    report += `| ${key} | ${count} |\n`;
}
report +=
  "\nManifest contains exact paths and hashes; raw source/tarballs stay under ignored artifacts/ and are not packaged with Velmori. Package licenses remain in extracted packages. Reports contain metadata/counts, not copied source.\n";
await writeFile(join(root, "docs/CORPUS-1000.md"), report);
for (const registry of registries) registry.dispose();
service.dispose();
console.log(
  JSON.stringify({
    files: stats.files,
    lines: stats.lines,
    semanticTokens: stats.semanticTokens,
    counts,
    localMap: mapToken,
    localLabel: labelTokens,
  }),
);
