export const OTHER_CATEGORY_VALUE = "__other__";

export function normalizeCategoryName(name: string) {
  return name.trim().replace(/\s+/g, " ");
}
