"use client";

import { useActionState } from "react";
import {
  changeRequiredPasswordAction,
  type PasswordChangeState,
} from "@/app/cambiar-contrasena/actions";

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changeRequiredPasswordAction, {
    status: "idle",
  } as PasswordChangeState);
  return <form className="stack-lg" action={action} noValidate>
    {state.message && <div className="error-summary" role="alert"><strong>No se pudo continuar</strong><span>{state.message}</span></div>}
    <label className="field"><span>Nueva contraseña</span><input name="password" type="password" autoComplete="new-password" minLength={12} required /></label>
    <label className="field"><span>Confirmar nueva contraseña</span><input name="confirmation" type="password" autoComplete="new-password" minLength={12} required /></label>
    <p className="password-guidance">Utilice al menos 12 caracteres e incluya mayúsculas, minúsculas, un número y un símbolo.</p>
    <button className="button button-primary button-block" disabled={pending}>{pending ? "Actualizando…" : "Guardar nueva contraseña"}</button>
  </form>;
}
