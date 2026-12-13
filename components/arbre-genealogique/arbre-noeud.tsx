import Link from "next/link";
import { Plus, User } from "lucide-react";
import { getTranslations } from "next-intl/server";

export type PersonneArbreLite = {
  id: string;
  prenom: string;
  nom: string;
  estMoi: boolean;
  dateNaissance: Date | null;
  dateDeces: Date | null;
  photoTypeMime: string | null;
  pereId: string | null;
  mereId: string | null;
};

// Pedigree classique : soi + 3 générations d'ancêtres (parents, grands-parents,
// arrière-grands-parents), soit jusqu'à 15 fiches. Au-delà, l'arbre resterait
// lisible mais les cartes deviendraient trop petites sur un écran de téléphone.
const PROFONDEUR_MAX = 3;

export function libelleAnnees(personne: PersonneArbreLite): string | null {
  const naissance = personne.dateNaissance?.getUTCFullYear();
  const deces = personne.dateDeces?.getUTCFullYear();
  if (naissance && deces) return `${naissance} – ${deces}`;
  if (naissance) return `${naissance}`;
  if (deces) return `† ${deces}`;
  return null;
}

export async function CartePersonne({ personne }: { personne: PersonneArbreLite }) {
  const annees = libelleAnnees(personne);
  return (
    <Link
      href={`/arbre-genealogique/${personne.id}`}
      className={`flex w-24 shrink-0 flex-col items-center gap-1.5 rounded-sm border p-2.5 text-center shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md sm:w-28 ${
        personne.estMoi
          ? "border-accentPersonnel/40 bg-accentPersonnel-soft"
          : "border-encre/15 bg-surface"
      }`}
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accentPersonnel-soft text-accentPersonnel sm:h-12 sm:w-12">
        {personne.photoTypeMime ? (
          // Photo servie depuis la base (cf. app/api/arbre-genealogique/[id]/photo) :
          // une balise img classique suffit, pas besoin de next/image pour un contenu
          // dynamique par tenant qui n'est jamais optimisé/mis en cache par le CDN build.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/api/arbre-genealogique/${personne.id}/photo`}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <User size={18} strokeWidth={1.75} />
        )}
      </span>
      <span className="font-sans text-xs font-medium leading-tight text-encre">
        {personne.prenom}
      </span>
      {personne.nom && (
        <span className="font-sans text-[11px] leading-tight text-encre/60">{personne.nom}</span>
      )}
      {annees && <span className="font-mono text-[10px] text-encre/50">{annees}</span>}
    </Link>
  );
}

export function CarteAjout({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-sm border border-dashed border-encre/25 p-2.5 text-center text-encre/50 transition-colors hover:border-encre/40 hover:text-encre/70 sm:w-28"
      style={{ minHeight: "88px" }}
    >
      <Plus size={16} strokeWidth={1.75} />
      <span className="font-sans text-[11px] leading-tight">{label}</span>
    </Link>
  );
}

async function SlotVide({ enfantId, role }: { enfantId: string; role: "pere" | "mere" }) {
  const t = await getTranslations("app.arbreGenealogique");
  return (
    <CarteAjout
      href={`/arbre-genealogique/nouveau?enfantId=${enfantId}&role=${role}`}
      label={role === "pere" ? t("ajouterPere") : t("ajouterMere")}
    />
  );
}

// Utilisé par la page principale pour lister à part les personnes qui
// n'apparaissent pas dans l'éventail ascendant (conjoint(e)s, fratrie,
// descendance, oncles/tantes...) - sans quoi elles resteraient invisibles
// une fois créées depuis la fiche d'une autre personne.
export function calculerIdsAffiches(
  racineId: string,
  map: Map<string, PersonneArbreLite>
): Set<string> {
  const ids = new Set<string>();
  function visiter(id: string, profondeur: number) {
    if (profondeur > PROFONDEUR_MAX || ids.has(id)) return;
    ids.add(id);
    const personne = map.get(id);
    if (!personne || profondeur === PROFONDEUR_MAX) return;
    if (personne.pereId) visiter(personne.pereId, profondeur + 1);
    if (personne.mereId) visiter(personne.mereId, profondeur + 1);
  }
  visiter(racineId, 0);
  return ids;
}

export async function NoeudArbre({
  personne,
  profondeur,
  map,
}: {
  personne: PersonneArbreLite;
  profondeur: number;
  map: Map<string, PersonneArbreLite>;
}) {
  const pere = personne.pereId ? (map.get(personne.pereId) ?? null) : null;
  const mere = personne.mereId ? (map.get(personne.mereId) ?? null) : null;
  const peutMonter = profondeur < PROFONDEUR_MAX;

  return (
    <div className="flex flex-col items-center">
      <CartePersonne personne={personne} />
      {peutMonter && (
        <div className="arbre-liste-enfants">
          <div className="arbre-enfant flex flex-col items-center">
            {pere ? (
              <NoeudArbre personne={pere} profondeur={profondeur + 1} map={map} />
            ) : (
              <SlotVide enfantId={personne.id} role="pere" />
            )}
          </div>
          <div className="arbre-enfant flex flex-col items-center">
            {mere ? (
              <NoeudArbre personne={mere} profondeur={profondeur + 1} map={map} />
            ) : (
              <SlotVide enfantId={personne.id} role="mere" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
