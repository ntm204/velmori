# Audit 1,000 published JavaScript files

This is a token/role stability study, NOT 1,000 user studies or proof of aesthetic quality. Published npm modules include transpiled output; not all are handwritten repository originals. No corpus code was imported or executed.

| Source | Eligible unique files | Selected |
| --- | ---: | ---: |
| [lodash-4.17.21](https://www.npmjs.com/package/lodash/v/4.17.21) | 616 | 365 |
| [ramda-0.30.1](https://www.npmjs.com/package/ramda/v/0.30.1) | 358 | 358 |
| [underscore-1.13.7](https://www.npmjs.com/package/underscore/v/1.13.7) | 160 | 160 |
| [async-3.2.6](https://www.npmjs.com/package/async/v/3.2.6) | 76 | 76 |
| [dayjs-1.11.13](https://www.npmjs.com/package/dayjs/v/1.11.13) | 41 | 41 |

Total: **1000** distinct file hashes, **33993** lines, **1064304** UTF-8 bytes. 27600 semantic tokens; TextMate token counts: Velmori Light: 190522, Velmori Deep: 190522. Syntax diagnostics: 0; tokenizer early stops: 0.

## Limits

Pinned versions selected for reproducibility, not dependency recommendations. Only five utility/date/async libraries; excludes frameworks/JSX, minified/bundled files, locale data, files over 60k characters or with lines over 800 chars. noResolve=true means external package imports are not fully resolved. Semantic and lexical colors can legitimately differ as type information arrives. Mismatch counts are candidates for inspection, not automatically bugs. This is not eye tracking, colorblind testing, renderer pixel testing or a representative sample of all JavaScript.

## Observed iterative/callback names

| Name:type | Occurrences |
| --- | ---: |
| filter:function | 11 |
| filter:variable | 5 |
| forEach:function | 2 |
| forEach:method | 13 |
| forEach:variable | 2 |
| map:function | 19 |
| map:method | 7 |
| map:parameter | 14 |
| map:variable | 11 |
| reduce:function | 10 |
| reduce:method | 1 |
| reduce:variable | 10 |

## Actual local core.js

| Name | Line | Semantic type | Modifiers |
| --- | ---: | --- | --- |
| members | 8 | parameter | declaration |
| label | 18 | function | declaration, readonly, local |
| name | 18 | parameter | declaration |
| name | 20 | parameter |  |
| members | 23 | parameter |  |
| filter | 24 | method | defaultLibrary |
| member | 24 | parameter | declaration |
| member | 24 | parameter |  |
| member | 24 | parameter |  |
| map | 25 | method | defaultLibrary |
| label | 25 | function | readonly, local |
| MemberStore | 28 | class | declaration |
| member | 39 | variable | declaration, readonly, local |
| member | 40 | variable | readonly, local |
| member | 41 | variable | readonly, local |

`.map(label)` in the actual local fixture: map=method; label=function at declaration and callback reference. Both intentionally use the callable color and upright style. Parentheses, dot and semicolon are punctuation, not part of the function name. This is not evidence of a class-color conflict. A callback passed as a value is still a function symbol, even without `label()` syntax.

## Velmori Light: most frequent lexical → semantic color changes

| Transition | Count |
| --- | ---: |
| function: #6200C8 → #AD0048 | 1713 |
| function: #855600 → #AD0048 | 774 |
| variable: #855600 → #6200C8 | 681 |
| class: #6200C8 → #855600 | 307 |
| class: #AD0048 → #855600 | 278 |
| method: #005CB5 → #AD0048 | 173 |
| function: #0044C4 → #AD0048 | 96 |
| function: #242936 → #AD0048 | 96 |
| variable: #005CB5 → #6200C8 | 80 |
| parameter: #855600 → #6200C8 | 33 |
| function: #005CB5 → #AD0048 | 29 |
| parameter: #AD0048 → #6200C8 | 21 |
| variable: #AD0048 → #6200C8 | 15 |
| variable: #242936 → #6200C8 | 14 |
| property: #6200C8 → #005CB5 | 9 |
## Velmori Deep: most frequent lexical → semantic color changes

| Transition | Count |
| --- | ---: |
| function: #E7EDFF → #69E1D4 | 1809 |
| function: #F1D978 → #69E1D4 | 774 |
| variable: #F1D978 → #E7EDFF | 681 |
| class: #E7EDFF → #F1D978 | 307 |
| class: #69E1D4 → #F1D978 | 278 |
| method: #72BEFF → #69E1D4 | 173 |
| function: #BB9CFF → #69E1D4 | 96 |
| variable: #72BEFF → #E7EDFF | 80 |
| parameter: #F1D978 → #E7EDFF | 33 |
| function: #72BEFF → #69E1D4 | 29 |
| parameter: #69E1D4 → #E7EDFF | 21 |
| variable: #69E1D4 → #E7EDFF | 15 |
| property: #E7EDFF → #72BEFF | 9 |
| variable: #BB9CFF → #E7EDFF | 6 |
| property: #69E1D4 → #72BEFF | 5 |

Manifest contains exact paths and hashes; raw source/tarballs stay under ignored artifacts/ and are not packaged with Velmori. Package licenses remain in extracted packages. Reports contain metadata/counts, not copied source.
