import type { Metadata } from "next";
import "./app/globals.css";
import "./nexora-brand.css";
import BrandIntro from "./components/BrandIntro";
import NexoraAccountEntry from "./components/NexoraAccountEntry";

export const metadata: Metadata = {
  title: "Nexora — Conectando pessoas, marcas e oportunidades",
  icons: { icon: "/nexora-logo.svg" },
  description: "Descubra criadores, conecte-se a marcas e encontre novas oportunidades na Nexora.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        <BrandIntro />
        <NexoraAccountEntry />
        {children}
      </body>
    </html>
  );
}
