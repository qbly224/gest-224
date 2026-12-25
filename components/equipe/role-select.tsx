"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import type { TypeCompte } from "@prisma/client";
import { ROLES_INVITABLES } from "@/lib/permissions-shared";
import { changerRoleMembreEquipe } from "@/lib/actions/equipe";
import { selectClass } from "@/lib/ui";

export function RoleSelect({
  userId,
  roleActuel,
  typeCompte,
}: {
  userId: string;
  roleActuel: string;
  typeCompte: TypeCompte;
}) {
  const t = useTranslations("app.equipe");
  const formRef = useRef<HTMLFormElement>(null);
  const action = changerRoleMembreEquipe.bind(null, userId);

  return (
    <form ref={formRef} action={action}>
      <select
        name="role"
        defaultValue={roleActuel}
        onChange={() => formRef.current?.requestSubmit()}
        className={`${selectClass} py-1 text-xs`}
      >
        {ROLES_INVITABLES[typeCompte].map((r) => (
          <option key={r} value={r}>
            {t(`roles.${r}`)}
          </option>
        ))}
      </select>
    </form>
  );
}
