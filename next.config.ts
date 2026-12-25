import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  // Les fichiers joints montent jusqu'à 5 Mo ; la limite par défaut des
  // formulaires est de 1 Mo.
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  // Lecture du texte des PDF : chargée telle quelle depuis node_modules.
  serverExternalPackages: ["unpdf"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Bloque le chargement de l'app dans une iframe tierce
          // (clickjacking sur les boutons "Marquer payée", "Changer de
          // plan", etc. - le cookie de session est SameSite=Lax, ce qui ne
          // suffit pas à s'en protéger).
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
