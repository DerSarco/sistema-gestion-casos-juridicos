"use server";

import { revalidatePath } from "next/cache";
import { getServerActor, requirePartner } from "@/infrastructure/auth/server-actor";
import { createPrismaUserRepository } from "@/infrastructure/prisma/prisma-user-repository";
import { normalizeAccessIdentifier } from "@/modules/access/access-identifier";
import { generateTemporaryPassword, hashPassword } from "@/modules/access/password";

export type UserActionState = { status: "idle" | "error" | "success"; message?: string; temporaryPassword?: string; credentialFor?: string };

export async function createUserAction(_previous: UserActionState, data: FormData): Promise<UserActionState> {
  try {
    const actor = await getServerActor();
    requirePartner(actor);
    const displayName = String(data.get("displayName") ?? "").trim();
    const accessIdentifier = normalizeAccessIdentifier(String(data.get("accessIdentifier") ?? ""));
    const roleId = String(data.get("roleId") ?? "");
    if (displayName.length < 3) return { status: "error", message: "Ingresa un nombre de al menos 3 caracteres." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(accessIdentifier)) return { status: "error", message: "Ingresa un identificador con formato de correo válido." };
    const temporaryPassword = generateTemporaryPassword();
    const passwordHash = await hashPassword(temporaryPassword);
    await createPrismaUserRepository(actor.studyId).create({ displayName, accessIdentifier, roleId, passwordHash }, actor.id);
    revalidatePath("/usuarios");
    return { status: "success", message: "Usuario interno creado correctamente.", temporaryPassword, credentialFor: accessIdentifier };
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "No fue posible crear el usuario." };
  }
}

export async function resetUserPasswordAction(_previous: UserActionState, data: FormData): Promise<UserActionState> {
  try {
    const actor = await getServerActor();
    requirePartner(actor);
    const userId = String(data.get("userId") ?? "");
    const temporaryPassword = generateTemporaryPassword();
    const passwordHash = await hashPassword(temporaryPassword);
    const credentialFor = await createPrismaUserRepository(actor.studyId).resetPassword(userId, passwordHash, actor.id);
    if (!credentialFor) return { status: "error", message: "El usuario no pertenece al estudio." };
    revalidatePath("/usuarios");
    return { status: "success", message: "Contraseña reiniciada correctamente.", temporaryPassword, credentialFor };
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "No fue posible reiniciar la contraseña." };
  }
}

export async function changeUserStatusAction(_previous: UserActionState, data: FormData): Promise<UserActionState> {
  try {
    const actor = await getServerActor();
    requirePartner(actor);
    const changed = await createPrismaUserRepository(actor.studyId).changeStatus(
      String(data.get("userId") ?? ""),
      data.get("target") === "ACTIVE" ? "ACTIVE" : "INACTIVE",
      actor.id,
    );
    if (!changed) return { status: "error", message: "El usuario no pertenece al estudio." };
    revalidatePath("/usuarios");
    return { status: "success" };
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "No fue posible cambiar el estado." };
  }
}
