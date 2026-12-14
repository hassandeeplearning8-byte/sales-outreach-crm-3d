// Project name normalization rules.
// Any project whose name matches a pattern is collapsed into one canonical name
// in the dropdown, and filtering by that canonical name matches all variants.
//
// To add more groups: { canonical: "DISPLAY NAME", pattern: /regex/i }
const PROJECT_GROUPS: Array<{ canonical: string; pattern: RegExp }> = [
  { canonical: "HEAD OFFICE", pattern: /head\s*office/i },
];

export function canonicalProject(name: string): string {
  const trimmed = name.trim();
  for (const g of PROJECT_GROUPS) {
    if (g.pattern.test(trimmed)) return g.canonical;
  }
  return trimmed.toUpperCase();
}

export function projectFilterRegex(selected: string): RegExp {
  const group = PROJECT_GROUPS.find((g) => g.canonical === selected);
  if (group) return group.pattern;
  const escaped = selected.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^${escaped}$`, "i");
}
