import { AppShell } from "@/components/app-shell";
import { ClientForm } from "@/components/client-form";
import { connection } from "next/server";
import { getServerActor } from "@/infrastructure/auth/server-actor";
import { createPrismaClientRepository } from "@/infrastructure/prisma/prisma-client-repository";
import { createPrismaAuthorizationRepository } from "@/infrastructure/prisma/prisma-authorization-repository";
import { isPartnerRole } from "@/modules/access/internal-role";
import { isLawyerRole } from "@/modules/access/internal-role";
import { notFound, redirect } from "next/navigation";

export const instant = false;

export default async function NewClientPage({ searchParams }: { searchParams: Promise<{ cliente?: string }> }) {
  await connection();
  const { cliente } = await searchParams;
  const actor = await getServerActor();
  if (!cliente && isLawyerRole(actor.role)) redirect("/clientes");
  const client = cliente ? await createPrismaClientRepository(actor.studyId, actor).findById(cliente) : null;
  if (cliente && !client) notFound();
  const authorizationDocuments = client ? await createPrismaAuthorizationRepository(actor.studyId).listForClient(client.id) : [];
  return <AppShell active="clients"><ClientForm client={client ?? undefined} canManageLifecycle={isPartnerRole(actor.role)} authorizationDocuments={authorizationDocuments} /></AppShell>;
}
