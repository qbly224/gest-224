import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UniGest",
    short_name: "UniGest",
    description: "Gestion commerciale multi-entreprises",
    start_url: "/tableau-de-bord",
    display: "standalone",
    background_color: "#fafaf8",
    theme_color: "#17233b",
    icons: [
      { src: "/pwa-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/pwa-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
