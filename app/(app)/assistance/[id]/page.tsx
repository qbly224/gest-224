import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { repondreDemande, resoudreDemande } from "@/lib/actions/assistance";
import { ReponseForm } from "@/components/assistance/formulaires";
import { Fil, StatutDemande } from "@/components/assistance/fil";

export default async function DemandePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession({ comptable: true });
  const t = await getTranslations("app.assistance");
  const demande = await prisma.demandeAssistance.findFirst({
    where: { id, userId: session.userId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!demande) notFound();
  if (demande.reponseNonLue) {
    await prisma.demandeAssistance.update({
      where: { id },
      // Lire une réponse n'est pas une activité : la date affichée ne bouge pas.
      data: { reponseNonLue: false, updatedAt: demande.updatedAt },
    });
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/assistance" className="font-sans text-xs text-encre underline">{t("retour")}</Link>
        <h1 className="mt-2 break-words font-titre text-2xl text-encre">{demande.sujet}</h1>
        <div className="mt-2"><StatutDemande statut={demande.statut} /></div>
      </div>
      <Fil messages={demande.messages} auteur={t("vous")} />
      <ReponseForm action={repondreDemande.bind(null, id)} />
      {demande.statut !== "resolue" && (
        <form action={resoudreDemande.bind(null, id)}>
          <button type="submit" className="font-sans text-sm text-encre underline">{t("marquerResolue")}</button>
        </form>
      )}
    </div>
  );
}
