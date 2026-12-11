// Resolve this project's semantic selectors for preview and QA tools.
export function semanticStyle(rules, type, modifiers, language = "javascript") {
  const matches = [];
  for (const [selector, value] of Object.entries(rules)) {
    const [token, targetLanguage] = selector.split(":");
    const [targetType, ...required] = token.split(".");
    if (targetLanguage && targetLanguage !== language) continue;
    if (targetType !== "*" && targetType !== type) continue;
    if (!required.every((modifier) => modifiers.includes(modifier))) continue;
    matches.push({
      score:
        (targetType === "*" ? 0 : 100) +
        required.length * 100 +
        (targetLanguage ? 10 : 0),
      style: typeof value === "string" ? { foreground: value } : value,
    });
  }
  return Object.assign(
    {},
    ...matches.sort((a, b) => a.score - b.score).map(({ style }) => style),
  );
}
