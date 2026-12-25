import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { espacesDeLIdentite } from "@/lib/identite";
import { jourDe, obtenirElements, type ElementAujourdhui } from "@/lib/aujourdhui";
import { obtenirAnticipations, type Anticipation } from "@/lib/anticipation";
import { ouvrirDansEspace } from "@/lib/actions/espaces";
import { ACCENT_PAR_UNIVERS } from "@/lib/univers-accent";
import { formatDate, formatEuros } from "@/lib/format";
import { obtenirLocale } from "@/i18n/request";

export default async function AujourdhuiPage() {
  const session = await requireSession();
  const locale = await obtenirLocale();
  const t = await getTranslations("app.aujourdhui");

  // Un comptable n'a accès à ses dossiers clients que par /comptable.
  const espaces = (await espacesDeLIdentite(session.userId)).filter((e) => e.role !== "comptable");
  const ouverts = espaces.filter((e) => !e.exigeCode);
  const proteges = espaces.filter((e) => e.exigeCode);

  // Chaque espace est interrogé séparément : les données ne sont jamais
  // mélangées en base, seulement présentées côte à côte à leur propriétaire.
  const contexte = (espace: (typeof ouverts)[number]) => ({
    tenantId: espace.tenantId,
    typeCompte: espace.tenant.typeCompte,
    role: espace.role,
  });
  const [parEspace, previsions] = await Promise.all([
    Promise.all(
      ouverts.map(async (espace) =>
        (await obtenirElements(contexte(espace))).map((element) => ({ element, espace }))
      )
    ),
    Promise.all(
      ouverts.map(async (espace) =>
        (await obtenirAnticipations(contexte(espace))).map((prevision) => ({ prevision, espace }))
      )
    ),
  ]);
  const anticipations = previsions.flat();
  const tous = parEspace.flat().sort((a, b) => (a.element.jour ?? "").localeCompare(b.element.jour ?? ""));

  const aujourdhui = jourDe(new Date());
  const groupes = [
    { cle: "retard", lignes: tous.filter((l) => l.element.jour !== null && l.element.jour < aujourdhui) },
    { cle: "jour", lignes: tous.filter((l) => l.element.jour === aujourdhui) },
    { cle: "semaine", lignes: tous.filter((l) => l.element.jour !== null && l.element.jour > aujourdhui) },
    { cle: "aTraiter", lignes: tous.filter((l) => l.element.jour === null) },
  ].filter((g) => g.lignes.length > 0);

  const titre = (e: ElementAujourdhui) =>
    e.type === "cotisations" ? t("cotisationsImpayees", { count: e.nombre ?? 0 }) : e.titre;

  const jourCourt = (jour: string) =>
    formatDate(new Date(`${jour}T12:00:00Z`), locale, { weekday: "short", day: "numeric", month: "short" });

  const phrase = (a: Anticipation) => {
    switch (a.type) {
      case "paiementTardif":
        return t("anticipation.paiementTardif", { ...a, jour: jourCourt(a.jour) });
      case "documentExpire":
        return t("anticipation.documentExpire", { titre: a.titre, jour: jourCourt(a.jour) });
      case "chantierNonCommence":
        return t("anticipation.chantierNonCommence", { titre: a.titre, jour: jourCourt(a.jour) });
      case "journeeChargee":
        return t("anticipation.journeeChargee", { nombre: a.nombre, jour: jourCourt(a.jour) });
      default:
        return t(`anticipation.${a.type}`, {
          categorie: a.categorie,
          prevu: formatEuros(a.prevu, locale),
          budget: formatEuros(a.budget, locale),
        });
    }
  };

  const badge = (espace: (typeof ouverts)[number]) => {
    const accent = ACCENT_PAR_UNIVERS[espace.tenant.typeCompte];
    return (
      ouverts.length > 1 && (
        <span className={`shrink-0 rounded-sm px-2 py-0.5 font-sans text-xs ${accent.badgeBg} ${accent.badgeText}`}>
          {espace.tenant.raisonSociale}
        </span>
      )
    );
  };

  const classeLigne = "flex w-full items-center gap-3 px-1 py-3 text-left hover:bg-encre/5";
  // Ouvrir un élément d'un autre espace bascule d'abord vers cet espace.
  const ligne = (espace: (typeof ouverts)[number], href: string, contenu: React.ReactNode) =>
    espace.id === session.userId ? (
      <Link href={href} className={classeLigne}>
        {contenu}
      </Link>
    ) : (
      <form action={ouvrirDansEspace.bind(null, espace.id, href)}>
        <button type="submit" className={classeLigne}>
          {contenu}
        </button>
      </form>
    );

  return (
    <div className="max-w-3xl">
      <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
      <p className="mt-1 font-sans text-sm text-encre/70">
        {ouverts.length > 1 ? t("introPlusieurs", { count: ouverts.length }) : t("intro")}
      </p>

      {groupes.length === 0 && anticipations.length === 0 && <p className="mt-8 font-sans text-sm text-encre/75">{t("rien")}</p>}

      {groupes.map((groupe) => (
        <section key={groupe.cle} className="mt-8">
          <h2
            className={`font-titre text-lg ${groupe.cle === "retard" ? "text-red-700" : "text-encre"}`}
          >
            {t(`groupes.${groupe.cle}`)} ({groupe.lignes.length})
          </h2>
          <ul className="mt-2 divide-y divide-encre/10 border-y border-encre/10">
            {groupe.lignes.map(({ element, espace }) => (
              <li key={`${espace.id}-${element.type}-${element.id}`}>
                {ligne(
                  espace,
                  element.href,
                  <>
                    <span className="min-w-0 flex-1 break-words font-sans text-sm text-encre">
                      {titre(element)}
                      <span className="block text-xs text-encre/70">
                        {t(`types.${element.type}`)}
                        {element.jour && ` · ${jourCourt(element.jour)}`}
                      </span>
                    </span>
                    {badge(espace)}
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}

      {anticipations.length > 0 && (
        <section className="mt-10">
          <h2 className="font-titre text-lg text-encre">
            {t("anticipation.titre")} ({anticipations.length})
          </h2>
          <p className="mt-1 font-sans text-xs text-encre/70">{t("anticipation.intro")}</p>
          <ul className="mt-2 divide-y divide-encre/10 border-y border-encre/10">
            {anticipations.map(({ prevision, espace }) => (
              <li key={`${espace.id}-${prevision.id}`}>
                {ligne(
                  espace,
                  prevision.href,
                  <>
                    <span className="min-w-0 flex-1 break-words font-sans text-sm text-encre">
                      {phrase(prevision)}
                    </span>
                    {badge(espace)}
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {proteges.length > 0 && (
        <p className="mt-8 font-sans text-xs text-encre/70">
          {t("proteges", { noms: proteges.map((e) => e.tenant.raisonSociale).join(", ") })}
        </p>
      )}
    </div>
  );
}
