import type { PrismaClient } from "@/generated/prisma/client";
import { getPrismaClient } from "@/infrastructure/prisma/prisma-client";
import type { InternalRole, InternalUser } from "@/modules/users/domain/internal-user";
import { INTERNAL_ROLE, requireInternalRole } from "@/modules/access/internal-role";

type Database = Pick<PrismaClient, "user" | "role" | "auditEvent" | "$transaction">;

export class PrismaUserRepository {
  constructor(private readonly database: Database, private readonly studyId: string) {}

  async list(): Promise<InternalUser[]> {
    return this.database.user.findMany({
      where: { studyId: this.studyId },
      select: { id: true, displayName: true, accessIdentifier: true, status: true, passwordHash: true, mustChangePassword: true, role: { select: { name: true } } },
      orderBy: [{ status: "asc" }, { displayName: "asc" }],
    }).then((users) => users.map(({ passwordHash, ...user }) => ({ ...user, credentialMode: passwordHash ? "INDIVIDUAL" as const : "DEMO" as const, role: requireInternalRole(user.role.name) })));
  }

  async roles(): Promise<InternalRole[]> {
    const roles = await this.database.role.findMany({
      where: { studyId: this.studyId, active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
    return roles.map((role) => ({ ...role, name: requireInternalRole(role.name) }));
  }

  async create(input: { displayName: string; accessIdentifier: string; roleId: string; passwordHash: string }, actorId: string): Promise<InternalUser> {
    const role = await this.database.role.findFirst({ where: { id: input.roleId, studyId: this.studyId, active: true } });
    if (!role) throw new Error("El rol no está disponible para este estudio.");
    const canonicalRole = requireInternalRole(role.name);
    const existing = await this.database.user.findFirst({ where: { studyId: this.studyId, accessIdentifier: input.accessIdentifier } });
    if (existing) throw new Error("Ya existe un usuario con ese identificador.");
    const user = await this.database.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: { studyId: this.studyId, roleId: role.id, displayName: input.displayName, accessIdentifier: input.accessIdentifier, passwordHash: input.passwordHash, mustChangePassword: true },
        select: { id: true, displayName: true, accessIdentifier: true, status: true, mustChangePassword: true, role: { select: { name: true } } },
      });
      await tx.auditEvent.create({ data: { studyId: this.studyId, actorId, entityType: "USER", entityId: created.id, action: "USER_CREATED", protectedValue: { role: canonicalRole, credential: "TEMPORARY", mustChangePassword: true } } });
      return created;
    });
    return { ...user, credentialMode: "INDIVIDUAL", role: requireInternalRole(user.role.name) };
  }

  async resetPassword(userId: string, passwordHash: string, actorId: string): Promise<string | null> {
    const current = await this.database.user.findFirst({
      where: { id: userId, studyId: this.studyId },
      select: { accessIdentifier: true, role: { select: { name: true } } },
    });
    if (!current) return null;
    if (requireInternalRole(current.role.name) === INTERNAL_ROLE.PARTNER)
      throw new Error("La contraseña de otro Socio no puede reiniciarse desde este flujo.");
    await this.database.$transaction(async (tx) => {
      await tx.user.update({
        where: { id_studyId: { id: userId, studyId: this.studyId } },
        data: { passwordHash, mustChangePassword: true },
      });
      await tx.auditEvent.create({
        data: {
          studyId: this.studyId,
          actorId,
          entityType: "USER",
          entityId: userId,
          action: "USER_PASSWORD_RESET",
          protectedValue: { credential: "TEMPORARY", mustChangePassword: true },
        },
      });
    });
    return current.accessIdentifier;
  }

  async changeStatus(userId: string, status: "ACTIVE" | "INACTIVE", actorId: string): Promise<boolean> {
    if (userId === actorId) throw new Error("No puedes desactivar tu propia cuenta.");
    const current = await this.database.user.findFirst({ where: { id: userId, studyId: this.studyId } });
    if (!current) return false;
    await this.database.$transaction(async (tx) => {
      await tx.user.update({ where: { id_studyId: { id: userId, studyId: this.studyId } }, data: { status } });
      await tx.auditEvent.create({ data: { studyId: this.studyId, actorId, entityType: "USER", entityId: userId, action: status === "ACTIVE" ? "USER_REACTIVATED" : "USER_DEACTIVATED", protectedValue: { from: current.status, to: status } } });
    });
    return true;
  }
}

export function createPrismaUserRepository(studyId: string) {
  return new PrismaUserRepository(getPrismaClient(), studyId);
}
