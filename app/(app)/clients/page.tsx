import Link from "next/link";
import { Phone, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toggleClientActif } from "@/lib/actions/clients";
import { EmptyState } from "@/components/ui/empty-state";
import type { Prisma } from "@prisma/client";

type ChampTriClient = "nom" | "ville";

function lienTri(
  params: { q?: string; statut?: string },
  champ: ChampTriClient,
  triActuel?: string,
  ordreActuel?: string
): string {
  const nouvelOrdre = triActuel === champ && ordreActuel === "asc" ? "desc" : "asc";
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.statut) sp.set("statut", params.statut);
  sp.set("tri", champ);
  sp.set("ordre", nouvelOrdre);
  return `?${sp.toString()}`;
}

function flecheTri(champ: ChampTriClient, triActuel?: string, ordreActuel?: string): string {
  if (triActuel !== champ) return "";
  return ordreActuel === "asc" ? " ↑" : " ↓";
}

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; statut?: string; tri?: string; ordre?: string }>;
}) {
  const { q, statut, tri, ordre } = await searchParams;
  const session = await requireSession();
  const t = await getTranslations("app.clients");
  const tCommun = await getTranslations("commun");
  const tImport = await getTranslations("app.import");
  const terme = q?.trim();
  const direction = ordre === "asc" ? "asc" : "desc";

  let orderBy: Prisma.ClientOrderByWithRelationInput | Prisma.ClientOrderByWithRelationInput[] = {
    createdAt: "desc",
  };
  if (tri === "nom") {
    orderBy = [{ raisonSociale: direction }, { nom: direction }];
  } else if (tri === "ville") {
    orderBy = { ville: direction };
  }

  const [clients, nbActifs, nbTotal] = await Promise.all([
    prisma.client.findMany({
      where: {
        tenantId: session.tenantId,
        ...(statut === "actifs" ? { actif: true } : statut === "desactives" ? { actif: false } : {}),
        ...(terme
          ? {
              OR: [
                { raisonSociale: { contains: terme, mode: "insensitive" } },
                { nom: { contains: terme, mode: "insensitive" } },
                { prenom: { contains: terme, mode: "insensitive" } },
                { email: { contains: terme, mode: "insensitive" } },
                { ville: { contains: terme, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy,
    }),
    prisma.client.count({ where: { tenantId: session.tenantId, actif: true } }),
    prisma.client.count({ where: { tenantId: session.tenantId } }),
  ]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/importer?type=clients"
            className="rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5"
          >
            {tImport("bouton")}
          </Link>
          <a
            href="/api/export/clients"
            className="rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5"
          >
            {tCommun("exporterCsv")}
          </a>
          <Link
            href="/clients/nouveau"
            className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
          >
            {t("nouveauBouton")}
          </Link>
        </div>
      </div>

      {nbTotal > 0 && (
        <p className="mt-2 font-sans text-sm text-encre/60">
          {t("nbActifsSurTotal", { actifs: nbActifs, total: nbTotal })}
        </p>
      )}

      <form className="mt-4 flex flex-wrap items-center gap-2" method="get">
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder={t("rechercherPlaceholder")}
          className="w-full max-w-xs rounded-sm border border-encre/30 bg-ivoire px-3 py-2 font-sans text-sm text-encre placeholder:text-encre/70 focus:border-encre focus:outline-none"
        />
        <select
          name="statut"
          aria-label={t("colStatut")}
          defaultValue={statut ?? ""}
          className="rounded-sm border border-encre/30 bg-ivoire px-3 py-2 font-sans text-sm text-encre focus:border-encre focus:outline-none"
        >
          <option value="">{t("tous")}</option>
          <option value="actifs">{t("actifs")}</option>
          <option value="desactives">{t("desactives")}</option>
        </select>
        <button
          type="submit"
          className="rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5"
        >
          {t("filtrer")}
        </button>
        {(q || statut) && (
          <a href="?" className="font-sans text-xs text-encre/75 underline">
            {t("reinitialiser")}
          </a>
        )}
      </form>

      {clients.length === 0 ? (
        <EmptyState
          icon={Users}
          titre={q || statut ? t("emptyFiltre") : t("emptyDefault")}
          description={q || statut ? undefined : t("emptyConseil")}
          accentClassName="bg-accentEntreprise-soft text-accentEntreprise"
        />
      ) : (
        <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse font-sans text-sm">
          <thead>
            <tr className="border-b border-encre/20 text-left text-encre/75">
              <th className="py-2 font-medium hover:text-encre cursor-pointer select-none">
                <Link href={lienTri({ q, statut }, "nom", tri, ordre)}>
                  {t("colNom")}{flecheTri("nom", tri, ordre)}
                </Link>
              </th>
              <th className="py-2 font-medium hover:text-encre cursor-pointer select-none">
                <Link href={lienTri({ q, statut }, "ville", tri, ordre)}>
                  {t("colVille")}{flecheTri("ville", tri, ordre)}
                </Link>
              </th>
              <th className="py-2 font-medium">{t("colEmail")}</th>
              <th className="py-2 font-medium">{t("colTelephone")}</th>
              <th className="py-2 font-medium">{t("colStatut")}</th>
              <th className="py-2 font-medium" />
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => {
              const label =
                client.type === "professionnel"
                  ? client.raisonSociale
                  : `${client.civilite ?? ""} ${client.prenom ?? ""} ${
                      client.nom ?? ""
                    }`.trim();
              const initiales = (label || "?")
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p.charAt(0).toUpperCase())
                .join("");
              return (
                <tr key={client.id} className="border-b border-encre/10">
                  <td className="py-3">
                    <Link
                      href={`/clients/${client.id}`}
                      className="flex items-center gap-2.5 text-encre hover:underline"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accentEntreprise-soft font-sans text-[11px] font-medium text-accentEntreprise">
                        {initiales}
                      </span>
                      {label || "-"}
                    </Link>
                  </td>
                  <td className="py-3 text-encre/70">{client.ville}</td>
                  <td className="py-3 text-encre/70">
                    {client.email ?? "-"}
                  </td>
                  <td className="py-3 text-encre/70">
                    {client.telephone ? (
                      <a
                        href={`tel:${client.telephone}`}
                        className="inline-flex items-center gap-1 hover:text-encre hover:underline"
                      >
                        <Phone size={14} strokeWidth={1.75} />
                        {client.telephone}
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 font-sans text-[11px] ${
                        client.actif
                          ? "bg-accentEntreprise-soft text-accentEntreprise"
                          : "bg-encre/10 text-encre/60"
                      }`}
                    >
                      {client.actif ? t("actif") : t("desactive")}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <form action={toggleClientActif.bind(null, client.id)}>
                      <button
                        type="submit"
                        className="font-sans text-xs text-encre/75 hover:text-encre hover:underline"
                      >
                        {client.actif ? t("desactiver") : t("reactiver")}
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}
