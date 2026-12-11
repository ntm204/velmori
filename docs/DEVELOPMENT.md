# Development

## Project layout

| Path | Purpose |
| --- | --- |
| src/palette.json | Shared color roles |
| src/variants.json | Deep and Light palettes |
| src/javascript.mjs | JavaScript TextMate and semantic rules |
| src/workbench.mjs | Workbench region backgrounds and transparent separators |
| src/vendor/quiet-light-colors.json | Microsoft Quiet Light workbench colors; MIT notice in root |
| themes/ | Generated theme JSON |
| scripts/ | Build, validation, token probes, color audits and corpus analysis |
| samples/javascript/ | JavaScript examples for interactive inspection |
| media/ | README demo PNGs |
| artifacts/ | VSIX, source archive, generated reports and temporary rendering files |

## Build and verify

Use Node.js 22+ for development. The installed extension has no runtime entry point, runtime dependency or telemetry.

```text
npm ci
npm run format:check
npm run qa:local
npm run package
npm run release:check
```

`qa:local` detects a standard Windows VS Code installation. For a custom layout, pass `npm run qa:local -- "<resources/app>"`. It builds both variants, checks structure, runs real JavaScript grammar and TypeScript-service probes, then calculates contrast. Reports are written to `artifacts/reports/`.

Source edits belong in src/. Run build to update themes/. F5 opens an Extension Development Host using the isolated workspace profile. Use Developer: Inspect Editor Tokens and Scopes to inspect the winning rule at a token.

## Highlighting model

Comments, general keywords, word operators, JSX attributes and parameters are italic. Bindings, properties, functions, methods and class/type names are upright; control-flow words are bold. Parameters have their own color. Semantic tokens distinguish readonly bindings from non-readonly bindings (including let and var); this does not describe object mutability. Without semantic tokens, bindings share the lexical fallback color.

Async functions and methods use an accent and underline when the language service emits the async modifier. The bundled service does not emit that modifier for every async arrow binding, so these retain the regular function color. JavaScript async selectors are scoped to JavaScript and do not recolor unrelated languages. JSX element tags and component names have separate colors. TextMate scopes provide lexical colors; semantic tokens refine symbol roles using project information. No fixed percentage of italic text is claimed.

Light uses a readable selection background and preserves syntax foregrounds. Search matches have an explicit foreground. Normal light/dark themes do not rely on the high-contrast-only selection-foreground setting. Unused code retains its color and uses a border.

User settings, accessibility modes, CSS/opacity extensions, bracket-pair decorations and diagnostics affect final rendering. Source/token tests are not renderer pixel tests. A switching flash requires reproduction in the isolated profile before assigning its cause.

## Color validation

Workbench layout borders are transparent in both variants. Editor, sidebar, panel/terminal, title bar and status bar use separate background roles. Region overrides are applied after the Quiet Light base. Focus, diagnostic, search and input indicators retain their colors. Native OS window frames and borders drawn inside third-party webviews are outside the theme's control. macOS and Windows require visual QA; no CSS injection is used.

35 TextMate probes per variant cover bindings, properties/object keys, functions/methods, classes, literals, templates/escapes, destructuring, control flow and punctuation. Semantic probes cover declaration/reference roles, modifiers and callbacks. The 1,000-file study is documented in RESEARCH.md and CORPUS-1000.md; it is not part of every build.

Contrast audits model 29 backgrounds in Light, 38 in Deep and 15 UI text pairs per variant. Syntax pairs require at least 4.5:1. Active-list text and generic error text also require at least 4.5:1. Cyan and magenta terminal roles use dedicated hues and are checked against the terminal background. Alpha stacking is an sRGB approximation. ANSI foreground/background combinations, renderer differences and accessibility require manual testing; no complete WCAG certification is claimed.

Deep uses a cool blue selection, blue reference highlights, teal write-reference highlights and amber search matches. The current line has a dark blue-gray fill. Selected-text occurrences and text-only occurrences use lighter overlays; matching brackets use a restrained gold accent. Syntax colors remain visible through highlights.

## Demo images

`scripts/render-demos.mjs <JavaScript.tmLanguage.json> <typescript.js>` creates HTML render inputs from the theme JSON and `samples/javascript/demo.js`. A headless browser renders them to media/deep.png and media/light.png at the same size. The images are code previews, not VS Code screenshots. Use the same font, viewport and sample for both.

## Font setup

The theme sets token style, not font family. Installing a VSIX does not install a font or change global editor preferences. Dank Mono must be installed separately under the user's license.

```json
{
  "editor.fontFamily": "'Dank Mono', Consolas, 'Courier New', monospace",
  "editor.fontWeight": "normal",
  "editor.fontLigatures": true,
  "editor.semanticHighlighting.enabled": "configuredByTheme"
}
```

Regular, Italic and Bold faces support the intended styles. Missing glyphs or styles may use fallback/synthetic rendering. Check 0/O, 1/l/I, long identifiers and Vietnamese text at the chosen font size. A system-font alternative is `Consolas, 'Courier New', monospace` with ligatures disabled. No font binary belongs in source or VSIX.

See [Dank Mono's author page](https://philpl.gumroad.com/l/dank-mono) for licensing. Font installation is not evidence of redistribution permission.

## Manual release QA

Test both variants with semantic highlighting enabled/disabled, active/inactive selection, search, hover/suggest, keyboard focus, diagnostics, Git diff/merge, debug frames and terminal colors. Record VS Code version, OS, font/zoom and extensions. Test the minimum supported VS Code version and each platform before claiming compatibility. Publishing requirements are in PUBLISHING.md.
