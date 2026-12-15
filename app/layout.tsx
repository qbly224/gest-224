import type { Metadata, Viewport } from "next";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { CookieConsent } from "@/components/app/cookie-consent";
import { SITE_URL } from "@/lib/site-url";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "UniGest",
    template: "%s | UniGest",
  },
  description: "Toute votre vie, mieux organisée.",
  openGraph: {
    siteName: "UniGest",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "UniGest",
    description: "Toute votre vie, mieux organisée.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "UniGest",
  },
};

export const viewport: Viewport = {
  themeColor: "#17233b",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body
        className={`${inter.variable} ${ibmPlexMono.variable} font-sans`}
      >
        <NextIntlClientProvider messages={messages}>
          {children}
          <CookieConsent />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
