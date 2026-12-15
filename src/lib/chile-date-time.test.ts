import { describe, expect, it } from "vitest";
import {
  chileDateTimeFromDisplay,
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

  it("convierte fecha chilena y hora editable al formato interno", () => {
    expect(chileDateTimeFromDisplay("20/01/2027", "18:45")).toBe(
      "2027-01-20T18:45",
    );
  });

  it("rechaza una fecha civil inexistente", () => {
    expect(() => chileDateTimeFromDisplay("31/02/2027", "10:00")).toThrow(
      "no existen en Chile",
    );
  });

  it("rechaza fecha u hora con formato distinto del visible", () => {
    expect(() => chileDateTimeFromDisplay("2027-01-20", "10:00")).toThrow(
      "DD/MM/AAAA",
    );
    expect(() => chileDateTimeFromDisplay("20/01/2027", "25:00")).toThrow(
      "HH:mm",
    );
  });
});
