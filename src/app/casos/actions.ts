"use server";

import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import {
  getServerActor,
  requirePartner,
  requireSelfAssignment,
} from "@/infrastructure/auth/server-actor";
import { createPrismaCaseRepository } from "@/infrastructure/prisma/prisma-case-repository";
import {
  normalizePersistentCaseInput,
  validatePersistentCaseInput,
  type CaseValidationErrors,
  type PersistentCaseInput,
} from "@/modules/cases/domain/persistent-case";
import { isPartnerRole } from "@/modules/access/internal-role";
import {
  type RelevantDateFormValues,
  validateRelevantDateForm,
} from "@/modules/cases/domain/relevant-date";

export type CaseFormState = {
  status: "idle" | "invalid" | "error";
  errors?: CaseValidationErrors;
  message?: string;
  values?: PersistentCaseInput;
};

function formInput(data: FormData): PersistentCaseInput {
  return {
    clientId: String(data.get("clientId") ?? ""),
    matterId: String(data.get("matterId") ?? ""),
    stageId: String(data.get("stageId") ?? ""),
    title: String(data.get("title") ?? ""),
    responsibleId: String(data.get("responsibleId") ?? ""),
    participantIds: data.getAll("participantIds").map(String),
    court: String(data.get("court") ?? ""),
    rit: String(data.get("rit") ?? ""),
    judicialRole: String(data.get("judicialRole") ?? ""),
    notes: String(data.get("notes") ?? ""),
    employerOrCounterparty: String(data.get("employerOrCounterparty") ?? ""),
    employmentStartDate: String(data.get("employmentStartDate") ?? ""),
    dismissalDate: String(data.get("dismissalDate") ?? ""),
    collectiveOrganization: String(data.get("collectiveOrganization") ?? ""),
    collectiveActionType: String(data.get("collectiveActionType") ?? ""),
    severanceDetails: String(data.get("severanceDetails") ?? ""),
    amount: String(data.get("amount") ?? ""),
  };
}

export async function saveCaseAction(
  _previous: CaseFormState,
  data: FormData,
): Promise<CaseFormState> {
  const actor = await getServerActor();
  const input = normalizePersistentCaseInput(formInput(data));
  const errors = validatePersistentCaseInput(input);
  if (Object.keys(errors).length)
    return { status: "invalid", errors, values: input };
  try {
    const repository = createPrismaCaseRepository(actor.studyId, actor);
    const caseId = String(data.get("caseId") ?? "") || null;
    const current = caseId ? await repository.findByIdOrCode(caseId) : null;
    if (caseId && !current)
      return {
        status: "error",
        message: "El caso no está disponible.",
        values: input,
      };
    if (!isPartnerRole(actor.role)) {
      const unchanged = current && current.responsibleId === input.responsibleId && current.participants.map((item) => item.id).sort().join(",") === [...input.participantIds].sort().join(",");
      if (!current) requireSelfAssignment(actor, input.responsibleId, input.participantIds);
      if (current && !unchanged)
        return { status: "error", message: "Solo un Socio puede distribuir o reasignar el caso.", values: input };
    }
    const saved = await repository.save(
      caseId,
      input,
      actor.id,
    );
    revalidatePath("/casos");
    redirect(`/casos/${saved.internalCode}`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "No fue posible guardar el caso.",
      values: input,
    };
  }
}

export type CaseLifecycleState = { status: "idle" | "error"; message?: string };
export type RelevantDateFormState = CaseLifecycleState & {
  values?: RelevantDateFormValues;
};
export async function changeCaseLifecycleAction(
  _previous: CaseLifecycleState,
  data: FormData,
): Promise<CaseLifecycleState> {
  try {
    const actor = await getServerActor();
    requirePartner(actor);
    const reason = String(data.get("reason") ?? "").trim();
    if (reason.length < 5)
      return {
        status: "error",
        message: "Indica un motivo de al menos 5 caracteres.",
      };
    const target = data.get("target") === "ARCHIVED" ? "ARCHIVED" : "ACTIVE";
    const result = await createPrismaCaseRepository(
      actor.studyId, actor,
    ).changeLifecycle(
      String(data.get("caseId") ?? ""),
      target,
      reason,
      actor.id,
    );
    if (!result)
      return {
        status: "error",
        message: "El caso no existe o no pertenece al estudio.",
      };
    revalidatePath("/casos");
    revalidatePath(`/casos/${result.internalCode}`);
    return { status: "idle" };
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "No fue posible cambiar el ciclo del caso.",
    };
  }
}

export async function changeCaseStageAction(
  _previous: CaseLifecycleState,
  data: FormData,
): Promise<CaseLifecycleState> {
  try {
    const actor = await getServerActor();
    const reason = String(data.get("reason") ?? "").trim();
    if (reason.length < 5)
      return {
        status: "error",
        message: "Indica un motivo de al menos 5 caracteres.",
      };
    const result = await createPrismaCaseRepository(actor.studyId, actor).changeStage(
      String(data.get("caseId") ?? ""),
      String(data.get("stageId") ?? ""),
      reason,
      actor.id,
    );
    if (!result)
      return {
        status: "error",
        message: "La etapa o el caso no pertenecen al estudio.",
      };
    revalidatePath("/casos");
    revalidatePath(`/casos/${result.internalCode}`);
    redirect(`/casos/${result.internalCode}`, RedirectType.replace);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "No fue posible cambiar la etapa.",
    };
  }
}

export async function addRelevantDateAction(
  _previous: RelevantDateFormState,
  data: FormData,
): Promise<RelevantDateFormState> {
  const values: RelevantDateFormValues = {
    caseId: String(data.get("caseId") ?? ""),
    typeId: String(data.get("typeId") ?? ""),
    typeCode: String(data.get("typeCode") ?? ""),
    title: String(data.get("title") ?? "").trim(),
    occursOn: String(data.get("occursOn") ?? "").trim(),
    occursTime: String(data.get("occursTime") ?? "").trim(),
    responsibleId: String(data.get("responsibleId") ?? ""),
    source: String(data.get("source") ?? "").trim(),
    notes: String(data.get("notes") ?? "").trim(),
  };
  const validation = validateRelevantDateForm(values);
  if (!validation.input)
    return { status: "error", message: validation.message, values };

  try {
    const actor = await getServerActor();
    const result = await createPrismaCaseRepository(
      actor.studyId,
      actor,
    ).addRelevantDate(
      values.caseId,
      {
        typeId: values.typeId,
        responsibleId: values.responsibleId,
        title: values.title,
        occursAt: validation.input.occursAt,
        source: values.source,
        notes: values.notes,
      },
      actor.id,
    );
    if (!result)
      return {
        status: "error",
        message: "El caso, tipo o responsable no está disponible.",
        values,
      };
    revalidatePath(`/casos/${result.internalCode}`);
    redirect(`/casos/${result.internalCode}`, RedirectType.replace);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    console.error("No fue posible registrar la fecha relevante.", error);
    return {
      status: "error",
      message:
        "No fue posible guardar la fecha. Revisa los datos e intenta nuevamente.",
      values,
    };
  }
}
