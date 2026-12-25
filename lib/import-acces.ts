import type { RoleUtilisateur, TypeCompte } from "@prisma/client";
import { peutAcceder } from "@/lib/permissions-shared";
import type { TypeImport } from "@/lib/import-csv";

export const IMPORTS_PAR_COMPTE: Record<TypeCompte, TypeImport[]> = {
  entreprise: ["clients", "articles"],
  association: ["membres"],
  particulier: ["contacts"],
};

export function peutImporter(type: TypeImport, typeCompte: TypeCompte, role: RoleUtilisateur): boolean {
  return IMPORTS_PAR_COMPTE[typeCompte].includes(type) && (type !== "membres" || peutAcceder(role, "membres"));
}
