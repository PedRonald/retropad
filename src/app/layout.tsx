import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RetroPad — Emulador no Navegador",
  description: "Emulador de consoles retrô (NES, SNES, GBA, Genesis, N64, PSX) que roda 100% no navegador. Biblioteca offline com IndexedDB, save states e controles remapeáveis.",
  keywords: ["emulador", "retro", "NES", "SNES", "GBA", "Genesis", "N64", "PSX", "browser", "EmulatorJS"],
  authors: [{ name: "RetroPad" }],
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "RetroPad — Emulador no Navegador",
    description: "Jogue clássicos retrô direto no browser. Sem instalar nada.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RetroPad — Emulador no Navegador",
    description: "Jogue clássicos retrô direto no browser. Sem instalar nada.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
