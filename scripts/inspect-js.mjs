// Local QA using an actual VS Code JavaScript TextMate grammar (not a mock).
// Usage: node scripts/inspect-js.mjs <absolute path to JavaScript.tmLanguage.json>
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import textmate from "vscode-textmate";
import oniguruma from "vscode-oniguruma";
const require = createRequire(import.meta.url);
const grammarPath = process.argv[2];
assert(grammarPath, "Pass the installed VS Code JavaScript grammar path");
const wasm = await readFile(
  require.resolve("vscode-oniguruma/release/onig.wasm"),
);
await oniguruma.loadWASM(
  wasm.buffer.slice(wasm.byteOffset, wasm.byteOffset + wasm.byteLength),
);
const root = new URL("../", import.meta.url);
const base = JSON.parse(
  await readFile(new URL("src/palette.json", root), "utf8"),
);
const variants = JSON.parse(
  await readFile(new URL("src/variants.json", root), "utf8"),
);
for (const variant of variants) {
  const theme = JSON.parse(await readFile(new URL(variant.path, root), "utf8"));
  const p = { ...base, ...variant.overrides };
  const registry = new textmate.Registry({
    onigLib: Promise.resolve({
      createOnigScanner: (patterns) => new oniguruma.OnigScanner(patterns),
      createOnigString: (text) => new oniguruma.OnigString(text),
    }),
    theme: {
      settings: [
        { settings: { foreground: p.foreground, background: p.background } },
        ...theme.tokenColors,
      ],
    },
    loadGrammar: async (scope) =>
      scope === "source.js"
        ? textmate.parseRawGrammar(
            await readFile(grammarPath, "utf8"),
            grammarPath,
          )
        : null,
  });
  const grammar = await registry.loadGrammar("source.js");
  const probes = [
    ["const amount = 42;", "amount", p.variable, 0],
    ["const amount = 42;", "42", p.number, 0],
    ["let count = 0;", "count", p.variable, 0],
    ["const result = member.name;", "name", p.property, 0],
    ["function greet(person) { return person; }", "greet", p.function, 0],
    ["function greet(person) { return person; }", "person", p.parameter, 1],
    ["if (ready) return value;", "return", p.control, 2],
    ["const result = await work();", "await", p.control, 2],
    ["async function work() {}", "async", p.control, 2],
    ['import { readFile } from "node:fs";', "import", p.keyword, 1],
    ["const message = `Hello ${person.name}`;", "Hello", p.string, 0],
    ["const message = `Hello ${person.name}`;", "person", p.variable, 0],
    ["const message = `Hello ${person.name}`;", "${", p.control, 0],
    ["const label = item => item.name;", "label", p.function, 0],
    ["class MemberStore {}", "MemberStore", p.type, 0],
    ['const view = <div className="card" />;', "div", p.property, 0],
    ['const view = <div className="card" />;', "className", p.accent, 1],
    ["const view = <MemberCard />;", "MemberCard", p.type, 0],
    ["const values = [1, 2].map(value => value);", "map", p.function, 0],
    ["const values = [1, 2].filter(value => value);", "filter", p.function, 0],
    ["// Read this comment", "Read", p.comment, 1],
    ["const value = left + right;", "+", p.punctuation, 0],
    ["const kind = typeof value;", "typeof", p.keyword, 1],
    ["const enabled = true;", "true", p.number, 0],
    ["const missing = null;", "null", p.number, 0],
    ["const absent = undefined;", "undefined", p.number, 0],
    ['const title = "Hello";', "Hello", p.string, 0],
    ['const title = "line\\nnext";', "\\n", p.number, 0],
    ["const value = member?.name;", "name", p.property, 0],
    ["const settings = { active: true };", "active", p.property, 0],
    ["const { score = 0 } = member;", "score", p.variable, 0],
    ["for (const item of items) { break; }", "break", p.control, 2],
    ["try { work(); } catch (error) { throw error; }", "throw", p.control, 2],
    ["const value = this.name;", "this", p.foreground, 0],
    [
      "const result = values.reduce((a, b) => a + b, 0);",
      "reduce",
      p.function,
      0,
    ],
  ];
  const colors = registry.getColorMap();
  for (const [line, needle, expected, style] of probes) {
    const pos = line.indexOf(needle);
    const result = grammar.tokenizeLine2(line, textmate.INITIAL).tokens;
    let metadata;
    for (let i = 0; i < result.length; i += 2)
      if (result[i] <= pos) metadata = result[i + 1];
    const foreground = colors[(metadata >>> 15) & 0x1ff];
    const fontStyle = (metadata >>> 11) & 0xf;
    assert.equal(
      foreground.toUpperCase(),
      expected.toUpperCase(),
      `${needle}: ${line}; scopes=${JSON.stringify(grammar.tokenizeLine(line, textmate.INITIAL).tokens.find((token) => token.startIndex <= pos && token.endIndex > pos)?.scopes)}`,
    );
    assert.equal(
      fontStyle & 3,
      style,
      `${needle}: expected italic/bold bits ${style}`,
    );
  }
  console.log(
    `${variant.label}: ${probes.length} foreground/style probes passed (TextMate only).`,
  );
  registry.dispose();
}
