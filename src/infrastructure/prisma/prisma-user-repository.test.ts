import { describe, expect, it, vi } from "vitest";
import { PrismaUserRepository } from "./prisma-user-repository";

const studyId = "10000000-0000-4000-8000-000000000001";
const actorId = "10000000-0000-4000-8000-000000000201";
const userId = "10000000-0000-4000-8000-000000000209";

function database() {
  const user = {
    findMany: vi.fn().mockResolvedValue([]),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn().mockResolvedValue({}),
  };
  const role = { findMany: vi.fn(), findFirst: vi.fn() };
  const auditEvent = { create: vi.fn().mockResolvedValue({}) };
  const context = { user, role, auditEvent } as Record<string, unknown>;
  const transaction = vi.fn(async (operation: (tx: typeof context) => unknown) =>
    operation(context),
  );
  return {
    value: {
      ...context,
      $transaction: transaction,
    } as unknown as ConstructorParameters<typeof PrismaUserRepository>[0],
    user,
    role,
    auditEvent,
  };
}

describe("PrismaUserRepository y credenciales", () => {
  it("crea una cuenta con hash individual y cambio obligatorio", async () => {
    const db = database();
    db.role.findFirst.mockResolvedValue({ id: "role-lawyer", name: "Abogado" });
    db.user.findFirst.mockResolvedValue(null);
    db.user.create.mockResolvedValue({
      id: userId,
      displayName: "Abogado Nuevo",
      accessIdentifier: "nuevo@example.test",
      status: "ACTIVE",
      mustChangePassword: true,
      role: { name: "Abogado" },
    });
    const repository = new PrismaUserRepository(db.value, studyId);
    const created = await repository.create(
      {
        displayName: "Abogado Nuevo",
        accessIdentifier: "nuevo@example.test",
        roleId: "role-lawyer",
        passwordHash: "scrypt$hash-ficticio",
      },
      actorId,
    );

    expect(created).toEqual(
      expect.objectContaining({
        credentialMode: "INDIVIDUAL",
        mustChangePassword: true,
      }),
    );
    expect(db.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          studyId,
          passwordHash: "scrypt$hash-ficticio",
          mustChangePassword: true,
        }),
      }),
    );
    expect(db.auditEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: "USER_CREATED",
        protectedValue: {
          role: "Abogado",
          credential: "TEMPORARY",
          mustChangePassword: true,
        },
      }),
    });
    expect(JSON.stringify(db.auditEvent.create.mock.calls)).not.toContain(
      "hash-ficticio",
    );
  });

  it("reinicia una cuenta no Socio del mismo estudio sin auditar el hash", async () => {
    const db = database();
    db.user.findFirst.mockResolvedValue({
      accessIdentifier: "abogado@example.test",
      role: { name: "Abogado" },
    });
    const repository = new PrismaUserRepository(db.value, studyId);
    await expect(
      repository.resetPassword(userId, "scrypt$nuevo-hash", actorId),
    ).resolves.toBe("abogado@example.test");
    expect(db.user.update).toHaveBeenCalledWith({
      where: { id_studyId: { id: userId, studyId } },
      data: {
        passwordHash: "scrypt$nuevo-hash",
        mustChangePassword: true,
      },
    });
    expect(db.auditEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: "USER_PASSWORD_RESET",
        protectedValue: {
          credential: "TEMPORARY",
          mustChangePassword: true,
        },
      }),
    });
    expect(JSON.stringify(db.auditEvent.create.mock.calls)).not.toContain(
      "nuevo-hash",
    );
  });

  it("rechaza reiniciar la contraseña de otro Socio", async () => {
    const db = database();
    db.user.findFirst.mockResolvedValue({
      accessIdentifier: "socio@example.test",
      role: { name: "Socio" },
    });
    const repository = new PrismaUserRepository(db.value, studyId);
    await expect(
      repository.resetPassword(userId, "scrypt$nuevo-hash", actorId),
    ).rejects.toThrow("otro Socio");
    expect(db.user.update).not.toHaveBeenCalled();
  });

  it("no modifica una cuenta fuera del estudio", async () => {
    const db = database();
    db.user.findFirst.mockResolvedValue(null);
    const repository = new PrismaUserRepository(db.value, studyId);
    await expect(
      repository.resetPassword("otro-estudio", "scrypt$nuevo-hash", actorId),
    ).resolves.toBeNull();
    expect(db.user.update).not.toHaveBeenCalled();
  });
});
