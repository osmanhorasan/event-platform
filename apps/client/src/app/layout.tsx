import type { Metadata } from "next";

import { ThemeProvider } from "@repo/ui";
import { AuthProvider } from "@/providers/auth-provider";
import { ClientLayout } from "@/components/layout/client-layout";
import { ToastProvider } from "@/components/ui/toast-provider";
import { CookieConsent } from "@/components/ui/cookie-consent";

import "./globals.css";

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://eventplatform.com";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Event Platform - Etkinlik ve Bilet Platformu",
    template: "%s | Event Platform",
  },
  description:
    "Turkiye'nin en buyuk etkinlik ve bilet platformu. Konser, tiyatro, spor ve daha fazlasi icin biletlerinizi online satin alin.",
  keywords: ["etkinlik", "bilet", "konser", "tiyatro", "spor", "online bilet", "event"],
  authors: [{ name: "Event Platform" }],
  creator: "Event Platform",
  publisher: "Event Platform",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: baseUrl,
    siteName: "Event Platform",
    title: "Event Platform - Etkinlik ve Bilet Platformu",
    description:
      "Turkiye'nin en buyuk etkinlik ve bilet platformu. Konser, tiyatro, spor ve daha fazlasi icin biletlerinizi online satin alin.",
    images: [
      {
        url: `${baseUrl}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Event Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Event Platform - Etkinlik ve Bilet Platformu",
    description:
      "Turkiye'nin en buyuk etkinlik ve bilet platformu. Konser, tiyatro, spor ve daha fazlasi icin biletlerinizi online satin alin.",
    images: [`${baseUrl}/og-image.png`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: baseUrl,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        {process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN && (
          <script
            defer
            data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN}
            src="https://plausible.io/js/script.tagged-events.js"
          />
        )}
      </head>
      <body className="min-h-screen bg-white text-gray-900 antialiased dark:bg-gray-950 dark:text-gray-100">
        <ThemeProvider>
          <AuthProvider>
            <ClientLayout>{children}</ClientLayout>
            <CookieConsent />
            <ToastProvider />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
