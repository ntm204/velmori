# Release requirements

## Product metadata

| Field | Value / requirement |
| --- | --- |
| Product | Velmori |
| Author | tuaninhit |
| Themes | Velmori Deep, Velmori Light |
| Scope | JavaScript .js, .mjs, .cjs |
| Publisher | tuanminhit; owner access confirmed in Marketplace management |
| Repository | https://github.com/ntm204/velmori |
| Bug reports | https://github.com/ntm204/velmori/issues |
| Icon | Original PNG Marketplace icon required |
| README demos | media/deep.png and media/light.png; accurately labeled rendered previews |
| Screenshots | Actual VS Code screenshots required for the manual release QA record |
| Compatibility | VS Code ^1.85.0 is declared; minimum-version visual QA required |

## Rights

Original project material: copyright 2026 tuaninhit. LICENSE defines the current private-preview terms. A public installation/use/distribution license requires an explicit owner decision before public release.

Quiet Light workbench colors are covered by the Microsoft MIT notice in THIRD-PARTY-NOTICES.txt. This notice must ship with the extension. Dank Mono is a separate font product; the extension does not distribute or install it. Product-name availability is not a trademark clearance.

## Release procedure

1. Verify publisher ownership and product identity.
2. Verify repository/bugs URLs and provide the original PNG icon.
3. Confirm public distribution terms in LICENSE and manifest.
4. Complete manual QA and actual screenshots; record results.
5. Set readiness flags only when supported by the release evidence.
6. Run format, local QA, package and release:check.
7. Inspect the VSIX contents and source archive.
8. Publish only on the owner's instruction.

README images live in media/ on the repository's main branch. Packaging uses `--githubBranch main` and the repository URL to resolve relative README links for Marketplace hosting. Both images must be publicly accessible before publishing.

`private: true` prevents accidental npm publication, not Marketplace publication. CI produces a VSIX artifact; it has no publish step or credentials. `release:check` lists unmet metadata and evidence requirements.

References: [manifest](https://code.visualstudio.com/api/references/extension-manifest), [publishing](https://code.visualstudio.com/api/working-with-extensions/publishing-extension).
