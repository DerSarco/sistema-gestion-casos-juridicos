import { describe, expect, it } from "vitest";
import {
  filterSearchableOptions,
  normalizeSearchText,
  type SearchableOption,
} from "./searchable-options";

const options: SearchableOption[] = [
  { id: "1", displayName: "Ángela Ficticia" },
  { id: "2", displayName: "Cliente Ficticio 01" },
  { id: "3", displayName: "Cliente Ficticio 03" },
];

describe("searchable options", () => {
  it("normaliza mayúsculas, espacios y tildes", () => {
    expect(normalizeSearchText("  ÁNGELA  ")).toBe("angela");
  });

  it("filtra por fragmentos sin distinguir tildes", () => {
    expect(filterSearchableOptions(options, "angela")).toEqual([options[0]]);
    expect(filterSearchableOptions(options, "ficticio 03")).toEqual([
      options[2],
    ]);
  });

  it("respeta el límite visible del dropdown", () => {
    const manyOptions = Array.from({ length: 15 }, (_, index) => ({
      id: String(index),
      displayName: `Opción ${index}`,
    }));
    expect(filterSearchableOptions(manyOptions, "", 10)).toHaveLength(10);
  });
});
