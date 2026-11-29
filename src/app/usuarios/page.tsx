import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { UsersScreen } from "@/components/users-screen";
import { getServerActor } from "@/infrastructure/auth/server-actor";
import { createPrismaUserRepository } from "@/infrastructure/prisma/prisma-user-repository";
import { isPartnerRole } from "@/modules/access/internal-role";

export const instant = false;

export default async function UsersPage() {
  const actor = await getServerActor();
  if (!isPartnerRole(actor.role)) redirect("/casos");
  const repository = createPrismaUserRepository(actor.studyId);
  const [users, roles] = await Promise.all([repository.list(), repository.roles()]);
  return <AppShell active="users"><UsersScreen users={users} roles={roles} actorId={actor.id} /></AppShell>;
}
