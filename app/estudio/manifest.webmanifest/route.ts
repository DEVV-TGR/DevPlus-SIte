/** docs: docs/07-estudio.md */
import { BRAND_HEX } from "@/lib/brand";
import { site } from "@/lib/site";

/**
 * O manifesto que faz do Estúdio uma app no ecrã principal.
 *
 * **Vive aqui e não em `app/manifest.ts`**, que o Next ligava a todas as
 * páginas do site: o site público oferecia-se então para instalar como
 * "Estúdio". Assim só o `app/estudio/layout.tsx` aponta para ele.
 *
 * **É público**, ao contrário de tudo o resto do Estúdio: o browser pede o
 * manifesto sem cookies, e não diz nada que não se veja na página de entrada.
 *
 * **`scope: "/"`** e não `/estudio`: a entrada com o GitHub passa por
 * `/api/estudio/auth/callback`, e com o âmbito no `/estudio` esse regresso caía
 * fora da app — no iPhone abria no Safari, que tem outros cookies, e a sessão
 * nunca chegava à app. O `start_url` é que abre no Estúdio.
 *
 * As cores são hex porque um manifesto não lê CSS; vêm do `BRAND_HEX`, que é
 * onde o docs/02 regista os hex duplicados.
 */
export function GET() {
  return Response.json(
    {
      name: "Estúdio DevPlus",
      short_name: "Estúdio",
      description: `A casa onde a ${site.name} se organiza.`,
      lang: site.lang,
      start_url: "/estudio",
      scope: "/",
      display: "standalone",
      background_color: BRAND_HEX.bg,
      theme_color: BRAND_HEX.bg,
      icons: [
        { src: "/estudio/icone-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "/estudio/icone-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
