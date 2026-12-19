/** docs: docs/01-marca.md — o nome, o domínio, o email, o telefone e as redes são especificados aí. */

/**
 * Identidade da DevPlus num só sítio. Nada disto se escreve à mão noutro
 * ficheiro — se precisares de um valor novo, acrescenta-o aqui.
 */
export const site = {
  name: "DevPlus",
  domain: "devplus.pt",
  url: "https://devplus.pt",
  email: "support@devplus.pt",
  /** O telemóvel da empresa, um só. Até dezembro de 2026 eram três números
   *  pessoais, um por cada pessoa do estúdio; passou a haver um número da
   *  DevPlus, e é esse o único que se publica. Escreve-se como se lê, com
   *  espaços — é o que aparece no site; o `tel:` deriva por `telHref`. É também
   *  o número do WhatsApp Business (o link em `socials`). Ver docs/01. */
  phone: "937 131 678",
  /** Remetente das submissões do formulário. Não é uma caixa que alguém leia —
   *  é a identidade de envio verificada no Resend. Vive num subdomínio para não
   *  colidir com o SPF do webmail em `devplus.pt`. Ver docs/04. */
  emailFrom: "Site DevPlus <formulario@send.devplus.pt>",
  tagline: "Feito à medida para o teu negócio.",
  description:
    "Sites, lojas online e plataformas feitos à medida do teu negócio — com um painel de gestão para mudares preços, fotos e textos sem ligar a ninguém.",
  /** Não há sede nem morada: o estúdio está a começar e trabalha à distância.
   *  A cidade é o único sinal geográfico verdadeiro que temos, e é o que os
   *  dados estruturados dizem — inventar uma morada era pior do que não ter
   *  nenhuma. Ver docs/01. */
  city: "Porto",
  locale: "pt_PT",
  /** `pt-PT` e não `pt`: o site é português de Portugal, e é isso que o
   *  `<html lang>` deve dizer a leitores de ecrã e tradutores. */
  lang: "pt-PT",
  /** Livro de Reclamações Eletrónico. Prestadores de serviços são obrigados a
   *  divulgar o acesso à plataforma (DL 156/2005, alterado pelo DL 74/2017).
   *  O link só cumpre a obrigação se a DevPlus estiver registada lá — o link
   *  sem registo cria aparência de cumprimento, que é pior. Ver docs/01. */
  livroReclamacoes: "https://www.livroreclamacoes.pt/inicio",
} as const;

/** `href` ausente = a conta ainda não existe; renderiza-se sem link.
 *  `sameAs: false` = é um link, mas não é um perfil: fica fora dos dados
 *  estruturados (ver `components/JsonLd.tsx`). */
export type Social = { label: string; href?: string; sameAs?: false };

/** `937 131 678` -> `+351937131678`. É o formato que o `tel:` e o schema.org
 *  querem, e o único que funciona para quem liga de fora de Portugal. */
export const telHref = (phone: string) => `+351${phone.replace(/\s/g, "")}`;

/**
 * O Instagram e o Facebook existem desde agosto de 2026; o WhatsApp Business
 * desde dezembro de 2026.
 *
 * Estes `href` não são só links no rodapé: alimentam o `sameAs` dos dados
 * estruturados (`components/JsonLd.tsx`), que é o que diz ao Google que estas
 * contas e o site são a mesma entidade. Um `href` errado aqui é pior do que
 * `href` nenhum — confirma-o no browser antes de o escrever.
 */
export const socials: Social[] = [
  { label: "Instagram", href: "https://www.instagram.com/devplus.pt/" },
  {
    label: "Facebook",
    // A Página "DevPlus - WebDeveloper", a do portfólio de empresa, que recebe
    // os posts do Instagram. Não o perfil "Dev Plus" (id 61592793399224), que
    // está vazio. URL sem username: quando a Página tiver um (`/devplus.pt`),
    // troca aqui, porque é mais curto, sobrevive a mudanças de id e lê-se melhor.
    href: "https://www.facebook.com/profile.php?id=61593081512773",
  },
  {
    label: "WhatsApp",
    // O link de mensagem do WhatsApp Business: abre uma conversa com o
    // `site.phone`. Não é uma página de perfil, por isso não entra no `sameAs`.
    href: "https://wa.me/message/CMDMWE762B7MJ1",
    sameAs: false,
  },
];

/**
 * O perfil de uma rede, tirado do próprio `href`: `@devplus.pt` do Instagram.
 * Escreve-se onde o site identifica a conta (navegação, contactos, rodapé,
 * portfólio) sem a repetir à mão — se o `href` mudar, o nome muda com ele.
 */
export function perfil(s: Social): string | null {
  if (!s.href || s.label !== "Instagram") return null;
  const nome = new URL(s.href).pathname.split("/").filter(Boolean)[0];
  return nome ? `@${nome}` : null;
}

export const instagram = socials.find((s) => s.label === "Instagram" && s.href);
