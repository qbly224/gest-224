import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { CookieLink } from "@/components/public/cookie-link";
import { NewsletterForm } from "@/components/public/newsletter-form";

export async function PublicFooter() {
  const t = await getTranslations("public.footer");
  const tHeader = await getTranslations("public.header");

  const colonnes = [
    {
      titre: t("produit"),
      liens: [
        { href: "/tarifs", label: tHeader("tarifs") },
        { href: "/a-propos", label: tHeader("aPropos") },
        { href: "/a-propos#association", label: t("gestionAssociation") },
        { href: "/inscription", label: t("creerCompte") },
        { href: "/connexion", label: tHeader("connexion") },
        { href: "/developpeurs", label: t("developpeurs") },
      ],
    },
    {
      titre: t("legal"),
      liens: [
        { href: "/cgu", label: t("cgu") },
        { href: "/cgv", label: t("cgv") },
        { href: "/confidentialite", label: t("confidentialite") },
        { href: "/mentions-legales", label: t("mentionsLegales") },
        { href: "#cookies", label: t("cookies") },
      ],
    },
    {
      titre: t("villes"),
      liens: [
        { href: "/logiciel-facturation-lyon", label: t("villeLyon") },
        { href: "/logiciel-facturation-paris", label: t("villeParis") },
      ],
    },
  ];

  return (
    <footer className="relative overflow-hidden">
      <div className="absolute inset-0">
        <img
          src="/footer-registre.webp"
          alt=""
          className="h-full w-full object-cover object-right"
        />
        <div className="absolute inset-0 bg-[#17233b]/80" />
      </div>
      <div className="relative mx-auto max-w-5xl px-6 py-12">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div>
            <p className="font-titre text-lg text-white">UniGest</p>
            <p className="mt-2 font-sans text-sm text-white/80">{t("tagline")}</p>
            <p className="mt-6 font-sans text-xs font-medium uppercase tracking-wide text-white/70">
              {t("newsletterTitre")}
            </p>
            <NewsletterForm />
          </div>
          {colonnes.map((colonne) => (
            <div key={colonne.titre}>
              <p className="font-sans text-xs font-medium uppercase tracking-wide text-white/70">
                {colonne.titre}
              </p>
              <ul className="mt-3 space-y-2 font-sans text-sm text-white/70">
                {colonne.liens.map((l) => (
                  <li key={l.href}>
                    {l.href === "#cookies" ? (
                      <CookieLink />
                    ) : (
                      <Link href={l.href} className="hover:text-white hover:underline">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-10 border-t border-white/15 pt-6 font-sans text-xs text-white/70">
          © {new Date().getFullYear()} UniGest. {t("droitsReserves")}
        </p>
      </div>
    </footer>
  );
}
