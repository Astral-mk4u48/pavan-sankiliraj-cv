import type { Metadata } from "next";
import { SITE_CONFIG } from "@/data/portfolio";
import "./globals.css";

export const metadata: Metadata = {
  title: `${SITE_CONFIG.name} — Full-Stack Developer & Systems Builder`,
  description: SITE_CONFIG.bio,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-page text-ink font-sans antialiased">{children}</body>
    </html>
  );
}
