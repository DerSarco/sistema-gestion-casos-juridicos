import { describe, expect, it, vi } from "vitest";
import { PrismaReportRepository } from "./prisma-report-repository";

const studyId = "10000000-0000-4000-8000-000000000001";
const actorId = "10000000-0000-4000-8000-000000000201";
const record = {
  id: "10000000-0000-4000-8000-000000000401",
  internalCode: "CASO-FICTICIO-001",
  lifecycleStatus: "ACTIVE" as const,
  createdAt: new Date("2026-11-01T00:00:00.000Z"),
  matter: { name: "Despido ficticio" },
  stage: { name: "Ingreso" },
  businessStatus: { name: "Ingresado" },
  participations: [
    {
      participantId: actorId,
      participant: { displayName: "Socio Ficticio A" },
    },
  ],
  relevantDates: [{ title: "Audiencia ficticia", occursAt: new Date("2026-12-01T12:00:00.000Z"), responsible: { displayName: "Socio Ficticio A" } }],
};

const draftingRecord = {
  ...record,
  id: "10000000-0000-4000-8000-000000000402",
  internalCode: "CASO-FICTICIO-002",
  stage: { name: "Redacción" },
};

function repository() {
  const findMany = vi.fn().mockResolvedValue([record]);
  const create = vi.fn().mockResolvedValue({});
  const database = {
    legalCase: { findMany },
    auditEvent: { create },
  } as unknown as ConstructorParameters<typeof PrismaReportRepository>[0];
  return {
    repository: new PrismaReportRepository(database, studyId),
    findMany,
    create,
  };
}

function lawyerRepository() {
  const findMany = vi.fn().mockResolvedValue([record]);
  const create = vi.fn().mockResolvedValue({});
  const database = {
    legalCase: { findMany },
    auditEvent: { create },
  } as unknown as ConstructorParameters<typeof PrismaReportRepository>[0];
  return {
    repository: new PrismaReportRepository(database, studyId, {
      id: actorId,
      role: "Abogado",
    }),
    findMany,
  };
}

describe("PrismaReportRepository", () => {
  it("calcula carga únicamente con casos del estudio", async () => {
    const context = repository();
    await expect(context.repository.summary()).resolves.toEqual(
      expect.objectContaining({
        totalCases: 1,
        activeCases: 1,
        unassignedCases: 0,
        casesWithoutUpcomingDate: 0,
        upcomingEvents: [expect.objectContaining({ caseCode: "CASO-FICTICIO-001", title: "Audiencia ficticia" })],
        workload: [
          expect.objectContaining({
            responsible: "Socio Ficticio A",
            activeCases: 1,
          }),
        ],
      }),
    );
    expect(context.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { studyId } }),
    );
  });

  it("aplica filtros coherentes y conserva opciones globales", async () => {
    const context = repository();
    const summary = await context.repository.summary({ stage: "Cierre" });
    expect(summary.totalCases).toBe(0);
    expect(summary.byStage).toEqual([]);
    expect(summary.filterOptions.stage).toEqual([{ value: "Ingreso", label: "Ingreso" }]);
  });

  it("audita la exportación sin guardar su contenido", async () => {
    const context = repository();
    const rows = await context.repository.exportRows(actorId);
    expect(rows[0]).not.toHaveProperty("clientName");
    expect(context.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        studyId,
        actorId,
        action: "CASE_REPORT_EXPORTED",
        protectedValue: { format: "CSV", rowCount: 1 },
      }),
    });
  });

  it("aplica a la exportación los mismos filtros del reporte visible", async () => {
    const context = repository();
    context.findMany.mockResolvedValue([record, draftingRecord]);
    const rows = await context.repository.exportRows(actorId, {
      stage: "Ingreso",
    });
    expect(rows.map((row) => row.internalCode)).toEqual([
      "CASO-FICTICIO-001",
    ]);
    expect(context.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        protectedValue: { format: "CSV", rowCount: 1 },
      }),
    });
  });

  it("limita la exportación del Abogado a su participación activa y su estudio", async () => {
    const context = lawyerRepository();
    await context.repository.exportRows(actorId);
    expect(context.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          studyId,
          participations: {
            some: { participantId: actorId, endedAt: null },
          },
        },
      }),
    );
  });
});
