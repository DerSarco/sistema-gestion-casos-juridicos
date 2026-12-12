import { describe, expect, it } from "vitest";
import {
  canExportCaseReport,
  INTERNAL_ROLE,
  isLawyerRole,
  isPartnerRole,
  parseInternalRole,
  requireInternalRole,
} from "./internal-role";

describe("perfiles internos canónicos", () => {
  it.each([
    ["Socio", INTERNAL_ROLE.PARTNER],
    [" socio ", INTERNAL_ROLE.PARTNER],
    ["ABOGADO", INTERNAL_ROLE.LAWYER],
    ["asistente", INTERNAL_ROLE.ASSISTANT],
    ["Procurador", INTERNAL_ROLE.PROCURATOR],
  ])("normaliza %s únicamente al perfil conocido", (input, expected) => {
    expect(parseInternalRole(input)).toBe(expected);
  });

  it.each(["Administrador", "Socio administrador", "", null, undefined])(
    "rechaza el perfil desconocido %s",
    (input) => {
      expect(parseInternalRole(input)).toBeNull();
      expect(() => requireInternalRole(input)).toThrow("no está reconocido");
    },
  );

  it("no concede privilegios por coincidencias parciales", () => {
    expect(isPartnerRole(INTERNAL_ROLE.PARTNER)).toBe(true);
    expect(isPartnerRole(INTERNAL_ROLE.LAWYER)).toBe(false);
    expect(isLawyerRole(INTERNAL_ROLE.LAWYER)).toBe(true);
    expect(parseInternalRole("socio-root")).toBeNull();
  });

  it("permite exportar reportes solo a Socio y Abogado", () => {
    expect(canExportCaseReport(INTERNAL_ROLE.PARTNER)).toBe(true);
    expect(canExportCaseReport(INTERNAL_ROLE.LAWYER)).toBe(true);
    expect(canExportCaseReport(INTERNAL_ROLE.ASSISTANT)).toBe(false);
    expect(canExportCaseReport(INTERNAL_ROLE.PROCURATOR)).toBe(false);
  });
});
