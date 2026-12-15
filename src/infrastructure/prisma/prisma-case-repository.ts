import { CatalogType, type PrismaClient } from "@/generated/prisma/client";
import { getPrismaClient } from "@/infrastructure/prisma/prisma-client";
import { validateLaborFields } from "@/modules/cases/domain/persistent-case";
import type {
  CaseLifecycle,
  PersistentCase,
  PersistentCaseInput,
} from "@/modules/cases/domain/persistent-case";
import { isLawyerRole, type InternalRoleName } from "@/modules/access/internal-role";
import { parseChileDateTime } from "@/lib/chile-date-time";

type Database = Pick<
  PrismaClient,
  | "legalCase"
  | "client"
  | "catalogValue"
  | "user"
  | "auditEvent"
  | "$transaction"
>;

const includeCase = {
  client: { select: { displayName: true } },
  matter: { select: { name: true, code: true } },
  stage: { select: { name: true } },
  participations: {
    where: { endedAt: null },
    include: {
      participant: { select: { displayName: true } },
      role: { select: { name: true } },
    },
  },
  laborData: true,
  relevantDates: {
    include: {
      type: { select: { name: true } },
      responsible: { select: { displayName: true } },
    },
    orderBy: { occursAt: "asc" },
  },
  auditEvents: {
    include: { actor: { select: { displayName: true } } },
    orderBy: { occurredAt: "desc" },
  },
} as const;

type CaseRecord = Awaited<ReturnType<PrismaCaseRepository["findRecord"]>>;

export class PrismaCaseRepository {
  constructor(
    private readonly database: Database,
    private readonly studyId: string,
    private readonly viewer?: { id: string; role: InternalRoleName },
  ) {}

  private visibility() {
    return this.viewer && isLawyerRole(this.viewer.role)
      ? { participations: { some: { participantId: this.viewer.id, endedAt: null } } }
      : {};
  }

  async findRecord(idOrCode: string) {
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        idOrCode,
      );
    return this.database.legalCase.findFirst({
      where: {
        studyId: this.studyId,
        ...this.visibility(),
        ...(isUuid ? { id: idOrCode } : { internalCode: idOrCode }),
      },
      include: includeCase,
    });
  }

  private map(record: NonNullable<CaseRecord>): PersistentCase {
    const primary = record.participations.find((item) => item.primary);
    return {
      id: record.id,
      internalCode: record.internalCode,
      clientId: record.clientId,
      clientName: record.client.displayName,
      matterId: record.matterId,
      matter: record.matter.name,
      matterCode: record.matter.code,
      stageId: record.stageId,
      stage: record.stage.name,
      title: record.title,
      lifecycleStatus: record.lifecycleStatus,
      responsibleId: primary?.participantId ?? "",
      responsible: primary?.participant.displayName ?? "Sin responsable",
      participants: record.participations
        .filter((item) => !item.primary)
        .map((item) => ({
          id: item.participantId,
          name: item.participant.displayName,
          role: item.role.name,
        })),
      relevantDates: record.relevantDates.map((item) => ({
        id: item.id,
        type: item.type.name,
        title: item.title,
        occursAt: item.occursAt.toISOString(),
        responsible: item.responsible.displayName,
        source: item.source,
        notes: item.notes,
      })),
      history: record.auditEvents.map((item) => ({
        id: item.id,
        action: item.action,
        actor: item.actor?.displayName ?? "Sistema",
        reason: item.reason,
        occurredAt: item.occurredAt.toISOString(),
        protectedValue:
          item.protectedValue && typeof item.protectedValue === "object"
            ? (item.protectedValue as Record<string, unknown>)
            : null,
      })),
      court: record.court,
      rit: record.rit,
      judicialRole: record.judicialRole,
      notes: record.notes,
      employerOrCounterparty: record.laborData?.employerOrCounterparty ?? null,
      employmentStartDate:
        record.laborData?.employmentStartDate?.toISOString().slice(0, 10) ??
        null,
      dismissalDate:
        record.laborData?.dismissalDate?.toISOString().slice(0, 10) ?? null,
      collectiveOrganization: record.laborData?.collectiveOrganization ?? null,
      collectiveActionType: record.laborData?.collectiveActionType ?? null,
      severanceDetails: record.laborData?.severanceDetails ?? null,
      amount: record.laborData?.amount?.toString() ?? null,
      lifecycleReason: record.lifecycleReason,
      createdAt: record.createdAt.toISOString(),
      updatedAt: record.updatedAt.toISOString(),
    };
  }

  async list(): Promise<PersistentCase[]> {
    const records = await this.database.legalCase.findMany({
      where: { studyId: this.studyId, ...this.visibility() },
      include: includeCase,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    });
    return records.map((record) => this.map(record));
  }

  async findByIdOrCode(idOrCode: string): Promise<PersistentCase | null> {
    const record = await this.findRecord(idOrCode);
    return record ? this.map(record) : null;
  }

  async formOptions() {
    const [clients, catalogs, users] = await Promise.all([
      this.database.client.findMany({
        where: {
          studyId: this.studyId,
          status: "ACTIVE",
          ...(this.viewer && isLawyerRole(this.viewer.role)
            ? {
                cases: {
                  some: {
                    participations: {
                      some: {
                        participantId: this.viewer.id,
                        endedAt: null,
                      },
                    },
                  },
                },
              }
            : {}),
        },
        select: { id: true, displayName: true },
        orderBy: { displayName: "asc" },
      }),
      this.database.catalogValue.findMany({
        where: {
          studyId: this.studyId,
          active: true,
          type: {
            in: [CatalogType.MATTER, CatalogType.STAGE, CatalogType.DATE_TYPE],
          },
        },
        select: { id: true, type: true, name: true, code: true },
        orderBy: { sortOrder: "asc" },
      }),
      this.database.user.findMany({
        where: { studyId: this.studyId, status: "ACTIVE" },
        select: { id: true, displayName: true },
        orderBy: { displayName: "asc" },
      }),
    ]);
    return {
      clients,
      matters: catalogs.filter((item) => item.type === CatalogType.MATTER),
      stages: catalogs.filter((item) => item.type === CatalogType.STAGE),
      users,
      dateTypes: catalogs.filter((item) => item.type === CatalogType.DATE_TYPE),
    };
  }

  async addRelevantDate(
    caseId: string,
    input: {
      typeId: string;
      responsibleId: string;
      title: string;
      occursAt: string;
      source: string;
      notes: string;
    },
    actorId: string,
  ): Promise<PersistentCase | null> {
    const current = await this.findByIdOrCode(caseId);
    if (!current) return null;
    const [type, responsible] = await Promise.all([
      this.database.catalogValue.findFirst({
        where: {
          id: input.typeId,
          studyId: this.studyId,
          type: CatalogType.DATE_TYPE,
          active: true,
        },
      }),
      this.database.user.findFirst({
        where: {
          id: input.responsibleId,
          studyId: this.studyId,
          status: "ACTIVE",
        },
      }),
    ]);
    if (!type || !responsible) return null;
    if (type.code === "MANUAL_EXPIRY" && input.source.length < 3)
      throw new Error("La caducidad manual requiere indicar su fuente.");
    await this.database.$transaction(async (tx) => {
      const date = await tx.relevantDate.create({
        data: {
          studyId: this.studyId,
          caseId: current.id,
          typeId: type.id,
          responsibleId: responsible.id,
          title: input.title,
          occursAt: parseChileDateTime(input.occursAt),
          timezone: "America/Santiago",
          source: input.source || null,
          notes: input.notes || null,
        },
      });
      await tx.auditEvent.create({
        data: {
          studyId: this.studyId,
          caseId: current.id,
          actorId,
          entityType: "RELEVANT_DATE",
          entityId: date.id,
          action: "RELEVANT_DATE_CREATED",
          protectedValue: { typeId: type.id, occursAt: input.occursAt },
        },
      });
    });
    return this.findByIdOrCode(current.id);
  }

  async save(
    id: string | null,
    input: PersistentCaseInput,
    actorId: string,
  ): Promise<PersistentCase> {
    const previous = id ? await this.findByIdOrCode(id) : null;
    const options = await this.formOptions();
    if (!options.clients.some((item) => item.id === input.clientId))
      throw new Error("El cliente no está activo o no pertenece al estudio.");
    const matter = options.matters.find((item) => item.id === input.matterId);
    if (!matter || !options.stages.some((item) => item.id === input.stageId))
      throw new Error("La materia o etapa no pertenece al estudio.");
    if (!options.users.some((item) => item.id === input.responsibleId))
      throw new Error("El responsable no pertenece al estudio.");
    if (
      input.participantIds.some(
        (participantId) =>
          participantId === input.responsibleId ||
          !options.users.some((item) => item.id === participantId),
      )
    )
      throw new Error(
        "Los participantes deben ser usuarios activos del mismo estudio y distintos del responsable.",
      );
    const laborErrors = validateLaborFields(input, matter.code);
    const firstLaborError = Object.values(laborErrors)[0];
    if (firstLaborError) throw new Error(firstLaborError);

    const record = await this.database.$transaction(async (tx) => {
      const defaults = await Promise.all([
        tx.catalogValue.findFirstOrThrow({
          where: {
            studyId: this.studyId,
            type: CatalogType.CASE_NATURE,
            code: "INDIVIDUAL",
          },
        }),
        tx.catalogValue.findFirstOrThrow({
          where: {
            studyId: this.studyId,
            type: CatalogType.PARTICIPATION_ROLE,
            code: "SUPPORT",
          },
        }),
        tx.catalogValue.findFirstOrThrow({
          where: {
            studyId: this.studyId,
            type: CatalogType.CASE_STATUS,
            code: "ENTERED",
          },
        }),
        tx.catalogValue.findFirstOrThrow({
          where: {
            studyId: this.studyId,
            type: CatalogType.PARTICIPATION_ROLE,
            code: "PRIMARY",
          },
        }),
      ]);
      const common = {
        clientId: input.clientId,
        matterId: input.matterId,
        stageId: input.stageId,
        title: input.title,
        court: input.court || null,
        rit: input.rit || null,
        judicialRole: input.judicialRole || null,
        notes: input.notes || null,
      };
      const legalCase = id
        ? await tx.legalCase.update({
            where: { id_studyId: { id, studyId: this.studyId } },
            data: common,
          })
        : await tx.legalCase.create({
            data: {
              ...common,
              studyId: this.studyId,
              natureId: defaults[0].id,
              statusId: defaults[2].id,
              lifecycleStatus: "ACTIVE",
              internalCode: `CASO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
            },
          });
      await tx.laborCaseData.upsert({
        where: {
          caseId_studyId: { caseId: legalCase.id, studyId: this.studyId },
        },
        create: {
          studyId: this.studyId,
          caseId: legalCase.id,
          employerOrCounterparty: input.employerOrCounterparty || null,
          employmentStartDate: input.employmentStartDate
            ? new Date(`${input.employmentStartDate}T00:00:00.000Z`)
            : null,
          dismissalDate: input.dismissalDate
            ? new Date(`${input.dismissalDate}T00:00:00.000Z`)
            : null,
          collectiveOrganization: input.collectiveOrganization || null,
          collectiveActionType: input.collectiveActionType || null,
          severanceDetails: input.severanceDetails || null,
          amount: input.amount ? input.amount.replace(",", ".") : null,
        },
        update: {
          employerOrCounterparty: input.employerOrCounterparty || null,
          employmentStartDate: input.employmentStartDate
            ? new Date(`${input.employmentStartDate}T00:00:00.000Z`)
            : null,
          dismissalDate: input.dismissalDate
            ? new Date(`${input.dismissalDate}T00:00:00.000Z`)
            : null,
          collectiveOrganization: input.collectiveOrganization || null,
          collectiveActionType: input.collectiveActionType || null,
          severanceDetails: input.severanceDetails || null,
          amount: input.amount ? input.amount.replace(",", ".") : null,
        },
      });
      await tx.caseParticipation.updateMany({
        where: {
          caseId: legalCase.id,
          studyId: this.studyId,
          endedAt: null,
        },
        data: {
          endedAt: new Date(),
          reason: "Cambio de responsable principal",
        },
      });
      await tx.caseParticipation.create({
        data: {
          studyId: this.studyId,
          caseId: legalCase.id,
          participantId: input.responsibleId,
          roleId: defaults[3].id,
          assignedById: actorId,
          primary: true,
        },
      });
      if (input.participantIds.length) {
        await tx.caseParticipation.createMany({
          data: input.participantIds.map((participantId) => ({
            studyId: this.studyId,
            caseId: legalCase.id,
            participantId,
            roleId: defaults[1].id,
            assignedById: actorId,
            primary: false,
          })),
        });
      }
      await tx.auditEvent.create({
        data: {
          studyId: this.studyId,
          caseId: legalCase.id,
          actorId,
          entityType: "LEGAL_CASE",
          entityId: legalCase.id,
          action: id ? "CASE_UPDATED" : "CASE_CREATED",
          protectedValue: { lifecycleStatus: legalCase.lifecycleStatus },
        },
      });
      const previousParticipants =
        previous?.participants.map((item) => item.id).sort() ?? [];
      const nextParticipants = [...input.participantIds].sort();
      if (
        previous &&
        (previous.responsibleId !== input.responsibleId ||
          previousParticipants.join(",") !== nextParticipants.join(","))
      ) {
        await tx.auditEvent.create({
          data: {
            studyId: this.studyId,
            caseId: legalCase.id,
            actorId,
            entityType: "CASE_PARTICIPATION",
            entityId: legalCase.id,
            action: "CASE_ASSIGNMENT_CHANGED",
            protectedValue: {
              previousResponsibleId: previous.responsibleId,
              nextResponsibleId: input.responsibleId,
              previousParticipantCount: previousParticipants.length,
              nextParticipantCount: nextParticipants.length,
            },
          },
        });
      }
      return legalCase;
    });
    const result = await this.findByIdOrCode(record.id);
    if (!result) throw new Error("No fue posible recuperar el caso guardado.");
    return result;
  }

  async changeLifecycle(
    id: string,
    target: CaseLifecycle,
    reason: string,
    actorId: string,
  ): Promise<PersistentCase | null> {
    const current = await this.findByIdOrCode(id);
    if (!current) return null;
    await this.database.$transaction(async (tx) => {
      await tx.legalCase.update({
        where: { id_studyId: { id: current.id, studyId: this.studyId } },
        data: {
          lifecycleStatus: target,
          lifecycleChangedAt: new Date(),
          lifecycleChangedById: actorId,
          lifecycleReason: reason,
        },
      });
      await tx.auditEvent.create({
        data: {
          studyId: this.studyId,
          caseId: current.id,
          actorId,
          entityType: "LEGAL_CASE",
          entityId: current.id,
          action: target === "ARCHIVED" ? "CASE_ARCHIVED" : "CASE_REACTIVATED",
          reason,
          protectedValue: { from: current.lifecycleStatus, to: target },
        },
      });
    });
    return this.findByIdOrCode(current.id);
  }

  async changeStage(
    id: string,
    stageId: string,
    reason: string,
    actorId: string,
  ): Promise<PersistentCase | null> {
    const current = await this.findByIdOrCode(id);
    const stage = await this.database.catalogValue.findFirst({
      where: {
        id: stageId,
        studyId: this.studyId,
        type: CatalogType.STAGE,
        active: true,
      },
    });
    if (!current || !stage) return null;
    await this.database.$transaction(async (tx) => {
      await tx.legalCase.update({
        where: { id_studyId: { id: current.id, studyId: this.studyId } },
        data: { stageId },
      });
      await tx.auditEvent.create({
        data: {
          studyId: this.studyId,
          caseId: current.id,
          actorId,
          entityType: "LEGAL_CASE",
          entityId: current.id,
          action: "CASE_STAGE_CHANGED",
          reason: reason || null,
          protectedValue: {
            fromStageId: current.stageId,
            fromStageName: current.stage,
            toStageId: stageId,
            toStageName: stage.name,
          },
        },
      });
    });
    return this.findByIdOrCode(current.id);
  }
}

export function createPrismaCaseRepository(studyId: string, viewer?: { id: string; role: InternalRoleName }) {
  return new PrismaCaseRepository(getPrismaClient(), studyId, viewer);
}
