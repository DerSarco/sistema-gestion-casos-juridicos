import { chileDateTimeFromDisplay } from "@/lib/chile-date-time";

export type RelevantDateFormValues = {
  caseId: string;
  typeId: string;
  typeCode: string;
  title: string;
  occursOn: string;
  occursTime: string;
  responsibleId: string;
  source: string;
  notes: string;
};

export type ValidRelevantDateInput = RelevantDateFormValues & {
  occursAt: string;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function validateRelevantDateForm(
  values: RelevantDateFormValues,
): { input?: ValidRelevantDateInput; message?: string } {
  if (!UUID_PATTERN.test(values.caseId))
    return { message: "El caso no está disponible." };
  if (!UUID_PATTERN.test(values.typeId))
    return { message: "Selecciona un tipo de fecha." };
  if (values.title.length < 3)
    return { message: "Ingresa un título de al menos 3 caracteres." };

  let occursAt: string;
  try {
    occursAt = chileDateTimeFromDisplay(values.occursOn, values.occursTime);
  } catch (error) {
    return {
      message:
        error instanceof Error
          ? error.message
          : "Ingresa una fecha y hora válidas.",
    };
  }

  if (!UUID_PATTERN.test(values.responsibleId))
    return { message: "Selecciona un responsable." };
  if (values.typeCode === "MANUAL_EXPIRY" && values.source.length < 3)
    return {
      message: "La caducidad manual requiere indicar su fuente.",
    };

  return { input: { ...values, occursAt } };
}
