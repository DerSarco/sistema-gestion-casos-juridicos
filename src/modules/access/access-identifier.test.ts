import { describe, expect, it } from "vitest";
import { normalizeAccessIdentifier } from "./access-identifier";

describe("identificador interno de acceso", () => {
  it("normaliza espacios, mayúsculas y Unicode en el límite", () => {
    expect(normalizeAccessIdentifier(" SOCIO-A＠EXAMPLE.TEST ")).toBe(
      "socio-a@example.test",
    );
  });
});
