import { redirect } from "next/navigation";
import { ChangePasswordForm } from "@/components/change-password-form";
import {
  getServerActor,
  logoutAction,
} from "@/infrastructure/auth/server-actor";

export const instant = false;

export default async function ChangePasswordPage() {
  const actor = await getServerActor({ allowPasswordChange: true });
  if (!actor.mustChangePassword) redirect("/casos");
  return <main className="login-page">
    <section className="login-card password-change-card" aria-labelledby="password-change-title">
      <div className="brand-mark" aria-hidden="true">§</div>
      <p className="eyebrow">Primer ingreso</p>
      <h1 id="password-change-title">Cree su contraseña personal</h1>
      <p className="muted">{actor.displayName}, la contraseña temporal debe reemplazarse antes de acceder al sistema.</p>
      <ChangePasswordForm />
      <form action={logoutAction}><button className="text-action" type="submit">Cerrar sesión</button></form>
    </section>
  </main>;
}
