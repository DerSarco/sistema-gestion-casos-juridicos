import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icons";
import { getServerActor, groupDemoProfilesByRole, isDemoProfileSwitcherEnabled, listDemoProfilesForStudy, logoutAction, switchDemoProfileAction } from "@/infrastructure/auth/server-actor";
import { isPartnerRole } from "@/modules/access/internal-role";

export async function AppShell({ active, children }: { active: "cases" | "clients" | "reports" | "users"; children: ReactNode }) {
  const actor = await getServerActor();
  const demoProfiles = isDemoProfileSwitcherEnabled() ? await listDemoProfilesForStudy(actor.studyId) : [];
  const demoProfileGroups = groupDemoProfilesByRole(demoProfiles);
  const returnTo = active === "clients" ? "/clientes" : active === "reports" ? "/reportes" : active === "users" ? "/usuarios" : "/casos";
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="sidebar-brand" href="/casos">
          <span className="brand-mark brand-mark-small" aria-hidden="true">§</span>
          <span><strong>Estudio Jurídico</strong><small>Gestión Legal</small></span>
        </Link>
        <nav aria-label="Navegación principal">
          <Link className={`nav-item ${active === "cases" ? "nav-item-active" : ""}`} href="/casos"><Icon name="folder" /> Casos</Link>
          <Link className={`nav-item ${active === "clients" ? "nav-item-active" : ""}`} href="/clientes"><Icon name="clients" /> Clientes</Link>
          <Link className={`nav-item ${active === "reports" ? "nav-item-active" : ""}`} href="/reportes"><Icon name="chart" /> Reportes</Link>
          {isPartnerRole(actor.role) && <Link className={`nav-item ${active === "users" ? "nav-item-active" : ""}`} href="/usuarios"><Icon name="clients" /> Usuarios</Link>}
        </nav>
        <form action={logoutAction}><button className="logout" type="submit"><Icon name="logout" /> Cerrar sesión</button></form>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <span>Gestión de Casos</span>
          <div className="topbar-actions">
            {isDemoProfileSwitcherEnabled() && demoProfiles.length > 0 && (
              <form className="demo-profile-switcher" action={switchDemoProfileAction}>
                <input type="hidden" name="returnTo" value={returnTo} />
                <span className="demo-study-name">{actor.studyName}</span>
                <label htmlFor="demo-role">Perfil</label>
                <select key={actor.id} id="demo-role" name="targetUserId" defaultValue={actor.id} aria-describedby="demo-profile-note">
                  {demoProfileGroups.map((group) => (
                    <optgroup key={group.role} label={group.role}>
                      {group.profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.displayName}</option>)}
                    </optgroup>
                  ))}
                </select>
                <button type="submit">Cambiar</button>
                <span id="demo-profile-note" className="sr-only">Función exclusiva del entorno de demostración</span>
              </form>
            )}
            <span className="user"><span className="avatar">{actor.displayName.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}</span><strong>{actor.displayName} · {actor.role}</strong></span>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
