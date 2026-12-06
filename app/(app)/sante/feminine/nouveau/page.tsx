import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createSuiviCycle } from "@/lib/actions/suivi-cycle";
import { SuiviCycleForm } from "@/components/sante/suivi-cycle-form";
import { withToast } from "@/lib/toast";

export default async function NouveauSuiviCyclePage() {
  const session = await requireSession();
  const t = await getTranslations("app.santeFeminine");

  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: session.tenantId },
    select: { santeFeminineActivee: true },
  });
  if (!tenant.santeFeminineActivee) {
    redirect(withToast("/sante", "Activez d'abord le suivi de santé féminine."));
  }

  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <SuiviCycleForm action={createSuiviCycle} />
    </div>
  );
}
