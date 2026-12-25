import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { depot } from "@/lib/coffre/acces";
import type { Coffre } from "@/lib/coffre/commun";
import { nomAffichageClientSnapshot } from "@/lib/documents/snapshot";
import type { ClientSnapshot } from "@/lib/documents/snapshot";
import type { TypeDocument, TypeCompte, RoleUtilisateur } from "@prisma/client";
import { chercherFonctions } from "@/lib/recherche-fonctions";
import { peutAcceder } from "@/lib/permissions-shared";
import { articlesPour, chercherArticles } from "@/lib/aide/recherche";
import type { Locale } from "@/i18n/config";

const BASE_PATH: Record<TypeDocument, string> = {
  devis: "/devis",
  bon_commande: "/bons-commande",
  bon_livraison: "/bons-livraison",
  facture: "/factures",
  facture_acompte: "/factures-acompte",
  facture_avoir: "/avoirs",
};

const champ =
  "w-full max-w-md rounded-sm border border-encre/30 bg-ivoire px-3 py-2 font-sans text-sm text-encre placeholder:text-encre/70 focus:border-encre focus:outline-none";

/** Fichiers du coffre : titre, nom de fichier ou texte du PDF. */
function chercherFichiers(coffre: Coffre, tenantId: string, terme: string) {
  const contient = { contains: terme, mode: "insensitive" as const };
  return depot(coffre).findMany({
    where: { tenantId, OR: [{ titre: contient }, { nomFichier: contient }, { texte: contient }] },
    select: { id: true, titre: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });
}

async function ActionsTrouvees({
  terme,
  typeCompte,
  role,
}: {
  terme?: string;
  typeCompte: TypeCompte;
  role: RoleUtilisateur;
}) {
  if (!terme) return null;
  const t = await getTranslations("app.recherche");
  const tFonctions = await getTranslations("app.fonctions");
  const fonctions = chercherFonctions(terme, {
    typeCompte,
    libelle: (cle) => tFonctions(cle),
    autorise: (f) =>
      (!f.proprietaire || role === "owner") && (!f.domaine || peutAcceder(role, f.domaine)),
  });
  const locale = (await getLocale()) as Locale;
  const aide = chercherArticles(articlesPour(typeCompte, role), terme, locale).length > 0 && (
    <Link href={`/aide?q=${encodeURIComponent(terme)}`} className="mt-3 inline-block font-sans text-sm text-encre underline">
      {t("chercherAide", { terme })}
    </Link>
  );
  if (fonctions.length === 0) return aide || null;

  return (
    <div className="mt-8">
      <h2 className="font-titre text-lg text-encre">{t("actionsTitre")}</h2>
      <ul className="mt-2 flex flex-wrap gap-2">
        {fonctions.map((f) => (
          <li key={f.cle}>
            <Link
              href={f.href}
              className="inline-block rounded-sm border border-encre/30 px-3 py-2 font-sans text-sm text-encre hover:bg-encre/5"
            >
              {tFonctions(f.cle)}
            </Link>
          </li>
        ))}
      </ul>
      {aide}
    </div>
  );
}

async function RechercheAssociation({ terme }: { terme?: string }) {
  const session = await requireSession();
  const t = await getTranslations("app.recherche");
  const filtreTexte = { contains: terme ?? "", mode: "insensitive" as const };

  const [membres, reunions, fichiers] = await Promise.all([
    terme && peutAcceder(session.role, "membres")
      ? prisma.membre.findMany({
          where: {
            tenantId: session.tenantId,
            OR: [{ prenom: filtreTexte }, { nom: filtreTexte }, { email: filtreTexte }],
          },
          take: 20,
        })
      : [],
    terme && peutAcceder(session.role, "reunions")
      ? prisma.reunion.findMany({
          where: { tenantId: session.tenantId, titre: filtreTexte },
          orderBy: { date: "desc" },
          take: 20,
        })
      : [],
    terme && peutAcceder(session.role, "documents") ? chercherFichiers("organisation", session.tenantId, terme) : [],
  ]);
  const resultats = [
    ...membres.map((m) => ({ href: `/membres/${m.id}`, titre: `${m.prenom} ${m.nom}`, groupe: t("groupeMembres") })),
    ...reunions.map((r) => ({ href: `/reunions/${r.id}`, titre: r.titre, groupe: t("groupeReunions") })),
    ...fichiers.map((f) => ({ href: `/documents/${f.id}`, titre: f.titre, groupe: t("groupeDocuments") })),
  ];

  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
      <form className="mt-4" method="get">
        <input
          type="search"
          name="q"
          autoFocus
          defaultValue={terme ?? ""}
          placeholder={t("placeholderAssociation")}
          className={champ}
        />
      </form>

      <ActionsTrouvees terme={terme} typeCompte="association" role={session.role} />

      {!terme ? (
        <p className="mt-6 font-sans text-sm text-encre/75">{t("inviteAssociation")}</p>
      ) : resultats.length === 0 ? (
        <p className="mt-6 font-sans text-sm text-encre/75">{t("aucunResultat")}</p>
      ) : (
        <ul className="mt-8 space-y-2">
          {resultats.map((r) => (
            <li key={r.href} className="font-sans text-sm">
              <Link href={r.href} className="text-encre hover:underline">
                {r.titre}
              </Link>
              <span className="text-encre/70"> - {r.groupe}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

async function RecherchePersonnelle({ terme, t }: { terme?: string; t: Awaited<ReturnType<typeof getTranslations>> }) {
  const session = await requireSession();

  type Resultat = { id: string; href: string; titre: string; groupe: string };
  let resultats: Resultat[] = [];

  if (terme) {
    const filtreTexte = { contains: terme, mode: "insensitive" as const };
    const [taches, notes, evenements, objectifs, documents, contacts, oeuvres] = await Promise.all([
      prisma.tache.findMany({
        where: { tenantId: session.tenantId, titre: filtreTexte },
        take: 10,
      }),
      prisma.notePersonnelle.findMany({
        where: { tenantId: session.tenantId, OR: [{ titre: filtreTexte }, { contenu: filtreTexte }] },
        take: 10,
      }),
      prisma.evenementPersonnel.findMany({
        where: { tenantId: session.tenantId, titre: filtreTexte },
        take: 10,
      }),
      prisma.objectifPersonnel.findMany({
        where: { tenantId: session.tenantId, titre: filtreTexte },
        take: 10,
      }),
      chercherFichiers("personnel", session.tenantId, terme),
      prisma.contactPersonnel.findMany({
        where: { tenantId: session.tenantId, OR: [{ prenom: filtreTexte }, { nom: filtreTexte }] },
        take: 10,
      }),
      prisma.oeuvreCulturelle.findMany({
        where: { tenantId: session.tenantId, titre: filtreTexte },
        take: 10,
      }),
    ]);

    resultats = [
      ...taches.map((x) => ({ id: x.id, href: `/taches/${x.id}`, titre: x.titre, groupe: t("groupeTaches") })),
      ...notes.map((x) => ({ id: x.id, href: `/notes/${x.id}`, titre: x.titre, groupe: t("groupeNotes") })),
      ...evenements.map((x) => ({ id: x.id, href: `/calendrier/${x.id}`, titre: x.titre, groupe: t("groupeCalendrier") })),
      ...objectifs.map((x) => ({ id: x.id, href: `/objectifs/${x.id}`, titre: x.titre, groupe: t("groupeObjectifs") })),
      ...documents.map((x) => ({ id: x.id, href: `/mes-documents/${x.id}`, titre: x.titre, groupe: t("groupeDocuments") })),
      ...contacts.map((x) => ({ id: x.id, href: `/contacts/${x.id}`, titre: `${x.prenom} ${x.nom ?? ""}`.trim(), groupe: t("groupeContacts") })),
      ...oeuvres.map((x) => ({ id: x.id, href: `/culture/${x.id}`, titre: x.titre, groupe: t("groupeCulture") })),
    ];
  }

  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
      <form className="mt-4" method="get">
        <input
          type="search"
          name="q"
          autoFocus
          defaultValue={terme ?? ""}
          placeholder={t("placeholderPersonnel")}
          className={champ}
        />
      </form>

      <ActionsTrouvees terme={terme} typeCompte="particulier" role={session.role} />

      {!terme ? (
        <p className="mt-6 font-sans text-sm text-encre/75">{t("invitePersonnel")}</p>
      ) : resultats.length === 0 ? (
        <p className="mt-6 font-sans text-sm text-encre/75">{t("aucunResultat")}</p>
      ) : (
        <ul className="mt-8 space-y-2">
          {resultats.map((r) => (
            <li key={`${r.groupe}-${r.id}`} className="font-sans text-sm">
              <Link href={r.href} className="text-encre hover:underline">
                {r.titre}
              </Link>
              <span className="text-encre/70"> - {r.groupe}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default async function RecherchePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const session = await requireSession();
  const t = await getTranslations("app.recherche");
  const tTypes = await getTranslations("app.typesDocument");
  const tStatuts = await getTranslations("app.statuts");
  const terme = q?.trim();

  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: session.tenantId },
    select: { typeCompte: true },
  });
  if (tenant.typeCompte === "particulier") {
    return <RecherchePersonnelle terme={terme} t={t} />;
  }
  if (tenant.typeCompte === "association") {
    return <RechercheAssociation terme={terme} />;
  }

  const fichiers = terme ? await chercherFichiers("organisation", session.tenantId, terme) : [];

  const [clients, documents] = terme
    ? await Promise.all([
        prisma.client.findMany({
          where: {
            tenantId: session.tenantId,
            OR: [
              { raisonSociale: { contains: terme, mode: "insensitive" } },
              { nom: { contains: terme, mode: "insensitive" } },
              { prenom: { contains: terme, mode: "insensitive" } },
              { email: { contains: terme, mode: "insensitive" } },
              { ville: { contains: terme, mode: "insensitive" } },
            ],
          },
          orderBy: { createdAt: "desc" },
          take: 20,
        }),
        prisma.document.findMany({
          where: {
            tenantId: session.tenantId,
            OR: [
              { numero: { contains: terme, mode: "insensitive" } },
              { client: { raisonSociale: { contains: terme, mode: "insensitive" } } },
              { client: { nom: { contains: terme, mode: "insensitive" } } },
              { client: { prenom: { contains: terme, mode: "insensitive" } } },
            ],
          },
          orderBy: { createdAt: "desc" },
          take: 20,
        }),
      ])
    : [[], []];

  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
      <form className="mt-4" method="get">
        <input
          type="search"
          name="q"
          autoFocus
          defaultValue={q ?? ""}
          placeholder={t("placeholder")}
          className={champ}
        />
      </form>

      <ActionsTrouvees terme={terme} typeCompte="entreprise" role={session.role} />

      {!terme ? (
        <p className="mt-6 font-sans text-sm text-encre/75">{t("invite")}</p>
      ) : (
        <div className="mt-8 space-y-8">
          <div>
            <h2 className="font-titre text-lg text-encre">
              {t("clientsTitre", { count: clients.length })}
            </h2>
            {clients.length === 0 ? (
              <p className="mt-2 font-sans text-sm text-encre/75">{t("aucunClient")}</p>
            ) : (
              <ul className="mt-2 space-y-1.5 font-sans text-sm">
                {clients.map((c) => (
                  <li key={c.id}>
                    <Link href={`/clients/${c.id}`} className="text-encre hover:underline">
                      {c.type === "professionnel"
                        ? c.raisonSociale
                        : `${c.prenom ?? ""} ${c.nom ?? ""}`.trim()}
                    </Link>
                    <span className="text-encre/70"> - {c.ville}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {fichiers.length > 0 && (
            <div>
              <h2 className="font-titre text-lg text-encre">{t("fichiersTitre", { count: fichiers.length })}</h2>
              <ul className="mt-2 space-y-1.5 font-sans text-sm">
                {fichiers.map((f) => (
                  <li key={f.id}>
                    <Link href={`/documents/${f.id}`} className="text-encre hover:underline">
                      {f.titre}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h2 className="font-titre text-lg text-encre">
              {t("documentsTitre", { count: documents.length })}
            </h2>
            {documents.length === 0 ? (
              <p className="mt-2 font-sans text-sm text-encre/75">{t("aucunDocument")}</p>
            ) : (
              <ul className="mt-2 space-y-1.5 font-sans text-sm">
                {documents.map((d) => (
                  <li key={d.id}>
                    <Link
                      href={`${BASE_PATH[d.type]}/${d.id}`}
                      className="font-mono text-encre hover:underline"
                    >
                      {d.numero}
                    </Link>
                    <span className="text-encre/70">
                      {" "}
                      - {tTypes(d.type)} -{" "}
                      {nomAffichageClientSnapshot(d.clientSnapshot as unknown as ClientSnapshot)} -{" "}
                      {tStatuts(d.statut)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
