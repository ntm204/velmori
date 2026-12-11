// Copyright (c) 2026 tuaninhit. All rights reserved.
// JavaScript roles for VS Code's TextMate and semantic token systems.
export function javascriptRules(p) {
  const rule = (name, scope, foreground, fontStyle = "") => ({
    name: `JavaScript: ${name}`,
    scope,
    settings: { foreground, fontStyle },
  });
  return {
    tokenColors: [
      rule(
        "neutral symbolic operators",
        ["source.js keyword.operator"],
        p.punctuation,
      ),
      rule(
        "structural punctuation",
        [
          "source.js punctuation.separator",
          "source.js punctuation.terminator",
          "source.js punctuation.accessor",
          "source.js meta.brace",
        ],
        p.punctuation,
      ),
      rule(
        "word operators",
        ["source.js keyword.operator.expression", "keyword.operator.new.js"],
        p.keyword,
        "italic",
      ),
      rule(
        "control flow",
        [
          "keyword.control.conditional.js",
          "keyword.control.flow.js",
          "keyword.control.loop.js",
          "keyword.control.trycatch.js",
          "keyword.control.switch.js",
          "keyword.control.js",
          "storage.modifier.async.js",
        ],
        p.control,
        "bold",
      ),
      rule(
        "property names",
        [
          "variable.object.property.js",
          "variable.other.property.js",
          "variable.other.object.property.js",
          "variable.other.constant.property.js",
          "variable.other.constant.object.property.js",
          "support.variable.property.js",
          "meta.object-literal.key.js",
        ],
        p.property,
      ),
      rule(
        "bindings including const",
        [
          "variable.other.readwrite.js",
          "variable.other.object.js",
          "variable.other.constant.js",
        ],
        p.variable,
        "",
      ),
      rule("parameters", ["variable.parameter.js"], p.parameter, "italic"),
      rule(
        "functions and arrow bindings",
        ["entity.name.function.js", "support.function.js"],
        p.function,
        "",
      ),
      rule(
        "classes and constructors",
        [
          "entity.name.type.class.js",
          "entity.name.type.js",
          "support.class.js",
          "support.class.component.js",
        ],
        p.type,
      ),
      rule(
        "template expression body",
        ["meta.template.expression.js"],
        p.foreground,
      ),
      rule(
        "template interpolation boundaries",
        [
          "punctuation.definition.template-expression.begin.js",
          "punctuation.definition.template-expression.end.js",
        ],
        p.control,
      ),
      rule("escape sequences", ["constant.character.escape.js"], p.number),
      rule("regular expression body", ["string.regexp.js"], p.string),
    ],
    semanticTokenColors: {
      "variable:javascript": { foreground: p.mutableVar, italic: false },
      "variable.readonly:javascript": { foreground: p.variable, italic: false },
      "parameter:javascript": { foreground: p.parameter, italic: true },
      "property:javascript": { foreground: p.property, italic: false },
      "property.readonly:javascript": { foreground: p.property, italic: false },
      "function:javascript": { foreground: p.function, italic: false },
      "method:javascript": { foreground: p.function, italic: false },
      "function.async:javascript": {
        foreground: p.asyncFn,
        italic: false,
        underline: true,
      },
      "method.async:javascript": {
        foreground: p.asyncFn,
        italic: false,
        underline: true,
      },
      "function.async.defaultLibrary:javascript": {
        foreground: p.asyncFn,
        italic: false,
        underline: true,
      },
      "method.async.defaultLibrary:javascript": {
        foreground: p.asyncFn,
        italic: false,
        underline: true,
      },
      "method.defaultLibrary:javascript": {
        foreground: p.function,
        italic: false,
      },
      "function.defaultLibrary:javascript": {
        foreground: p.function,
        italic: false,
      },
      "class:javascript": { foreground: p.type, italic: false },
      "namespace:javascript": { foreground: p.type, italic: false },
    },
  };
}
