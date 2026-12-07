import type { Config } from "tailwindcss";

// Design system à trois univers (cf. Document 03 - identité visuelle UniGest) :
// Warm White / Midnight Navy / Deep Indigo comme socle commun, plus une couleur
// d'accent par univers (Personnel/Entreprise/Association).
const config: Config = {
  // lib/ inclus : lib/univers-accent.ts contient des noms de classes
  // utilitaires (bg-accentPersonnel...) réutilisés par plusieurs composants -
  // sans lui, Tailwind ne les détecte dans aucun fichier scanné et les
  // supprime silencieusement du CSS généré.
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  // Sélecteur plutôt que media query : suit le bouton de bascule du site
  // public (components/public/theme-toggle.tsx), jamais la préférence
  // système seule - et n'affecte jamais l'application authentifiée, qui ne
  // pose jamais cet attribut.
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // Pilotées par des variables CSS (cf. app/globals.css) plutôt que des
        // hex fixes : permet au site public de basculer en sombre (attribut
        // data-theme="dark") sans toucher aux classes utilitaires existantes.
        ivoire: "rgb(var(--color-ivoire) / <alpha-value>)",
        encre: {
          DEFAULT: "rgb(var(--color-encre) / <alpha-value>)",
          light: "rgb(var(--color-encre-light) / <alpha-value>)",
        },
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        accentPersonnel: {
          DEFAULT: "rgb(var(--color-accent-personnel) / <alpha-value>)",
          soft: "rgb(var(--color-accent-personnel-soft) / <alpha-value>)",
        },
        accentEntreprise: {
          DEFAULT: "rgb(var(--color-accent-entreprise) / <alpha-value>)",
          soft: "rgb(var(--color-accent-entreprise-soft) / <alpha-value>)",
        },
        accentAssociation: {
          DEFAULT: "rgb(var(--color-accent-association) / <alpha-value>)",
          soft: "rgb(var(--color-accent-association-soft) / <alpha-value>)",
        },
      },
      fontFamily: {
        titre: ["var(--font-inter)", "sans-serif"],
        sans: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-ibm-plex-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
