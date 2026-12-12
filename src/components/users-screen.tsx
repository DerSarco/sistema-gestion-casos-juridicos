"use client";

import { useActionState } from "react";
import { createUserAction, changeUserStatusAction, resetUserPasswordAction, type UserActionState } from "@/app/usuarios/actions";
import type { InternalRole, InternalUser } from "@/modules/users/domain/internal-user";
import { INTERNAL_ROLE } from "@/modules/access/internal-role";
import { PageHeading } from "./page-heading";

const initial: UserActionState = { status: "idle" };

function StatusForm({ user }: { user: InternalUser }) {
  const [state, action, pending] = useActionState(changeUserStatusAction, initial);
  return <form action={action} className="inline-action"><input type="hidden" name="userId" value={user.id} /><input type="hidden" name="target" value={user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE"} /><button className="button button-secondary" disabled={pending}>{user.status === "ACTIVE" ? "Desactivar" : "Reactivar"}</button>{state.message && <small className="field-error" role="alert">{state.message}</small>}</form>;
}

function TemporaryCredential({ state }: { state: UserActionState }) {
  if (!state.temporaryPassword || !state.credentialFor) return null;
  return <div className="temporary-credential" role="status">
    <strong>Copie esta credencial ahora</strong>
    <span>Usuario: <code>{state.credentialFor}</code></span>
    <span>Contraseña temporal: <code>{state.temporaryPassword}</code></span>
    <small>No volverá a mostrarse. El usuario deberá cambiarla en su primer ingreso.</small>
  </div>;
}

function ResetPasswordForm({ user }: { user: InternalUser }) {
  const [state, action, pending] = useActionState(resetUserPasswordAction, initial);
  return <div className="credential-action">
    <form action={action} className="inline-action">
      <input type="hidden" name="userId" value={user.id} />
      <button className="text-action" disabled={pending}>{pending ? "Reiniciando…" : "Reiniciar contraseña"}</button>
    </form>
    {state.message && !state.temporaryPassword && <small className={state.status === "error" ? "field-error" : "muted"} role="alert">{state.message}</small>}
    <TemporaryCredential state={state} />
  </div>;
}

export function UsersScreen({ users, roles, actorId }: { users: InternalUser[]; roles: InternalRole[]; actorId: string }) {
  const [state, action, pending] = useActionState(createUserAction, initial);
  return <>
    <PageHeading title="Usuarios internos" subtitle="Accesos y perfiles del estudio" />
    <section className="form-card user-create-card">
      <h2>Crear usuario</h2>
      <p className="section-copy">El sistema genera una contraseña temporal individual. Debe copiarse al crear la cuenta y el usuario tendrá que reemplazarla en su primer ingreso.</p>
      <form action={action} className="user-create-form">
        <label className="field"><span>Nombre</span><input name="displayName" required minLength={3} /></label>
        <label className="field"><span>Identificador de acceso</span><input name="accessIdentifier" type="email" required placeholder="usuario@ejemplo.cl" /></label>
        <label className="field"><span>Perfil</span><select name="roleId" required>{roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</select></label>
        <button className="button button-primary" disabled={pending}>{pending ? "Creando…" : "Crear usuario"}</button>
      </form>
      {state.message && <div className={state.status === "error" ? "error-summary" : "success-summary"} role="status">{state.message}</div>}
      <TemporaryCredential state={state} />
    </section>
    <section className="table-card"><div className="table-scroll"><table><thead><tr><th>Nombre</th><th>Identificador</th><th>Perfil</th><th>Estado</th><th>Acceso</th><th>Acciones</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td><strong>{user.displayName}</strong></td><td>{user.accessIdentifier}</td><td>{user.role}</td><td><span className={`status ${user.status === "ACTIVE" ? "status-activo" : "status-cerrado"}`}>{user.status === "ACTIVE" ? "Activo" : "Inactivo"}</span></td><td>{user.credentialMode === "DEMO" ? "Cuenta demo" : user.mustChangePassword ? "Cambio pendiente" : "Contraseña personal"}</td><td><div className="user-actions">{user.id === actorId ? <span>Sesión actual</span> : <StatusForm user={user} />}{user.role !== INTERNAL_ROLE.PARTNER && <ResetPasswordForm user={user} />}</div></td></tr>)}</tbody></table></div></section>
  </>;
}
