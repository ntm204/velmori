// Uses the TypeScript language service shipped with the installed VS Code.
// Does not emulate the VS Code renderer or user customizations.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { semanticStyle } from "./semantic-style.mjs";
const require = createRequire(import.meta.url);
assert(process.argv[2], "Pass absolute path to typescript.js");
const ts = require(process.argv[2]);
const root = new URL("../", import.meta.url);
const file = "/velmori-probe.js";
const source = `class MemberStore { save(value) { return value; } }
const label = ({ name }) => name.trim();
const store = new MemberStore();
const member = { name: 'Ada' };
store.save(label(member));
const plain = 42;
console.log(plain, member.name);
const doubled = [1, 2].map(value => value * 2).filter(value => value > 1);
console.log(doubled);
const labels = [{ name: 'Ada' }].map(label);
console.log(labels);
let tally = 0;
tally += 1;
async function fetchMember(id) { return { id }; }
class Api { async load(id) { return fetchMember(id); } }
const asyncLabel = async (id) => fetchMember(id);
fetchMember(tally);
new Api().load(tally);
asyncLabel(tally);`;
const host = {
  getScriptFileNames: () => [file],
  getScriptVersion: () => "1",
  getScriptSnapshot: (path) =>
    path === file
      ? ts.ScriptSnapshot.fromString(source)
      : ts.sys.fileExists(path)
        ? ts.ScriptSnapshot.fromString(ts.sys.readFile(path))
        : undefined,
  getCompilationSettings: () => ({
    allowJs: true,
    checkJs: true,
    target: ts.ScriptTarget.ESNext,
  }),
  getCurrentDirectory: () => "/",
  getDefaultLibFileName: (opts) => ts.getDefaultLibFilePath(opts),
  fileExists: ts.sys.fileExists,
  readFile: ts.sys.readFile,
  readDirectory: ts.sys.readDirectory,
};
const service = ts.createLanguageService(host);
const result = service.getEncodedSemanticClassifications(
  file,
  { start: 0, length: source.length },
  ts.SemanticClassificationFormat.TwentyTwenty,
);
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
const modifiers = [
  "declaration",
  "static",
  "async",
  "readonly",
  "defaultLibrary",
  "local",
];
const tokens = [];
for (let i = 0; i < result.spans.length; i += 3) {
  const [start, length, encoded] = result.spans.slice(i, i + 3);
  tokens.push({
    text: source.slice(start, start + length),
    type: types[(encoded >> 8) - 1],
    modifiers: modifiers.filter((_, bit) => (encoded & (1 << bit)) !== 0),
  });
}
// Check actual language-service roles, including readonly and async modifiers.
const variants = JSON.parse(
  await readFile(new URL("src/variants.json", root), "utf8"),
);
const base = JSON.parse(
  await readFile(new URL("src/palette.json", root), "utf8"),
);
for (const variant of variants) {
  const p = { ...base, ...variant.overrides };
  const expectations = {
    MemberStore: ["class", p.type, false],
    label: ["function", p.function, false],
    save: ["method", p.function, false],
    plain: ["variable", p.variable, false],
    map: ["method", p.function, false],
    filter: ["method", p.function, false],
    tally: ["variable", p.mutableVar, false],
    value: ["parameter", p.parameter, true],
    fetchMember: ["function", p.asyncFn, false, true],
    load: ["method", p.asyncFn, false, true],
    // This service classifies async arrow bindings without the async modifier.
    asyncLabel: ["function", p.function, false],
  };
  const theme = JSON.parse(await readFile(new URL(variant.path, root), "utf8"));
  for (const [text, [type, color, italic, underline = false]] of Object.entries(
    expectations,
  )) {
    const matches = tokens.filter((t) => t.text === text);
    assert(
      matches.length >= (["map", "filter"].includes(text) ? 1 : 2),
      `${text}: required occurrences missing`,
    );
    for (const token of matches) {
      assert.equal(token.type, type, JSON.stringify(token));
      const selector = `${text}: ${type}.${token.modifiers.join(".")}:javascript`;
      const style = semanticStyle(
        theme.semanticTokenColors,
        type,
        token.modifiers,
      );
      assert.equal(style.foreground, color, selector);
      assert.equal(style.italic, italic, selector);
      assert.equal(style.underline ?? false, underline, selector);
      if (underline) assert(token.modifiers.includes("async"), selector);
      if (text === "plain")
        assert(token.modifiers.includes("readonly"), selector);
      if (text === "tally")
        assert(!token.modifiers.includes("readonly"), selector);
    }
  }
  assert.notEqual(
    p.function,
    p.type,
    "Method and class must have distinct colors",
  );
}
let report = `# Semantic classification audit\n\nTypeScript language service ${ts.version}, bundled with the local VS Code. All configured variants checked, including Array.map/filter defaultLibrary methods. Uses real classification, then checks this theme's explicit JS role selectors; not an end-to-end renderer test.\n\n| Token | Type | Modifiers |\n| --- | --- | --- |\n`;
for (const token of tokens)
  report += `| ${token.text} | ${token.type} | ${token.modifiers.join(", ")} |\n`;
report +=
  "\nChecked declaration/reference styles for const/let bindings, parameters, callbacks, async declarations and async methods. This service does not emit the async modifier on the async arrow binding in this fixture; it retains the normal function style. User overrides, extension decorations and actual rendered font remain outside this test.\n";
await mkdir(new URL("artifacts/reports/", root), { recursive: true });
await writeFile(new URL("artifacts/reports/SEMANTIC-AUDIT.md", root), report);
service.dispose();
console.log(
  `Semantic audit: ${tokens.length} real tokens; declaration/reference checks passed for both variants.`,
);
