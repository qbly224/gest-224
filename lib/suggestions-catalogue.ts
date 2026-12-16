import "server-only";
import { prisma } from "@/lib/prisma";

// Un article tout juste créé n'a logiquement pas encore été vendu : on ne le
// signale comme "jamais vendu" qu'après ce délai, pour éviter un faux
// positif sur un article ajouté la veille.
const JOURS_ARTICLE_RECENT = 30;
// Fenêtre glissante utilisée pour désigner le best-seller du moment.
const MOIS_FENETRE_BEST_SELLER = 6;

export type MeilleurArticle = { designation: string; totalHt: number };

export type SuggestionsCatalogue = {
  nbArticlesJamaisVendus: number;
  meilleurArticle: MeilleurArticle | null;
};

/**
 * Deux signaux calculés à partir des lignes de factures déjà en base (pas
 * de nouvelle table) : les articles actifs qui n'ont jamais figuré sur une
 * facture, et l'article qui a généré le plus de chiffre d'affaires HT sur
 * les derniers mois - seules les factures hors brouillon/annulées comptent
 * comme une vente réelle.
 */
export async function calculerSuggestionsCatalogue(tenantId: string): Promise<SuggestionsCatalogue> {
  const maintenant = new Date();
  const seuilArticleRecent = new Date(maintenant);
  seuilArticleRecent.setDate(seuilArticleRecent.getDate() - JOURS_ARTICLE_RECENT);
  const seuilFenetre = new Date(maintenant);
  seuilFenetre.setMonth(seuilFenetre.getMonth() - MOIS_FENETRE_BEST_SELLER);

  const statutsExclus: ("brouillon" | "annule")[] = ["brouillon", "annule"];
  const filtreVenteReelle = {
    document: {
      tenantId,
      type: "facture" as const,
      statut: { notIn: statutsExclus },
    },
  };

  const [nbArticlesJamaisVendus, meilleures] = await Promise.all([
    prisma.article.count({
      where: {
        tenantId,
        actif: true,
        createdAt: { lt: seuilArticleRecent },
        documentLignes: { none: filtreVenteReelle },
      },
    }),
    prisma.documentLigne.groupBy({
      by: ["articleId"],
      where: {
        articleId: { not: null },
        document: { ...filtreVenteReelle.document, dateEmission: { gte: seuilFenetre } },
      },
      _sum: { montantHt: true },
      orderBy: { _sum: { montantHt: "desc" } },
      take: 1,
    }),
  ]);

  let meilleurArticle: MeilleurArticle | null = null;
  const meilleure = meilleures[0];
  const totalMeilleure = meilleure?._sum?.montantHt;
  if (meilleure?.articleId && totalMeilleure) {
    const article = await prisma.article.findUnique({
      where: { id: meilleure.articleId },
      select: { designation: true },
    });
    if (article) {
      meilleurArticle = { designation: article.designation, totalHt: Number(totalMeilleure) };
    }
  }

  return { nbArticlesJamaisVendus, meilleurArticle };
}
