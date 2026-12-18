export type SearchableOption = {
  id: string;
  displayName: string;
};

export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-CL")
    .trim();
}

export function filterSearchableOptions(
  options: SearchableOption[],
  query: string,
  limit = 10,
): SearchableOption[] {
  const normalizedQuery = normalizeSearchText(query);
  const matches = normalizedQuery
    ? options.filter((option) =>
        normalizeSearchText(option.displayName).includes(normalizedQuery),
      )
    : options;
  return matches.slice(0, limit);
}

export function countSearchableOptions(
  options: SearchableOption[],
  query: string,
): number {
  const normalizedQuery = normalizeSearchText(query);
  return normalizedQuery
    ? options.filter((option) =>
        normalizeSearchText(option.displayName).includes(normalizedQuery),
      ).length
    : options.length;
}
