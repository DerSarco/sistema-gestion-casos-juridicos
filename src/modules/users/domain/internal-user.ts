import type { InternalRoleName } from "@/modules/access/internal-role";

export type InternalUser = {
  id: string;
  displayName: string;
  accessIdentifier: string;
  role: InternalRoleName;
  status: "ACTIVE" | "INACTIVE";
};

export type InternalRole = { id: string; name: InternalRoleName };
