---
doc: marca
fonte-de-verdade: doc
controla:
  - lib/site.ts
  - lib/seo.ts
  - app/layout.tsx
  - components/JsonLd.tsx
  - app/sitemap.ts
  - app/robots.ts
  - app/opengraph-image.tsx#texto
  - app/privacidade/page.tsx
  - components/Footer.tsx
  - app/contacto/page.tsx
  - components/InstagramLink.tsx
relacionado:
  - docs/03-simbolo-e-logotipo.md
---

# A marca

## O nome

**DevPlus** — uma palavra, D e P maiúsculos. É assim que se escreve em **todo o
texto corrido**: páginas, metadata, emails, propostas.

**`Dev+` é exclusivamente o logótipo.** Nunca aparece em texto corrido.

Errado, sempre: ~~Dev Plus~~, ~~devplus~~, ~~DEV+~~, ~~Devplus~~, ~~D+~~.

O "+" não é decoração: significa o que acrescentamos a cada projeto. É de onde vem
o destaque do h1 ("Web design que **soma** ao teu negócio"). Copy nova pode jogar
com _somar_, _acrescentar_, _mais_ — mas sem forçar. Uma piada de "+" por página
é o limite.

> A linha "Vamos somar ao teu próximo projeto" era o segundo exemplo disto e
> **saiu em setembro de 2026**: era o título do rodapé, e ficava a três centímetros
> de outro convite com outro CTA para o mesmo sítio. O site passou a ter um
> convite só — ver "O rodapé é o fecho do site", abaixo.

## Os dados

Tudo vive em **`lib/site.ts`**. Não escrevas nenhum destes valores à mão noutro
ficheiro; importa-os. Se precisas de um dado novo, acrescenta-o lá.

| Campo             | Valor                                       |
| ----------------- | ------------------------------------------- |
| `name`            | DevPlus                                     |
| `domain` / `url`  | devplus.pt / https://devplus.pt             |
| `email`           | support@devplus.pt                          |
| `emailFrom`       | Site DevPlus <formulario@send.devplus.pt>   |
| `tagline`         | Feito à medida para o teu negócio.          |
| `city`            | Porto                                       |
| `locale` / `lang` | pt_PT / pt-PT                               |

O `email` é a caixa que lemos — é ele que aparece no rodapé, em `/contacto`, em
`/privacidade` e nos dados estruturados.

O `emailFrom` **nunca aparece no site**: é só o remetente com que o Resend envia
as submissões do formulário para a nossa caixa. Vive num subdomínio de propósito
— ver `docs/04`, "O formulário de contacto".

### Não há morada, e isso escreve-se

O estúdio está a começar e não tem sede. **Não inventes uma**, nem NIF, nem
código postal: a morada de um negócio tem de bater certo, carácter a carácter,
entre o site, o Perfil de Empresa do Google e as redes — e uma morada inventada
é pior do que morada nenhuma, porque dá aparência de solidez sem a substância.

O que é verdade é a cidade. `site.city` é o único sinal geográfico que o site dá,
e é o que os dados estruturados dizem (`areaServed`). Quando houver sede, entra
aqui, em `lib/site.ts`, em `app/privacidade/page.tsx` e no `address` do JSON-LD,
no mesmo PR.

### A geografia fica fora do texto visível

**Decidido em agosto de 2026: a DevPlus trabalha para todo o país, e o site
escreve-se assim.** O `<title>`, a `description` e o `<h1>` da homepage **não
levam a localidade**, e isso é uma decisão, não uma lacuna.

A alternativa era apostar no local — pôr "Porto" no título e na descrição para
apanhar quem procura *"web design porto"*, e abrir um Perfil de Empresa do
Google. Não se escolheu, por duas razões: o trabalho faz-se à distância e não
ganha nada em limitar-se a uma cidade, e o Perfil de Empresa exige **morada
verificável** — que a secção acima explica porque é que não existe.

**As duas não se juntam.** Um título que tenta apanhar a cidade e o país não
apanha nenhum dos dois. Se um dia se quiser inverter, inverte-se por inteiro: a
localidade entra no título, na descrição e numa menção natural no corpo, e o
`areaServed` alinha-se com o que o texto passar a dizer — nunca metade.

O `areaServed` do `components/JsonLd.tsx` fica como está, e não contradiz isto:
diz `City: Porto` **e** `Country: Portugal`. A cidade é onde estamos, o país é
até onde vamos. É uma afirmação de facto, não uma aposta em pesquisa local.

Consequência prática: **o esforço de SEO vai para os termos do serviço, não para
a geografia.** Se estiveres a pensar acrescentar uma cidade a um título para
"aparecer mais", é isto que estás a desfazer.

## Os telefones

`team` em `lib/site.ts`: três pessoas, três telemóveis, cada um com o nome de
quem atende. Um estúdio de três pessoas que publica um número anónimo está a
esconder a única vantagem que tem sobre uma agência.

- O `phone` escreve-se **como se lê**, com espaços (`916 416 063`). É essa a
  grafia que aparece no site.
- O `href` do `tel:` **deriva** por `telHref()` — `+351916416063`. Nunca
  escrevas o número em duas grafias: divergem à primeira correção.
- Aparecem em `/contacto` e no `contactPoint` dos dados estruturados. Se
  entrarem no rodapé algum dia, saem do mesmo sítio.
- No `/contacto` cada número leva um **retrato plano** (`components/Avatar.tsx`),
  desenhado a partir do `avatar` de cada pessoa em `team`: Rodrigo — pele
  clara, cabelo loiro liso; Gonçalo — pele clara, caracóis castanhos; Tomás —
  pele morena, caracóis pretos. É uma ilustração, não uma fotografia, e é
  decorativa: o nome está escrito ao lado. As cores são a exceção de paleta
  do docs/02.

## Redes sociais

Vivem em `socials` (`lib/site.ts`). O `href` é o interruptor:

- `href` ausente → renderiza como texto esbatido, sem `<a>`;
- `href` preenchido → passa a link automaticamente, sem tocar em JSX.

| Rede      | Estado                                          |
| --------- | ----------------------------------------------- |
| Instagram | existe desde agosto de 2026 — `@devplus.pt`     |
| Facebook  | existe desde agosto de 2026                     |
| WhatsApp  | por criar, continua sem `href`                  |

O LinkedIn foi retirado.

O Facebook da DevPlus é a **Página "DevPlus - WebDeveloper"**, que pertence ao
portfólio de empresa "DevPlus" no Meta Business Suite e tem o Instagram
`@devplus.pt` associado. É para lá que vão os posts do Instagram. Existe também
um perfil solto, "Dev Plus", criado à parte e vazio: **não é esse**. Até
dezembro de 2026 o site apontava para ele, por engano.

O `href` do Facebook é um `profile.php?id=…`, porque a Página não tem username.
**Quando tiver**, troca-o pelo curto — sobrevive a mudanças de id e é melhor
sinal do que uma URL com query string.

Estes `href` não servem só o rodapé: alimentam o **`sameAs`** dos dados
estruturados, que é o que diz ao Google que estas contas e o site são a mesma
entidade. Um `href` errado é pior do que `href` nenhum — abre-o no browser antes
de o escrever.

Uma rede sem `href` aparece no rodapé como "WhatsApp · em breve": sem o
aviso, lia-se como um link que não abria nada.

**Quando o WhatsApp existir:** acrescenta o `href` e reescreve o parágrafo em
`app/contacto/page.tsx`, que hoje diz que só ele falta (o "em breve" do rodapé
sai sozinho).

## Tom de voz

O registo é **caloroso e próximo**: escreve-se como quem fala com um cliente à
mesa, não como quem manda uma proposta. Personalidade sim, graçola forçada não.

- **Português de Portugal**, tratamento por **"tu"**. Nunca "você", nunca PT-BR.
- Direto e concreto. "Mudas o preço num sítio e muda em todo o lado" vale mais do
  que "solução integrada de gestão de conteúdos".
- Sem superlativos de agência: nada de "soluções inovadoras", "excelência",
  "parceiro estratégico", "à medida das suas necessidades".
- Frases curtas. Se uma frase tem duas vírgulas e um travessão, parte-a.
- Acentuação sempre correta — nunca "nao", "servicos", "ecra".

### Para quem escrevemos

**Decidido em dezembro de 2026: a DevPlus faz sites para qualquer tipo de
negócio.** Não nos apresentamos como estúdio de restaurantes, bares ou stands —
o cliente-alvo é quem tem um negócio, seja ele qual for. Não é uma agência nem
um developer.

- **Não se enumeram setores** como definição ("restaurantes, stands, empresas de
  serviços"): uma lista diz a quem não está nela que não é para si. Quando é
  preciso um exemplo, mostra-se variedade — "de uma confeitaria a um stand
  automóvel".
- **Os casos reais continuam a ser casos reais.** A secção do Café Preguiça na
  home mostra o QR code e o NFC porque é o que lá se fez; não é a definição do
  estúdio. O serviço de menus fala de "ementa, tabela de preços ou montra".
- **Nada de jargão** — "design system", "CMS", "SEO", "analytics", "copy",
  "back-office", "Next.js" — em texto que o cliente lê: nem no corpo, nem nos
  pacotes, nem nas etiquetas dos serviços. O que lá está diz o benefício
  ("Pronto para o Google", "Painel de gestão opcional"). O painel chama-se
  sempre **painel de gestão**. Só as `services` de um projeto, que são os nomes
  de `lib/services.ts`, ficam como estão.

O bom teste: a frase diz alguma coisa a quem tem um negócio, seja ele um café ou
uma oficina? "Performance, acessibilidade e SEO são o ponto de partida" não diz.
"Um site que demora a abrir perde o cliente antes de lhe mostrar o que vendes"
diz.

### Começar pela dor, não pela lista

Uma boa frase deste site nomeia um problema que o cliente reconhece e só depois
apresenta a solução. É por isso que a abertura da home acaba em "um painel para
mudares preços, fotos e textos **sem ligar a ninguém**" — a dor de depender de
alguém para mudar o próprio site — e não numa lista do que fazemos. É a frase
que nos distingue: não a escondas na metadata.

### Repetições a vigiar

Fórmulas que já se gastaram por aparecerem em demasiados sítios. Antes de usar
uma destas, procura no repositório quantas vezes já lá está:

| Fórmula                    | Onde pode ficar                              |
| -------------------------- | -------------------------------------------- |
| "de raiz" / "sem templates" | uma vez, em `/sobre` (como etiqueta, "Design próprio") |
| "24 a 48 horas úteis"      | `/contacto` e o estado de sucesso do formulário |
| "o que tens em mente"      | **só** o título do convite do rodapé (`components/Fecho.tsx`) |
| "à medida"                 | a `tagline` e a `description`; no resto, diz-se de outra maneira |
| CTA para `/contacto`       | navegação "Vamos conversar", hero "Falar connosco", rodapé "Começar a conversa"; nos CTA dentro das páginas, varia |

## Metadata

O título global usa uma promessa próxima, em vez da designação corporativa
do estúdio. A tagline vive em `lib/site.ts`; `fullTitle` junta-lhe a marca
para o título da homepage e os cartões de partilha, incluindo o texto alternativo.
A descrição mantém os serviços concretos para contextualizar o que fazemos.

**A metadata de uma página faz-se com `pageMetadata()`, de `lib/seo.ts`.** Não se
escreve um objeto `metadata` à mão, e não se escrevem títulos literais — o
título, a `description` e o `path` entram uma vez e saem no `<title>`, no
canónico, no Open Graph e no cartão do Twitter, todos coerentes por construção.

```ts
export const metadata = pageMetadata({
  path: "/servicos",
  title: "Serviços",
  description: "…",
});
```

O `path` escreve-se relativo (`"/servicos"`), que o `metadataBase` resolve para
o domínio de `lib/site.ts`. Nos casos de estudo é o `generateMetadata` a chamar
a mesma função, com `type: "article"` e a capa do projeto em `images`.

### Porque é que isto é uma função e não uma convenção

Porque a convenção falhou duas vezes, do mesmo alçapão. **O que está no
`metadata` do `app/layout.tsx` é herdado por todas as páginas que não o
sobreponham**, e o `openGraph` é substituído *por inteiro* quando uma página o
declara — não há merge de campos.

- Até agosto de 2026 o layout tinha `alternates: { canonical: "/" }`. Resultado:
  `/servicos`, `/portfolio`, `/sobre`, `/contacto` e `/privacidade` anunciavam-se
  todas como cópias da homepage — a pedir ao Google que as deixasse cair. O
  Search Console confirmou-o com o motivo _"Página alternativa com etiqueta
  canónica correta"_.
- Corrigido o canónico, ficou o gémeo: `openGraph` e `twitter` no layout faziam
  qualquer partilha de `/servicos` mostrar o **título, a descrição e o URL da
  homepage**. Só se deu por isso a verificar produção depois do deploy.
- E havia um terceiro, ao contrário: os casos de estudo declaravam `openGraph`
  próprio, e por isso **perdiam o cartão global** — o `a-barraquinha-nova`, que
  não tem capa, estava sem `og:image` nenhum, apesar de um comentário no código
  garantir o contrário.

A lição não é "não te esqueças do `openGraph`" — foi exatamente isso que falhou.
É que **não deve haver três sítios onde escrever a mesma coisa.**

### As duas regras que sobram

1. **Página nova, `pageMetadata()` novo.** Sem ele a página não fica errada,
   fica invisível — e partilhá-la mostra o cartão de outra.
2. **O `openGraph` do layout fica sem `url`, de propósito.** É só a rede de
   segurança do `not-found`. Um `url` ali era herdado por quem falhasse a regra
   1, e um `og:url` errado é pior do que nenhum: manda a plataforma atribuir a
   partilha à página errada. Ausente, a plataforma usa o URL que foi buscar.

O cartão social global vive em `app/opengraph-image.tsx`, mas o `alt` e o `size`
vêm de `lib/seo.ts` — a rota consome-os, não os define. Ver `docs/03`.

Desde 20/10/2026, a rota serve a arte glossy aprovada em
`public/social/banner-glossy-20261020.png`, a 1200×630. O texto na imagem é
“A tua próxima presença digital.”, com “digital” destacado, e
“Feita à medida para somar.”. O domínio e o monograma estão incorporados
na arte aprovada: se a identidade em `lib/site.ts` mudar, substituir também
este bitmap. O título textual de partilha continua a derivar da tagline.

## Sitemap

`app/sitemap.ts` lista as seis páginas fixas e um caso de estudo por projeto, com
`priority` e mais nada. **O `lastModified` é opcional por decisão, não por
esquecimento.**

A primeira versão punha a data da build em todas as URLs. Isso anunciava ao Google
que o site inteiro tinha mudado de cada vez que se faz deploy — e um sinal falso
vale menos do que sinal nenhum, porque ensina o Google a ignorar o campo. Foi
retirado.

Nenhuma das datas que o repositório já tem serve de substituto:

- o `year` de `lib/projects.ts` é o ano do **trabalho**, não o dia em que o texto
  foi escrito. Daria `2026-01-01` a seis projetos: uma data que nunca aconteceu;
- o histórico do git dá a mesma data aos seis, porque vivem todos no mesmo
  ficheiro.

Por isso a única data aceite é o **`updatedAt` de cada projeto** — `YYYY-MM-DD`,
escrito à mão quando o caso de estudo é reescrito. Quem não o tiver não emite
`<lastmod>`, e é o caso de todos hoje. A ausência é uma resposta legítima: o
Google lê-a como "não sei", não como "nunca mudou".

**As páginas fixas continuam sem data**, e ficam assim até haver algo que saiba
dizer quando mudaram de facto. Não lhes ponhas a data da build para "ficarem
completas" — é a mesma armadilha, com outro nome.

> Preencher `updatedAt` em massa desfaz isto por inteiro. A regra de quando o
> escrever está no `docs/06`.

## Privacidade

`app/privacidade/page.tsx` é um documento legal, e a regra aqui é diferente da do
resto do site: **cada frase tem de ser verdade no dia em que está publicada.**

Duas consequências práticas:

- **Os subcontratantes dizem-se pelo nome.** O RGPD pede transparência sobre quem
  trata os dados, e "por exemplo, um serviço de email" não é transparência. Hoje
  são dois: a **Vercel** (alojamento) e a **Resend** (entrega das mensagens do
  formulário). Quem entrar a seguir entra nesta lista no mesmo PR em que passa a
  receber dados — nunca antes, nunca depois.
- **Não descrevas recolha que ainda não acontece.** A secção "Que dados
  recolhemos" descreve o formulário de contacto, e só é verdade porque o
  formulário **envia mesmo** — foi placeholder até agosto de 2026, e nessa altura
  a página estava a descrever o futuro. Se o envio for algum dia desligado, esta
  secção volta atrás com ele. Ver `docs/04-componentes-e-padroes.md`, "O
  formulário de contacto".

- **A identificação do responsável é a DevPlus e o email, e é uma decisão, não
  um esquecimento.** O RGPD quer saber _quem_ trata os dados e _como_ se fala com
  ele; a secção "Responsável pelo tratamento" diz as duas coisas. Não há
  designação social, NIF nem morada na página **de propósito** — não existe sede,
  e a decisão foi não publicar os nomes das três pessoas. Quando houver sociedade
  constituída, entram os três dados de uma vez, vindos de `lib/site.ts`. Até lá,
  não "completes" esta secção a achar que falta alguma coisa: não falta.

A data de "Última atualização" no fim da página muda sempre que o texto mudar.

## O Livro de Reclamações

Prestadores de serviços são obrigados a divulgar o acesso ao **Livro de
Reclamações Eletrónico** — Decreto-Lei n.º 156/2005, alterado pelo Decreto-Lei
n.º 74/2017, que desde 1 de julho de 2018 estendeu a obrigação para lá dos
serviços públicos essenciais. A obrigação nasce de haver **atividade**, não de
haver escritório: a DevPlus fatura a clientes, logo aplica-se.

O link vive em `site.livroReclamacoes` (`lib/site.ts`) e sai no rodapé, ao lado
da Política de Privacidade. Três regras:

- **Tem de estar visível sem ser preciso procurar.** Por isso o rodapé, que
  aparece em todas as páginas, e não uma página só para ele.
- **O selo oficial não se recria.** Descarrega-se da área reservada da
  plataforma, depois do registo, e entra em `public/`. Redesenhá-lo é
  contrafação de um símbolo oficial — e temos um estúdio de design, o que torna
  a tentação maior e o erro pior. Enquanto não houver selo, o link em texto
  cumpre: o que a lei exige é divulgar o acesso.
- **O link pressupõe registo na plataforma.** Um link para o
  `livroreclamacoes.pt` numa empresa que lá não está registada não cumpre nada —
  cria a aparência de cumprimento, que é o pior dos dois mundos, porque o
  consumidor que clica não encontra a entidade.

## O rodapé é o fecho do site

Setembro de 2026. O rodapé deixou de ser a caixa de links que vem depois do
conteúdo: é **o fim do percurso**, e é igual nas seis páginas — a `Curva` para o
laranja, o convite (`components/Fecho.tsx`), e por baixo, no mesmo ground, a
navegação, as redes e o legal. A forma e o movimento estão no `docs/04`; o que é
de marca fica aqui:

- **Um convite, um CTA.** Antes eram dois títulos de convite e dois botões para
  `/contacto` seguidos — o do `home/Fecho` e o do rodapé. Se acrescentares um
  segundo CTA a este bloco, estás a reabrir o defeito.
- **O subtítulo oferece a demo grátis da parte visual** — o compromisso do
  `docs/05`, sem prometer mais. É o argumento que nenhuma agência à nossa volta
  tem, e é aqui que quem chegou ao fim da página decide.
- **O email e as redes vêm de `lib/site.ts`**, como em todo o lado.
- **A marca aqui é o símbolo isolado, não o lockup.** O "+" do `Lockup` é sempre
  `--primary` (`docs/03`), e sobre o ground laranja isso deixa de ser um logótipo
  e passa a ser um buraco no "D". O `Logo` pinta em `currentColor` — é a variante
  que o `docs/03` já prevê para fundos onde o laranja não se lê.
- **O Livro de Reclamações continua no rodapé**, pela mesma razão de sempre: tem
  de estar em todas as páginas sem ser preciso procurar.

## Ao alterar este documento

| Se mudares…                                      | Faz também                                                                                                                                           |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| o nome, o domínio ou o email                     | só `lib/site.ts` — todo o resto importa de lá                                                                                                        |
| o `emailFrom`                                    | `lib/site.ts` **e** o domínio verificado no Resend — um `from` que o Resend não reconhece faz o envio falhar por inteiro. Ver `docs/04`              |
| o que o site recolhe, ou quem trata esses dados  | `app/privacidade/page.tsx` — nomeia o subcontratante e atualiza a data de "Última atualização" no mesmo PR em que o serviço passa a receber dados     |
| as redes (ou acrescentares um `href`)            | `socials` em `lib/site.ts` — o `sameAs` do `JsonLd.tsx` sai de lá sozinho; confirma o texto em `contacto/page.tsx`, que nomeia o que ainda falta     |
| criares uma página nova                          | monta a metadata com `pageMetadata({ path, title, description })` de `lib/seo.ts` — nunca um objeto `metadata` à mão. Ver "Metadata"                 |
| criares uma página nova                          | acrescenta o caminho ao array de `app/sitemap.ts` — as páginas fixas estão lá à mão; só os casos de estudo saem do array de projetos                 |
| a `tagline` (e com ela o título do cartão)       | só `lib/site.ts` — o `fullTitle` e o `alt` do `opengraph-image` derivam de lá por `lib/seo.ts`                                                       |
| para quem escrevemos (qualquer negócio)          | revê `app/sobre/page.tsx`, a `intro` de `app/portfolio/page.tsx`, o rodapé e o `blurb` de "Menus & Ecrãs Digitais" — nenhum enumera setores |
| quereres apostar em pesquisa local               | é reverter a decisão de "A geografia fica fora do texto visível" — lê-a primeiro; muda o título, a descrição, o corpo e o `areaServed`, ou nenhum   |
| a `tagline` ou a `description`                   | `lib/site.ts`; confirma o cartão social em `/opengraph-image`                                                                                        |
| um telefone, ou quem atende                      | `team` em `lib/site.ts` — `/contacto` e o `contactPoint` do JSON-LD saem de lá sozinhos                                                              |
| passar a haver sede ou sociedade constituída     | `lib/site.ts`, o `address` em `components/JsonLd.tsx`, e a identificação (designação social, NIF, morada) em `app/privacidade/page.tsx` — no mesmo PR |
| passar a haver selo oficial do Livro de Reclamações | põe o ficheiro em `public/`, troca o texto pelo selo em `components/Footer.tsx` — descarregado da plataforma, nunca redesenhado                    |
| a forma de escrever o nome                       | `docs/03` (o lockup) e o `aria-label` em `components/Wordmark.tsx`                                                                                   |
| o convite do fecho (título, subtítulo ou CTA)    | `components/Fecho.tsx` — é o único convite do site, e a forma dele está no `docs/04`. Se o puseres a dizer o mesmo que outro CTA da página, é o defeito do #73 outra vez |
| o tom de voz                                     | revê `components/home/HeroHome.tsx`, `app/sobre/page.tsx`, os `blurb` em `lib/services.ts` e os pontos de `lib/packages.ts`                        |
| a morada, o telefone ou qualquer dado da empresa | `lib/site.ts` **e** `components/JsonLd.tsx` — os dados estruturados dizem ao Google quem é a DevPlus, e uma divergência ali é pior do que a ausência |
| criares uma zona interna, fechada por login      | mantém-na fora de `app/sitemap.ts` e põe-na no `disallow` de `app/robots.ts` — não é conteúdo, e o que lá está atrás do login são dados de clientes. Ver `docs/07` |
| o que guardamos sobre clientes no Estúdio        | `app/privacidade/page.tsx` ("Se fores nosso cliente" e "Partilha com terceiros") e sobe a data de "Última atualização" no mesmo PR. Ver `docs/07` |
| o que o Estúdio anota sobre quem entra           | `app/privacidade/page.tsx` ("Se tentares entrar na nossa ferramenta interna") e sobe a data de "Última atualização" no mesmo PR. Ver `docs/07`, "As Sessões" |

## Dados estruturados

`components/JsonLd.tsx` publica três coisas: a organização (em todas as páginas,
a partir do `layout`), as perguntas frequentes (em `/servicos`) e, em cada caso de
estudo, o trabalho mais o rasto de navegação. Todos os campos vêm de `lib/site.ts`
e de `lib/projects.ts` — **não escrevas valores à mão neste ficheiro**, é a mesma
regra do resto do doc. Depois de mexer, passa o output pelo Rich Results Test.

## Home de outubro de 2026

O hero mantém "Web design que soma ao teu negócio" num único h1 visível. A
navegação passa a destacar o destino ativo e usa "Vamos conversar" no CTA. O
convite do rodapé mantém texto e destino, com a escala `home-heading` e uma
régua a separar os contactos, sem criar outro fecho.

## O Instagram com o perfil

Outubro de 2026. Onde o site identifica a conta — navegação (a partir de
1280px), menu do telemóvel, portfólio, contacto e rodapé — o Instagram aparece
como "Instagram · @devplus.pt". O perfil sai do próprio `href` em `socials`
(`perfil()` em `lib/site.ts`), e o link é o `components/InstagramLink.tsx`.
Nunca se escreve o endereço nem o nome à mão.

### Revisão visual das interiores

A política mantém integralmente texto, contactos e data; recebeu apenas
índice de âncoras para navegação e acabamento mate estático. O contacto mantém
`ContactForm`, validação e envio reais; o fundo acetinado é decorativo e não
recebe interatividade. Os dados continuam todos em `lib/site.ts`.
