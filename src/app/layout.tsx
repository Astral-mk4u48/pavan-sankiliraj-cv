import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Syne } from "next/font/google";
import { SITE_CONFIG } from "@/data/portfolio";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

const pageTitle = `${SITE_CONFIG.name} — Hardware-Software Builder & Systems Engineer`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.domain),
  title: pageTitle,
  description: SITE_CONFIG.bio,
  alternates: {
    canonical: "/",
  },
  authors: [{ name: SITE_CONFIG.name, url: SITE_CONFIG.domain }],
  creator: SITE_CONFIG.name,
  openGraph: {
    type: "website",
    url: SITE_CONFIG.domain,
    siteName: "pavan-sankiliraj.cv",
    title: pageTitle,
    description: SITE_CONFIG.bio,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: SITE_CONFIG.bio,
  },
};

export const viewport: Viewport = {
  themeColor: "#E6E5E0",
};

const bootInitScript = `
(function() {
  try {
    var saved = localStorage.getItem("astral-theme");
    var theme = saved === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (sessionStorage.getItem("astral-boot-seen") === "1" || reduced) {
      document.documentElement.dataset.bootSeen = "1";
    }
  } catch (e) {
    document.documentElement.dataset.theme = "light";
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${syne.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootInitScript }} />
      </head>
      <body className="bg-canvas text-ink font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:inline-flex focus:min-h-[44px] focus:items-center focus:bg-accent focus:px-4 focus:text-sm focus:font-medium focus:text-accent-ink"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
