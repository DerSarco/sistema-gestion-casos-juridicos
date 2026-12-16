import { describe, expect, it } from "vitest";
import {
  type RelevantDateFormValues,
  validateRelevantDateForm,
} from "./relevant-date";

const values: RelevantDateFormValues = {
  caseId: "10000000-0000-4000-8000-000000000401",
  typeId: "10000000-0000-4000-8000-000000000201",
  typeCode: "MANUAL_EXPIRY",
  title: "Audiencia ficticia",
  occursOn: "2027-01-20",
  occursTime: "18:45",
  responsibleId: "10000000-0000-4000-8000-000000000101",
  source: "Documento ficticio",
  notes: "",
};

describe("validación de fecha relevante", () => {
  it("impide consultar un UUID vacío para el responsable", () => {
    expect(
      validateRelevantDateForm({ ...values, responsibleId: "" }),
    ).toEqual({ message: "Selecciona un responsable." });
  });

  it("impide consultar UUID inválidos para caso y tipo", () => {
    expect(validateRelevantDateForm({ ...values, caseId: "" })).toEqual({
      message: "El caso no está disponible.",
    });
    expect(validateRelevantDateForm({ ...values, typeId: "" })).toEqual({
      message: "Selecciona un tipo de fecha.",
    });
  });

  it("entrega la fecha local interna solo con todos los datos válidos", () => {
    expect(validateRelevantDateForm(values).input?.occursAt).toBe(
      "2027-01-20T18:45",
    );
  });
});
