"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { paiementBloque } from "@/lib/paiement-guard";
import { trouverProfil, type Modele } from "@/lib/profils";
import { withToast } from "@/lib/toast";

export async function choisirProfil(formData: FormData): Promise<void> {
  const session = await requireSession();
  if (session.role !== "owner") {
    redirect("/tableau-de-bord");
  }

  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: session.tenantId },
    select: { typeCompte: true, regimeTva: true, plan: true, paiementValide: true },
  });
  const profil = trouverProfil(tenant.typeCompte, String(formData.get("profil") ?? ""));
  if (!profil) {
    redirect("/profil-espace");
  }

  const t = await getTranslations("app.profils");
  await prisma.tenant.update({ where: { id: session.tenantId }, data: { profil: profil.cle } });

  // Une case par profil ("modeles-<cle>") : on n'ajoute que les modèles du
  // profil retenu. Ce qui existe déjà sous le même nom n'est pas dupliqué.
  if (formData.get(`modeles-${profil.cle}`) === "on" && !paiementBloque(tenant)) {
    const nom = (m: Modele) => t(`modeles.${m.cle}`);

    if (tenant.typeCompte === "entreprise") {
      const existants = await prisma.article.findMany({
        where: { tenantId: session.tenantId, designation: { in: profil.modeles.map(nom) } },
        select: { designation: true },
      });
      const deja = new Set(existants.map((a) => a.designation));
      await prisma.article.createMany({
        data: profil.modeles
          .filter((m) => !deja.has(nom(m)))
          .map((m) => ({
            tenantId: session.tenantId,
            type: m.nature!,
            designation: nom(m),
            uniteMesure: t(`unites.${m.unite!}`),
            prixUnitaireHt: 0,
            tauxTva: tenant.regimeTva === "normal" ? 20 : null,
          })),
      });
    } else if (tenant.typeCompte === "association") {
      const annee = new Date().getFullYear();
      const existantes = await prisma.ligneBudget.findMany({
        where: { tenantId: session.tenantId, annee },
        select: { categorie: true, type: true },
      });
      const deja = new Set(existantes.map((l) => `${l.type}:${l.categorie}`));
      await prisma.ligneBudget.createMany({
        data: profil.modeles
          .filter((m) => !deja.has(`${m.sens}:${nom(m)}`))
          .map((m) => ({
            tenantId: session.tenantId,
            annee,
            categorie: nom(m),
            type: m.sens!,
            montantPrevu: 0,
          })),
      });
    } else {
      const existantes = await prisma.tache.findMany({
        where: { tenantId: session.tenantId, titre: { in: profil.modeles.map(nom) } },
        select: { titre: true },
      });
      const deja = new Set(existantes.map((tache) => tache.titre));
      await prisma.tache.createMany({
        data: profil.modeles
          .filter((m) => !deja.has(nom(m)))
          .map((m) => ({ tenantId: session.tenantId, titre: nom(m) })),
      });
    }
  }

  revalidatePath("/", "layout");
  redirect(withToast("/tableau-de-bord", t("enregistre")));
}
