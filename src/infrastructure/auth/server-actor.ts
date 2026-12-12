import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getPrismaClient } from "@/infrastructure/prisma/prisma-client";
import {
  INTERNAL_ROLES,
  isPartnerRole,
  parseInternalRole,
  type InternalRoleName,
} from "@/modules/access/internal-role";
import { normalizeAccessIdentifier } from "@/modules/access/access-identifier";
import { hashPassword, verifyPassword } from "@/modules/access/password";

const COOKIE_NAME = "sgcj_session";
const SESSION_SECONDS = 60 * 60 * 8;
export type ServerActor = { id: string; studyId: string; studyName: string; role: InternalRoleName; displayName: string; mustChangePassword: boolean };
export type DemoProfileOption = { id: string; displayName: string; role: InternalRoleName };
export type DemoProfileGroup = { role: InternalRoleName; profiles: DemoProfileOption[] };
type DemoProfileRecord = { id: string; displayName: string; role: { name: string } };

export function isDemoProfileSwitcherEnabled(value = process.env.DEMO_PROFILE_SWITCHER_ENABLED): boolean {
  return value === "true";
}

export function toDemoProfileOption(user: DemoProfileRecord): DemoProfileOption | null {
  const role = parseInternalRole(user.role.name);
  return role ? { id: user.id, displayName: user.displayName, role } : null;
}

export function groupDemoProfilesByRole(profiles: DemoProfileOption[]): DemoProfileGroup[] {
  return INTERNAL_ROLES.flatMap((role) => {
    const matching = profiles.filter((profile) => profile.role === role);
    return matching.length > 0 ? [{ role, profiles: matching }] : [];
  });
}

export async function listDemoProfilesForStudy(studyId: string): Promise<DemoProfileOption[]> {
  if (!isDemoProfileSwitcherEnabled()) return [];
  const users = await getPrismaClient().user.findMany({
    where: { studyId, status: "ACTIVE", passwordHash: null, mustChangePassword: false, study: { active: true }, role: { active: true } },
    orderBy: [{ role: { name: "asc" } }, { displayName: "asc" }],
    select: { id: true, displayName: true, role: { select: { name: true } } },
  });
  return users.flatMap((user) => {
    const profile = toDemoProfileOption(user);
    return profile ? [profile] : [];
  });
}

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET debe configurarse fuera del repositorio y contener al menos 32 caracteres.");
  return value;
}
function signature(payload: string): string { return createHmac("sha256", secret()).update(payload).digest("base64url"); }
export function createSessionValue(userId: string, studyId: string, now = Date.now()): string {
  const payload = Buffer.from(JSON.stringify({ userId, studyId, expiresAt: now + SESSION_SECONDS * 1000 })).toString("base64url");
  return `${payload}.${signature(payload)}`;
}
export function verifySessionValue(value: string, now = Date.now()): { userId: string; studyId: string } | null {
  const [payload, supplied] = value.split(".");
  if (!payload || !supplied) return null;
  const expected = signature(payload); const left = Buffer.from(supplied); const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString()) as { userId: string; studyId: string; expiresAt: number };
    return parsed.expiresAt > now && parsed.userId && parsed.studyId ? parsed : null;
  } catch { return null; }
}
export async function startSession(userId: string, studyId: string): Promise<void> {
  (await cookies()).set(COOKIE_NAME, createSessionValue(userId, studyId), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_SECONDS });
}
export async function endSession(): Promise<void> { (await cookies()).delete(COOKIE_NAME); }
export async function getOptionalServerActor(options: { allowPasswordChange?: boolean } = {}): Promise<ServerActor | null> {
  await connection();
  const raw = (await cookies()).get(COOKIE_NAME)?.value; if (!raw) return null;
  const session = verifySessionValue(raw); if (!session) return null;
  const user = await getPrismaClient().user.findFirst({ where: { id: session.userId, studyId: session.studyId, status: "ACTIVE", study: { active: true }, role: { active: true } }, select: { id: true, studyId: true, displayName: true, mustChangePassword: true, study: { select: { name: true } }, role: { select: { name: true } } } });
  if (!user) return null;
  if (user.mustChangePassword && !options.allowPasswordChange) return null;
  const role = parseInternalRole(user.role.name);
  return role ? { id: user.id, studyId: user.studyId, studyName: user.study.name, displayName: user.displayName, role, mustChangePassword: user.mustChangePassword } : null;
}
export async function getServerActor(options: { allowPasswordChange?: boolean } = {}): Promise<ServerActor> {
  const actor = await getOptionalServerActor({ allowPasswordChange: true });
  if (!actor) redirect("/");
  if (actor.mustChangePassword && !options.allowPasswordChange) redirect("/cambiar-contrasena");
  return actor;
}
export function requirePartner(actor: ServerActor): void { if (!isPartnerRole(actor.role)) throw new Error("Esta acción requiere el perfil Socio."); }
export function requireSelfAssignment(actor: ServerActor, responsibleId: string, participantIds: string[]): void {
  if (!isPartnerRole(actor.role) && (responsibleId !== actor.id || participantIds.length > 0)) throw new Error("Solo un Socio puede distribuir el caso a otras personas.");
}
export async function loginWithInternalAccount(identifier: string, password: string): Promise<ServerActor | null> {
  const user = await getPrismaClient().user.findUnique({ where: { accessIdentifier: normalizeAccessIdentifier(identifier), status: "ACTIVE", study: { active: true }, role: { active: true } }, select: { id: true, studyId: true, displayName: true, passwordHash: true, mustChangePassword: true, study: { select: { name: true } }, role: { select: { name: true } } } });
  if (!user) return null;
  if (user.passwordHash) {
    if (!(await verifyPassword(password, user.passwordHash))) return null;
  } else {
    const expectedPassword = process.env.DEMO_LOGIN_PASSWORD;
    if (!expectedPassword) throw new Error("DEMO_LOGIN_PASSWORD debe configurarse fuera del repositorio.");
    const left = Buffer.from(password); const right = Buffer.from(expectedPassword);
    if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  }
  const role = parseInternalRole(user.role.name);
  if (!role) return null;
  await startSession(user.id, user.studyId);
  return { id: user.id, studyId: user.studyId, studyName: user.study.name, displayName: user.displayName, role, mustChangePassword: user.mustChangePassword };
}
export async function completeRequiredPasswordChange(actor: ServerActor, newPassword: string): Promise<void> {
  const database = getPrismaClient();
  const user = await database.user.findFirst({
    where: { id: actor.id, studyId: actor.studyId, status: "ACTIVE" },
    select: { passwordHash: true, mustChangePassword: true },
  });
  if (!user?.passwordHash || !user.mustChangePassword)
    throw new Error("La cuenta no posee un cambio de contraseña pendiente.");
  if (await verifyPassword(newPassword, user.passwordHash))
    throw new Error("La nueva contraseña debe ser distinta de la temporal.");
  const passwordHash = await hashPassword(newPassword);
  await database.$transaction([
    database.user.update({
      where: { id_studyId: { id: actor.id, studyId: actor.studyId } },
      data: { passwordHash, mustChangePassword: false },
    }),
    database.auditEvent.create({
      data: {
        studyId: actor.studyId,
        actorId: actor.id,
        entityType: "USER",
        entityId: actor.id,
        action: "USER_PASSWORD_CHANGED",
        protectedValue: { mustChangePassword: false },
      },
    }),
  ]);
  await startSession(actor.id, actor.studyId);
}
export async function logoutAction(): Promise<void> { "use server"; await endSession(); redirect("/"); }
export async function switchDemoProfileAction(data: FormData): Promise<void> {
  "use server";
  if (!isDemoProfileSwitcherEnabled()) throw new Error("El cambio rápido de perfil no está habilitado.");
  const actor = await getServerActor();
  const targetUserId = String(data.get("targetUserId") ?? "");
  if (!targetUserId) throw new Error("La cuenta de demostración no es válida.");
  const target = await getPrismaClient().user.findFirst({
    where: {
      id: targetUserId,
      studyId: actor.studyId,
      status: "ACTIVE",
      passwordHash: null,
      mustChangePassword: false,
      study: { active: true },
      role: { active: true },
    },
    select: { id: true, studyId: true },
  });
  if (!target) throw new Error("La cuenta ficticia seleccionada no está disponible para este estudio.");
  await startSession(target.id, target.studyId);
  const requestedPath = String(data.get("returnTo") ?? "");
  const returnTo = /^\/(casos|clientes|reportes|usuarios)(\/|$)/.test(requestedPath) ? requestedPath : "/casos";
  redirect(returnTo);
}
