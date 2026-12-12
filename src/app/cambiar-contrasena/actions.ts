"use server";

import { redirect, RedirectType } from "next/navigation";
import {
  completeRequiredPasswordChange,
  getServerActor,
} from "@/infrastructure/auth/server-actor";
import { passwordPolicyError } from "@/modules/access/password";

export type PasswordChangeState = {
  status: "idle" | "error";
  message?: string;
};

export async function changeRequiredPasswordAction(
  _previous: PasswordChangeState,
  data: FormData,
): Promise<PasswordChangeState> {
  const actor = await getServerActor({ allowPasswordChange: true });
  if (!actor.mustChangePassword) redirect("/casos", RedirectType.replace);
  const password = String(data.get("password") ?? "");
  const confirmation = String(data.get("confirmation") ?? "");
  const policyError = passwordPolicyError(password);
  if (policyError) return { status: "error", message: policyError };
  if (password !== confirmation)
    return { status: "error", message: "La confirmación no coincide con la nueva contraseña." };
  try {
    await completeRequiredPasswordChange(actor, password);
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "No fue posible actualizar la contraseña.",
    };
  }
  redirect("/casos", RedirectType.replace);
}
