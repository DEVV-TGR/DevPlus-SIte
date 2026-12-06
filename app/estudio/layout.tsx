/** docs: docs/07-estudio.md */
import type { Metadata, Viewport } from "next";
import { BRAND_HEX } from "@/lib/brand";

/**
 * O invólucro de todo o Estúdio, entrada incluída.
 *
 * O site público não aparece aqui — a `Nav` e o `Footer` desligam-se em
 * `/estudio` (ver `components/CascaDoSite.tsx`). O topo, as secções e a
 * transição estão um nível abaixo, em `app/estudio/(dentro)/`, para a entrada
 * ficar sem eles.
 *
 * **Não se usa `Section`**, e é uma exceção assumida a docs/04: o `Section`
 * codifica o ritmo vertical do site de marketing (`pt-16 sm:pt-24 lg:pt-32`),
 * que numa ferramenta de trabalho é meio ecrã de vazio antes de se ver o
 * primeiro projeto. O ritmo do Estúdio está no `<main>` de
 * `app/estudio/(dentro)/layout.tsx`, uma vez — as páginas por baixo não voltam
 * a escrever padding nenhum.
 */

export const metadata: Metadata = {
  /* Cinto e suspensórios com o `disallow` de `app/robots.ts`: o robots.txt é um
     pedido, isto é uma instrução, e um motor que ignore o primeiro respeita o
     segundo. Ver docs/01. */
  robots: { index: false, follow: false },
  title: "Estúdio",
  /* O Estúdio instala-se no ecrã principal, como uma app, para as notificações
     da manhã — no iPhone, sem isto, não há notificações. O manifesto e os
     ícones vivem só aqui: o site público não se oferece para instalar. Ver
     "As notificações" no docs/07. */
  manifest: "/estudio/manifest.webmanifest",
  icons: { apple: "/estudio/icone-180.png" },
  appleWebApp: { capable: true, title: "Estúdio", statusBarStyle: "black-translucent" },
};

/* A cor da barra do sistema na app instalada — o fundo da marca, do
   `BRAND_HEX` (docs/02). */
export const viewport: Viewport = { themeColor: BRAND_HEX.bg };

export default function EstudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-dvh">{children}</div>;
}
