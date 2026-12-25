import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TotpSection } from "@/components/securite/totp-section";

/** Double authentification pour les rôles qui n'ont pas accès aux réglages de l'espace. */
export default async function SecuritePage() {
  const session = await requireSession({ comptable: true });
  const t = await getTranslations("app.entreprise");
  const { totpEnabled } = await prisma.user.findUniqueOrThrow({
    where: { id: session.userId },
    select: { totpEnabled: true },
  });

  return (
    <div className="max-w-2xl">
      <h1 className="font-titre text-2xl text-encre">{t("totpTitre")}</h1>
      <p className="mt-1 font-sans text-sm text-encre/70">{t("totpDescription")}</p>
      <TotpSection totpEnabled={totpEnabled} />
    </div>
  );
}
