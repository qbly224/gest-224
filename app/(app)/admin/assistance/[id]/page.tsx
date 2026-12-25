import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requirePlatformAdmin } from "@/lib/auth-admin";
import { prisma } from "@/lib/prisma";
import { repondreEquipe, resoudreEquipe } from "@/lib/actions/assistance";
import { ReponseForm } from "@/components/assistance/formulaires";
import { Fil, StatutDemande } from "@/components/assistance/fil";

export default async function AdminDemandePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requirePlatformAdmin();
  const t = await getTranslations("app.assistance");
  const tRoles = await getTranslations("app.equipe.roles");
  const demande = await prisma.demandeAssistance.findUnique({
    where: { id },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
      tenant: { select: { raisonSociale: true, typeCompte: true, plan: true } },
      user: { select: { prenom: true, nom: true, email: true, role: true } },
    },
  });
  if (!demande) notFound();
  const auteur = `${demande.user.prenom} ${demande.user.nom}`;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/admin/assistance" className="font-sans text-xs text-encre underline">{t("retour")}</Link>
        <h1 className="mt-2 break-words font-titre text-2xl text-encre">{demande.sujet}</h1>
        <p className="mt-1 font-sans text-sm text-encre/70">
          {auteur} ({demande.user.email}, {tRoles(demande.user.role)}) · {demande.tenant.raisonSociale},{" "}
          {demande.tenant.typeCompte}, {demande.tenant.plan}
        </p>
        <div className="mt-2"><StatutDemande statut={demande.statut} /></div>
      </div>
      <Fil messages={demande.messages} auteur={auteur} />
      <ReponseForm action={repondreEquipe.bind(null, id)} />
      {demande.statut !== "resolue" && (
        <form action={resoudreEquipe.bind(null, id)}>
          <button type="submit" className="font-sans text-sm text-encre underline">{t("marquerResolue")}</button>
        </form>
      )}
    </div>
  );
}
