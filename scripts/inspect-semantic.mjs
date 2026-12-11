// Uses the TypeScript language service shipped with the installed VS Code.
// Does not emulate the VS Code renderer or user customizations.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile, writeFile, mkdir } from "node:fs/promises";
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
console.log(labels);`;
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
// Modifier-specific selectors share the corresponding JavaScript role style.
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
    label: ["function", p.function, true],
    save: ["method", p.function, true],
    plain: ["variable", p.variable, true],
    map: ["method", p.function, true],
    filter: ["method", p.function, true],
  };
  const theme = JSON.parse(await readFile(new URL(variant.path, root), "utf8"));
  for (const [text, [type, color, italic]] of Object.entries(expectations)) {
    const matches = tokens.filter((t) => t.text === text);
    assert(
      matches.length >= (["map", "filter"].includes(text) ? 1 : 2),
      `${text}: required occurrences missing`,
    );
    for (const token of matches) {
      assert.equal(token.type, type, JSON.stringify(token));
      const selector = `${type}:javascript`;
      const style = theme.semanticTokenColors[selector];
      assert.equal(style.foreground, color, selector);
      assert.equal(style.italic, italic, selector);
      for (const modifier of token.modifiers) {
        const specific =
          theme.semanticTokenColors[`${type}.${modifier}:javascript`];
        if (specific)
          assert.deepEqual(
            specific,
            style,
            `Modifier changes role style: ${type}.${modifier}`,
          );
      }
      if (
        token.modifiers.includes("readonly") &&
        ["variable", "property"].includes(type)
      ) {
        assert.deepEqual(
          theme.semanticTokenColors[`${type}.readonly:javascript`],
          style,
        );
      }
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
  "\nChecked declaration/reference classification and style for arrow binding label, class MemberStore, method save and const plain. User overrides, extension decorations and actual rendered font remain outside this test.\n";
await mkdir(new URL("artifacts/reports/", root), { recursive: true });
await writeFile(new URL("artifacts/reports/SEMANTIC-AUDIT.md", root), report);
service.dispose();
console.log(
  `Semantic audit: ${tokens.length} real tokens; declaration/reference checks passed for both variants.`,
);
