export function normalizeAccessIdentifier(value: string): string {
  return value.normalize("NFKC").trim().toLocaleLowerCase("es-CL");
}
