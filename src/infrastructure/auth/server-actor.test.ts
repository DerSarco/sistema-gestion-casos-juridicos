import { describe, expect, it } from "vitest";
import { createSessionValue, isDemoProfileSwitcherEnabled, requirePartner, requireSelfAssignment, toDemoProfileOption, verifySessionValue } from "./server-actor";
import { INTERNAL_ROLE, type InternalRoleName } from "@/modules/access/internal-role";

process.env.SESSION_SECRET = "test-session".padEnd(32, "x");
const actor = (role: InternalRoleName) => ({ id: "actor", studyId: "study", role, displayName: "Usuario" });

describe("requirePartner", () => {
  it("permite acciones elevadas al perfil Socio", () => {
    expect(() => requirePartner(actor(INTERNAL_ROLE.PARTNER))).not.toThrow();
  });

  it.each([INTERNAL_ROLE.LAWYER, INTERNAL_ROLE.ASSISTANT, INTERNAL_ROLE.PROCURATOR])("rechaza acciones elevadas al perfil %s", (role) => {
    expect(() => requirePartner(actor(role))).toThrow("requiere el perfil Socio");
  });

  it.each([INTERNAL_ROLE.LAWYER, INTERNAL_ROLE.ASSISTANT, INTERNAL_ROLE.PROCURATOR])("limita la distribución inicial del perfil %s a sí mismo", (role) => {
    expect(() => requireSelfAssignment(actor(role), "actor", [])).not.toThrow();
    expect(() => requireSelfAssignment(actor(role), "otro", [])).toThrow("Solo un Socio");
    expect(() => requireSelfAssignment(actor(role), "actor", ["otro"])).toThrow("Solo un Socio");
  });

  it("verifica una sesión vigente y rechaza alteración o expiración", () => {
    const value = createSessionValue("user", "study", 1_000);
    expect(verifySessionValue(value, 2_000)).toEqual({ userId: "user", studyId: "study", expiresAt: expect.any(Number) });
    expect(verifySessionValue(`${value}x`, 2_000)).toBeNull();
    expect(verifySessionValue(value, 1_000 + 9 * 60 * 60 * 1_000)).toBeNull();
  });
});

describe("selector de perfiles ficticios", () => {
  it("solo se habilita con la bandera explícita", () => {
    expect(isDemoProfileSwitcherEnabled("true")).toBe(true);
    expect(isDemoProfileSwitcherEnabled("false")).toBe(false);
    expect(isDemoProfileSwitcherEnabled(undefined)).toBe(false);
  });

  it.each([
    ["Socio", INTERNAL_ROLE.PARTNER],
    ["abogado", INTERNAL_ROLE.LAWYER],
    [" ASISTENTE ", INTERNAL_ROLE.ASSISTANT],
    ["Procurador", INTERNAL_ROLE.PROCURATOR],
  ])("convierte el rol activo %s en una opción canónica", (storedRole, expectedRole) => {
    expect(toDemoProfileOption({ id: "user", displayName: "Usuario Ficticio", role: { name: storedRole } })).toEqual({
      id: "user",
      displayName: "Usuario Ficticio",
      role: expectedRole,
    });
  });

  it("descarta una cuenta con rol desconocido", () => {
    expect(toDemoProfileOption({ id: "user", displayName: "Usuario Ficticio", role: { name: "Administrador" } })).toBeNull();
  });

  it("preserva la identidad interna de la cuenta seleccionable", () => {
    expect(toDemoProfileOption({ id: "user-b", displayName: "Abogado Estudio B", role: { name: "Abogado" } })?.id).toBe("user-b");
  });
});
