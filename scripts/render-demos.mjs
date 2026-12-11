// Copyright (c) 2026 tuaninhit. All rights reserved.
// Render inputs use real TextMate tokens and TypeScript semantic classifications.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import textmate from "vscode-textmate";
import oniguruma from "vscode-oniguruma";
const require = createRequire(import.meta.url);
if (!process.argv[2] || !process.argv[3])
  throw new Error("Pass grammar and TypeScript service paths");
const ts = require(resolve(process.argv[3]));
const root = new URL("../", import.meta.url);
const code = await readFile(
  new URL("samples/javascript/demo.js", root),
  "utf8",
);
const file = fileURLToPath(new URL("samples/javascript/demo.js", root));
const variants = JSON.parse(
  await readFile(new URL("src/variants.json", root), "utf8"),
);
const wasm = await readFile(
  require.resolve("vscode-oniguruma/release/onig.wasm"),
);
await oniguruma.loadWASM(
  wasm.buffer.slice(wasm.byteOffset, wasm.byteOffset + wasm.byteLength),
);
const options = { allowJs: true, target: ts.ScriptTarget.ESNext };
const host = {
  getScriptFileNames: () => [file],
  getScriptVersion: () => "1",
  getScriptSnapshot: (f) => {
    const text = f === file ? code : ts.sys.readFile(f);
    return text === undefined ? undefined : ts.ScriptSnapshot.fromString(text);
  },
  getCompilationSettings: () => options,
  getCurrentDirectory: () => fileURLToPath(root),
  getDefaultLibFileName: (o) => ts.getDefaultLibFilePath(o),
  fileExists: ts.sys.fileExists,
  readFile: ts.sys.readFile,
  readDirectory: ts.sys.readDirectory,
};
const service = ts.createLanguageService(host);
const spans = service.getEncodedSemanticClassifications(
  file,
  { start: 0, length: code.length },
  ts.SemanticClassificationFormat.TwentyTwenty,
).spans;
const sourceFile = service.getProgram().getSourceFile(file);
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
const mods = [
  "declaration",
  "static",
  "async",
  "readonly",
  "defaultLibrary",
  "local",
];
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
await mkdir(new URL("artifacts/demos/", root), { recursive: true });
await mkdir(new URL("media/", root), { recursive: true });
for (const variant of variants) {
  const theme = JSON.parse(await readFile(new URL(variant.path, root), "utf8"));
  const colors = theme.colors;
  const registry = new textmate.Registry({
    onigLib: Promise.resolve({
      createOnigScanner: (p) => new oniguruma.OnigScanner(p),
      createOnigString: (s) => new oniguruma.OnigString(s),
    }),
    theme: {
      settings: [
        {
          settings: {
            foreground: colors["editor.foreground"],
            background: colors["editor.background"],
          },
        },
        ...theme.tokenColors,
      ],
    },
    loadGrammar: async (scope) =>
      scope === "source.js"
        ? textmate.parseRawGrammar(
            await readFile(process.argv[2], "utf8"),
            process.argv[2],
          )
        : null,
  });
  const grammar = await registry.loadGrammar("source.js"),
    colorMap = registry.getColorMap();
  const lines = code.trimEnd().split("\n"),
    rows = [];
  let state = textmate.INITIAL;
  for (const line of lines) {
    const result = grammar.tokenizeLine2(line, state);
    state = result.ruleStack;
    const cells = Array.from({ length: line.length }, () => ({
      fg: colors["editor.foreground"],
      italic: false,
      bold: false,
    }));
    for (let i = 0; i < result.tokens.length; i += 2) {
      const start = result.tokens[i],
        end = result.tokens[i + 2] ?? line.length,
        meta = result.tokens[i + 1],
        font = (meta >>> 11) & 15;
      for (let j = start; j < end; j++)
        cells[j] = {
          fg: colorMap[(meta >>> 15) & 511],
          italic: !!(font & 1),
          bold: !!(font & 2),
        };
    }
    rows.push(cells);
  }
  for (let i = 0; i < spans.length; i += 3) {
    const [start, length, encoded] = spans.slice(i, i + 3),
      type = types[(encoded >> 8) - 1],
      position = sourceFile.getLineAndCharacterOfPosition(start);
    let rule = theme.semanticTokenColors[type];
    rule = typeof rule === "string" ? { foreground: rule } : { ...rule };
    for (const selector of [
      `${type}:javascript`,
      ...mods
        .filter((_, bit) => (encoded & (1 << bit)) !== 0)
        .map((m) => `${type}.${m}:javascript`),
    ]) {
      const v = theme.semanticTokenColors[selector];
      if (typeof v === "string") rule.foreground = v;
      else if (v) Object.assign(rule, v);
    }
    const cells = rows[position.line];
    if (!cells) continue;
    for (
      let j = position.character;
      j < Math.min(cells.length, position.character + length);
      j++
    ) {
      if (rule.foreground) cells[j].fg = rule.foreground;
      if (rule.italic !== undefined) cells[j].italic = rule.italic;
      if (rule.bold !== undefined) cells[j].bold = rule.bold;
    }
  }
  let html = "";
  for (let i = 0; i < lines.length; i++) {
    const cells = rows[i];
    let content = "";
    for (let j = 0; j < cells.length;) {
      const start = j,
        key = JSON.stringify(cells[j]);
      while (j < cells.length && JSON.stringify(cells[j]) === key) j++;
      const s = cells[start];
      content += `<span style="color:${s.fg};font-style:${s.italic ? "italic" : "normal"};font-weight:${s.bold ? "700" : "400"}">${escape(lines[i].slice(start, j))}</span>`;
    }
    html += `<div class="line"><span class="number">${i + 1}</span><span class="code">${content || " "}</span></div>`;
  }
  const light = variant.type === "light";
  const document = `<!doctype html><html><meta charset="utf-8"><style>*{box-sizing:border-box}html,body{margin:0;width:1440px;height:1020px;background:${colors["editor.background"]};color:${colors["editor.foreground"]}}body{padding:35px 42px;font-family:system-ui}header{height:90px;display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid ${light ? "#d9dce3" : "#232936"}}h1{font-size:30px;margin:0;font-weight:600;letter-spacing:-1px}header p{font-size:14px;margin:8px 0;opacity:.7}.badge{border:1px solid ${light ? "#c8cbd3" : "#303a4c"};border-radius:20px;padding:8px 15px;font-size:13px}main{padding-top:24px;font:23px/31px 'Dank Mono',Consolas,monospace;font-variant-ligatures:normal}.line{display:flex;min-height:31px}.number{width:52px;flex-shrink:0;text-align:right;padding-right:20px;color:${colors["editorLineNumber.foreground"]}}.code{white-space:pre}footer{margin-top:28px;padding-top:16px;border-top:1px solid ${light ? "#d9dce3" : "#232936"};font:13px system-ui;opacity:.75;display:flex;justify-content:space-between}</style><header><div><h1>${variant.label}</h1><p>JavaScript, with a little more character.</p></div><div class="badge">Velmori · tuaninhit</div></header><main>${html}</main><footer><span>Rendered code preview · TextMate + semantic colors</span><span>Dank Mono · font installed separately</span></footer></html>`;
  await writeFile(
    new URL(`artifacts/demos/${variant.id}.html`, root),
    document,
  );
  registry.dispose();
  console.log(`Demo input: ${variant.label}`);
}
service.dispose();
