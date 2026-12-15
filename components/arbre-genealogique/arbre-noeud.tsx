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

// id d'une personne -> ids de ses conjoint(e)s (les deux sens de la table
// unions_conjugales confondus, cf. pages appelantes qui construisent cette
// map à partir de prisma.unionConjugale.findMany).
export type UnionsParPersonne = Map<string, string[]>;

// Pedigree classique : soi + 3 générations d'ancêtres (parents, grands-parents,
// arrière-grands-parents), soit jusqu'à 15 lignées. Au-delà, l'arbre resterait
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

// Même père ET même mère uniquement (fratrie "complète") : une demi-fratrie
// (un seul parent en commun) n'a pas un stem de connexion non-ambigu à
// afficher dans l'éventail - elle reste consultable sur la fiche du parent
// commun (section "Frères et sœurs", qui elle couvre aussi la demi-fratrie).
export function trouverFratrie(
  personne: PersonneArbreLite,
  map: Map<string, PersonneArbreLite>
): PersonneArbreLite[] {
  if (!personne.pereId || !personne.mereId) return [];
  const fratrie: PersonneArbreLite[] = [];
  for (const autre of map.values()) {
    if (autre.id !== personne.id && autre.pereId === personne.pereId && autre.mereId === personne.mereId) {
      fratrie.push(autre);
    }
  }
  return fratrie;
}

export async function CartePersonne({
  personne,
  accentue = false,
  compact = false,
}: {
  personne: PersonneArbreLite;
  accentue?: boolean;
  compact?: boolean;
}) {
  const annees = libelleAnnees(personne);
  return (
    <Link
      href={`/arbre-genealogique/${personne.id}`}
      className={`flex shrink-0 flex-col items-center gap-1.5 rounded-sm border text-center shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md ${
        compact ? "w-20 p-2 sm:w-24" : "w-24 p-2.5 sm:w-28"
      } ${
        personne.estMoi
          ? "border-accentPersonnel/40 bg-accentPersonnel-soft"
          : accentue
            ? "border-encre/30 bg-surface"
            : "border-encre/15 bg-surface"
      }`}
    >
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-accentPersonnel-soft text-accentPersonnel ${
          compact ? "h-9 w-9" : "h-11 w-11 sm:h-12 sm:w-12"
        }`}
      >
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
          <User size={compact ? 15 : 18} strokeWidth={1.75} />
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

export function CarteAjout({
  href,
  label,
  compact = false,
}: {
  href: string;
  label: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex shrink-0 flex-col items-center justify-center gap-1 rounded-sm border border-dashed border-encre/25 p-2.5 text-center text-encre/50 transition-colors hover:border-encre/40 hover:text-encre/70 ${
        compact ? "w-20 sm:w-24" : "w-24 sm:w-28"
      }`}
      style={{ minHeight: compact ? "72px" : "88px" }}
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

// Tiret de liaison conjugale : un simple segment court entre une personne et
// son ou ses conjoint(e)s, affiché partout où la relation "conjoint" doit
// apparaître à côté d'une carte (éventail ascendant, fiche détaillée).
function TraitConjoint() {
  return <span aria-hidden className="h-px w-3 shrink-0 bg-encre/25 sm:w-4" />;
}

export async function PersonneAvecConjoints({
  personne,
  unions,
  map,
  accentue = false,
}: {
  personne: PersonneArbreLite;
  unions: UnionsParPersonne;
  map: Map<string, PersonneArbreLite>;
  accentue?: boolean;
}) {
  const conjoints = (unions.get(personne.id) ?? [])
    .map((id) => map.get(id))
    .filter((p): p is PersonneArbreLite => Boolean(p));

  return (
    <div className="flex items-center gap-1.5">
      <CartePersonne personne={personne} accentue={accentue} />
      {conjoints.map((conjoint) => (
        <span key={conjoint.id} className="flex items-center gap-1.5">
          <TraitConjoint />
          <CartePersonne personne={conjoint} compact />
        </span>
      ))}
    </div>
  );
}

export async function NoeudArbre({
  personne,
  profondeur,
  map,
  unions,
}: {
  personne: PersonneArbreLite;
  profondeur: number;
  map: Map<string, PersonneArbreLite>;
  unions: UnionsParPersonne;
}) {
  const fratrie = trouverFratrie(personne, map);
  const pere = personne.pereId ? (map.get(personne.pereId) ?? null) : null;
  const mere = personne.mereId ? (map.get(personne.mereId) ?? null) : null;
  const peutMonter = profondeur < PROFONDEUR_MAX;

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-end gap-3">
        {fratrie.map((frere) => (
          <PersonneAvecConjoints key={frere.id} personne={frere} unions={unions} map={map} />
        ))}
        <PersonneAvecConjoints personne={personne} unions={unions} map={map} accentue />
      </div>
      {peutMonter && (
        <div className="arbre-liste-enfants">
          <div className="arbre-enfant flex flex-col items-center">
            {pere ? (
              <NoeudArbre personne={pere} profondeur={profondeur + 1} map={map} unions={unions} />
            ) : (
              <SlotVide enfantId={personne.id} role="pere" />
            )}
          </div>
          <div className="arbre-enfant flex flex-col items-center">
            {mere ? (
              <NoeudArbre personne={mere} profondeur={profondeur + 1} map={map} unions={unions} />
            ) : (
              <SlotVide enfantId={personne.id} role="mere" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
