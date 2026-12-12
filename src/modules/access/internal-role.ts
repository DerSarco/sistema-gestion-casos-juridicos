export const INTERNAL_ROLE = {
  PARTNER: "Socio",
  LAWYER: "Abogado",
  ASSISTANT: "Asistente",
  PROCURATOR: "Procurador",
} as const;

export type InternalRoleName =
  (typeof INTERNAL_ROLE)[keyof typeof INTERNAL_ROLE];

export const INTERNAL_ROLES = Object.values(INTERNAL_ROLE) as readonly InternalRoleName[];

function roleKey(value: string): string {
  return value.normalize("NFKC").trim().toLocaleLowerCase("es-CL");
}

const rolesByKey = new Map(
  INTERNAL_ROLES.map((role) => [roleKey(role), role] as const),
);

export function parseInternalRole(value: unknown): InternalRoleName | null {
  if (typeof value !== "string") return null;
  return rolesByKey.get(roleKey(value)) ?? null;
}

export function requireInternalRole(value: unknown): InternalRoleName {
  const role = parseInternalRole(value);
  if (!role) throw new Error("El perfil interno no está reconocido.");
  return role;
}

export function isPartnerRole(role: InternalRoleName): boolean {
  return role === INTERNAL_ROLE.PARTNER;
}

export function isLawyerRole(role: InternalRoleName): boolean {
  return role === INTERNAL_ROLE.LAWYER;
}

export function canExportCaseReport(role: InternalRoleName): boolean {
  return isPartnerRole(role) || isLawyerRole(role);
}
