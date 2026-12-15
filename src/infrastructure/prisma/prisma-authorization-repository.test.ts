import { describe, expect, it, vi } from "vitest";
import { PrismaAuthorizationRepository } from "./prisma-authorization-repository";

describe("PrismaAuthorizationRepository", () => {
  it("numera documentos sucesivos sin sobrescribir los anteriores", async () => {
    const records: Array<Record<string, unknown>> = [];
    const authorizationDocument = {
      findFirst: vi.fn(async ({ orderBy }: { orderBy?: unknown }) => {
        if (!orderBy || records.length === 0) return null;
        return { versionNumber: records.length };
      }),
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const record = {
          id: `document-${records.length + 1}`,
          clientId: data.clientId,
          folio: data.folio,
          templateVersion: data.templateVersion,
          versionNumber: data.versionNumber,
          status: "PENDING_SIGNATURE",
          deliveredAt: null,
          signedAt: null,
          revokedAt: null,
          archiveReference: null,
          createdAt: new Date(`2026-12-14T1${records.length}:00:00.000Z`),
        };
        records.push(record);
        return record;
      }),
    };
    const database = {
      client: {
        findFirst: vi.fn(async () => ({
          displayName: "Cliente Ficticio",
          rutNormalized: "11111111-1",
          phone: "+56900000000",
          email: "cliente@example.test",
        })),
      },
      study: { findFirst: vi.fn(async () => ({ name: "Estudio Ficticio" })) },
      authorizationDocument,
      auditEvent: { create: vi.fn() },
      $transaction: vi.fn(async (callback: (transaction: unknown) => unknown) =>
        callback({
          authorizationDocument,
          auditEvent: { create: vi.fn() },
        }),
      ),
    };
    const repository = new PrismaAuthorizationRepository(database as never, "study-1");

    const generated = [
      await repository.generate("client-1", "user-1"),
      await repository.generate("client-1", "user-1"),
      await repository.generate("client-1", "user-1"),
    ];

    expect(generated.map((item) => item?.documentVersion)).toEqual([
      "1.0",
      "1.1",
      "1.2",
    ]);
    expect(records).toHaveLength(3);
  });
});
