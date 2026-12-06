import type { NextConfig } from "next";
import { site } from "./lib/site";
import { slugsOcultos } from "./lib/projects";

const emDesenvolvimento = process.env.NODE_ENV === "development";

/**
 * A Content-Security-Policy do site.
 *
 * Os dois `'unsafe-inline'` são deliberados, e é preciso perceber porquê antes
 * de alguém os tentar tirar por higiene:
 *
 * - O Next injeta os dados de hidratação em `<script>` inline cujo conteúdo
 *   muda de página para página. Não há hash estável para eles. Juntam-se-lhes o
 *   script que marca `js` no `<html>` (app/layout.tsx) e os `ld+json` do
 *   `components/JsonLd.tsx`.
 * - A alternativa é um nonce por pedido, que obriga o `proxy.ts` a correr em
 *   todos os pedidos e força **renderização dinâmica em todas as páginas** — o
 *   site deixaria de ser estático, ficava mais lento e mais caro de servir.
 * - O que um `'unsafe-inline'` protege é a injeção de script através de
 *   conteúdo de terceiros. Este site não tem nenhum: tudo o que é renderizado
 *   vem de `lib/site.ts`, `lib/projects.ts` e `lib/services.ts`, ficheiros
 *   nossos e versionados. Não há base de dados, não há utilizadores, não há
 *   input de visitante a chegar ao HTML.
 *
 * Ou seja: pagar-se-ia o site inteiro em performance para fechar uma porta que
 * não dá para lado nenhum. Se um dia entrar conteúdo vindo de fora — um CMS,
 * comentários, uma newsletter — esta conta muda e volta-se a fazê-la.
 *
 * **O Estúdio (`/estudio`) não é esse dia, e vale a pena dizer porquê.** Tem
 * base de dados, tem utilizadores e tem input — mas nada disso chega ao browser
 * por fora: as leituras e as escritas correm no servidor (Server Actions e
 * `lib/estudio/*`), o OAuth do GitHub é servidor contra servidor, e o que se
 * renderiza foi escrito por uma das três pessoas que entram lá. Por isso o
 * `connect-src 'self'` fica como está — o browser não fala com a Neon nem com a
 * API do GitHub — e o `img-src 'self'` também, que é a razão por que as fotos
 * do GitHub não aparecem no Estúdio (ver `components/estudio/Responsaveis.tsx`).
 * O dia de refazer esta conta é aquele em que texto de alguém de fora do
 * estúdio chegar a uma destas páginas. Ver docs/07-estudio.md.
 *
 * `'unsafe-eval'` **só em desenvolvimento**: o React usa `eval` para
 * reconstruir as stacks de erro do servidor no browser. Em produção nem o React
 * nem o Next o usam, e por isso não entra.
 *
 * `font-src 'self'` chega e não precisa do `fonts.gstatic.com`: o
 * `next/font/google` (app/layout.tsx) descarrega a Bricolage Grotesque na build
 * e serve-a do nosso domínio. Não há pedido a terceiros em runtime.
 *
 * `img-src` leva `data:` por causa da textura de ruído de `app/globals.css`
 * (um `background-image` em `url(data:image/svg+xml,…)`, que o CSP conta como
 * imagem) e do cartão social; e `blob:` porque o otimizador de imagens do Next
 * o usa. Os ícones do browser são ficheiros servidos, não entram aqui.
 *
 * Ver docs/02-cores-e-tipografia.md (fontes) e docs/04-componentes-e-padroes.md.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${emDesenvolvimento ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

/**
 * Não há `Strict-Transport-Security` aqui de propósito: a Vercel já o serve em
 * todos os domínios com HTTPS. Repeti-lo à mão criava uma segunda fonte de
 * verdade que diverge da plataforma sem ninguém dar por isso.
 */
const cabecalhosDeSeguranca = [
  { key: "Content-Security-Policy", value: csp },
  /* Sem isto, um ficheiro servido com o tipo errado pode ser interpretado como
     script pelo browser. */
  { key: "X-Content-Type-Options", value: "nosniff" },
  /* `frame-ancestors 'none'` acima já cobre isto nos browsers modernos; fica
     para os que ainda não leem CSP. Sem os dois, o site é enquadrável num
     iframe de qualquer domínio, que é como se montam ataques de clickjacking. */
  { key: "X-Frame-Options", value: "DENY" },
  /* Enviamos a origem para fora, nunca o caminho completo. */
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  /* O site não usa nenhuma destas APIs. Declará-lo impede que um script que lá
     chegue um dia as possa pedir. */
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  /* A Vercel serve os ficheiros estáticos com `Access-Control-Allow-Origin: *`
     por omissão — confirmado em produção, tanto no HTML como nas capas.

     Nas páginas isso não expõe nada: é conteúdo público, e quem o quiser ler
     de outro domínio faz um pedido do seu próprio servidor sem passar por CORS
     nenhum. Mas o `*` deixa de ser inofensivo no dia em que houver uma resposta
     que não seja para toda a gente — e a `/api/contacto` está a caminho. Fixar
     a origem agora é mais barato do que descobrir mais tarde que a herdou. */
  { key: "Access-Control-Allow-Origin", value: site.url },
];

const nextConfig: NextConfig = {
  // Pin the workspace root to this project (a stray lockfile in the parent
  // directory was making Next infer the wrong root).
  turbopack: {
    root: __dirname,
  },

  /* Por omissão o Next anuncia-se em `X-Powered-By: Next.js` a cada resposta.
     Não protege nada mantê-lo, e dizer a versão da framework que se corre é
     dizer a quem procura alvos que avisos lhe há de experimentar. */
  poweredByHeader: false,

  /* Só em desenvolvimento. O indicador do Next nasce no canto inferior
     esquerdo, que é o canto do botão sol/lua do tema (docs/02, "Temas"): em
     dev os dois sobrepunham-se e o indicador ficava com os cliques. */
  devIndicators: {
    position: "bottom-right",
  },

  /* Casos que saíram do portfólio em outubro de 2026 (docs/06). Estavam
     publicados e indexados; um 404 deitava fora quem chegasse por pesquisa. */
  async redirects() {
    const sairam = ["mira-mar", "a-barraquinha-nova"].map((slug) => ({
      source: `/portfolio/${slug}`,
      destination: "/portfolio",
      permanent: true,
    }));
    /* Os ocultos (`oculto: true` em lib/projects.ts) podem voltar: 307, para
       o Google e os browsers não guardarem o desvio para sempre. */
    const ocultos = slugsOcultos.map((slug) => ({
      source: `/portfolio/${slug}`,
      destination: "/portfolio",
      permanent: false,
    }));
    return [...sairam, ...ocultos];
  },

  /** Cabeçalhos de segurança em todas as rotas. Ver o comentário da `csp`. */
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: cabecalhosDeSeguranca,
      },
      /* O service worker das notificações do Estúdio (docs/07). Sem cache: o
         browser só procura uma versão nova quando o ficheiro mudou, e um
         service worker velho em cache ficava a mostrar as notificações à
         maneira antiga durante dias. Os cabeçalhos de segurança de cima
         continuam a aplicar-se — a CSP (`script-src 'self'`) já o cobre. */
      {
        source: "/estudio-sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
};

export default nextConfig;
