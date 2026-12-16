import { describe, expect, it } from "vitest";
import {
  chileDateTimeFromInputs,
  formatChileDateTime,
  parseChileDateTime,
} from "./chile-date-time";

describe("hora civil de Chile", () => {
  it("interpreta la hora de verano ingresada sin desplazarla", () => {
    const stored = parseChileDateTime("2027-01-20T10:00");
    expect(stored.toISOString()).toBe("2027-01-20T13:00:00.000Z");
    expect(formatChileDateTime(stored)).toContain("10:00");
  });

  it("interpreta la hora de invierno con el desfase correspondiente", () => {
    const stored = parseChileDateTime("2027-07-20T10:00");
    expect(stored.toISOString()).toBe("2027-07-20T14:00:00.000Z");
    expect(formatChileDateTime(stored)).toContain("10:00");
  });

  it("rechaza valores que no corresponden a datetime-local", () => {
    expect(() => parseChileDateTime("20-01-2027 10:00")).toThrow(
      "fecha y hora válidas",
    );
  });

  it("combina los valores de los selectores nativos en formato interno", () => {
    expect(chileDateTimeFromInputs("2027-01-20", "18:45")).toBe(
      "2027-01-20T18:45",
    );
  });

  it("rechaza una fecha civil inexistente", () => {
    expect(() => chileDateTimeFromInputs("2027-02-31", "10:00")).toThrow(
      "no existen en Chile",
    );
  });

  it("rechaza valores que no provienen de selectores válidos", () => {
    expect(() => chileDateTimeFromInputs("20/01/2027", "10:00")).toThrow(
      "fecha válida",
    );
    expect(() => chileDateTimeFromInputs("2027-01-20", "25:00")).toThrow(
      "hora válida",
    );
  });
});
