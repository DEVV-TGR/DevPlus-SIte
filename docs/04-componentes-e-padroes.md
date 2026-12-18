---
doc: componentes-e-padroes
fonte-de-verdade: codigo
controla:
  - lib/motion.ts
  - components/home/ComoTrabalhamos.tsx
  - components/home/ProvaCarrossel.tsx
  - components/home/ServicosMostra.tsx
  - components/ui/Button.tsx
  - components/ui/Container.tsx
  - components/ui/Section.tsx
  - components/ui/ProjectCard.tsx
  - components/Reveal.tsx
  - components/Fecho.tsx
  - components/Footer.module.css
  - components/Marquee.tsx
  - components/ProjectsMarquee.tsx
  - components/PageHero.tsx
  - components/paginas/Capa.tsx
  - components/paginas/ServicosAcordeao.tsx
  - components/paginas/PortfolioIndice.tsx
  - components/paginas/Ambiente.tsx
  - components/paginas/PacotesBancada.tsx
  - components/paginas/Carril.tsx
  - components/paginas/paginas.module.css
  - components/home/Pacotes.tsx
  - components/home/NaMesa.tsx
  - lib/carrossel.ts
  - components/Providers.tsx
  - components/Nav.tsx
  - components/PackagePlates.tsx
  - components/ContactForm.tsx
  - lib/contacto.ts
  - app/api/contacto/route.ts
  - components/Testimonials.tsx
  - lib/testimonials.ts
  - app/page.tsx#ordem-das-seccoes
  - components/home/Curva.tsx
  - components/home/ServicosMostra.tsx
  - components/home/ComoTrabalhamos.tsx
  - lib/motion.ts
relacionado:
  - docs/02-cores-e-tipografia.md
---

# Componentes e padrões

**Fonte de verdade: o código.** Este doc não repete props — descreve quando usar
cada primitivo e o que nunca fazer. Para a assinatura exata, lê o ficheiro.

Regra geral: **não escrevas markup de layout à mão** se já existe primitivo.
Uma `<section>` com padding próprio ou um `<div class="max-w-6xl mx-auto">` novo
é sinal de que devias ter usado `Section` ou `Container`.

## Os primitivos

| Componente        | Para que serve                                                             | Nunca                                                                                      |
| ----------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `ui/Container`    | largura máxima (`max-w-6xl`) e padding lateral                             | criar outro wrapper de largura                                                             |
| `ui/Section`      | espaçamento vertical entre blocos; `top`/`bottom` desligam cada metade      | pôr padding vertical à mão, ou tentar anulá-lo com `pt-0` — ver abaixo                     |
| `ui/Button`       | 4 variantes: `primary`, `outline`, `ghost`, `contraste` (esta só sobre o ground laranja) | usar `<a>` cru com classes de botão; links externos já são detetados pelo `http` no `href`; e usar o `primary` sobre o laranja, onde ele desaparece |
| `ui/ProjectCard`  | um projeto na grelha (capa, etiquetas, serviços)                           | duplicar o card noutra página                                                              |
| `Reveal`          | aparecer no scroll (fade + 16px)                                           | envolver cada elemento; envolve o bloco                                                    |
| `Marquee`         | faixa horizontal infinita, decorativa                                      | pôr lá conteúdo que importe — é `aria-hidden`                                              |
| `ProjectsMarquee` | a faixa de projetos da página inicial: conteúdo real, focável e arrastável | usá-lo para decoração — para isso é o `Marquee`; e pôr `gap` no track, que parte o ciclo   |
| `PageHero`        | cabeçalho da `/privacidade` — texto que não precisa de composição           | usá-lo nas quatro páginas que ganharam capa própria; para essas é o `paginas/Capa`         |
| `paginas/Capa`    | a capa de uma página interior: um ecrã só, com o título a ocupá-lo, e o ambiente do atelier por trás (`ambiente`: `pleno`, `margens`, `espelho`) | pôr-lhe uma figura — a figura é o pico da inicial e repeti-la em cinco capas gasta-a. O ambiente é profundidade, não figura |
| `paginas/ServicosAcordeao` | os seis serviços, em colunas que abrem uma de cada vez             | usá-lo na inicial: lá os serviços apresentam-se um a um, aqui catalogam-se                  |
| `paginas/PortfolioIndice`  | o trabalho em índice, com a capa do ativo numa moldura fixa        | voltar a pôr aqui a grelha de `ProjectCard` — diz o mesmo que a fila da página inicial      |
| `paginas/Ambiente` | o `AtelierBackdrop` (docs/10) numa camada negativa, por baixo do "+" do `Cruz` | usá-lo numa secção com `bg-*` próprio (fica tapado pelo fundo dela); ligar-lhe o rato (`alvo`) por trás de campos ou de texto legal |
| `paginas/PacotesBancada` | "Por onde podemos começar" na `/servicos`: três placas `MaterialSurface` com um objeto pequeno cada | pôr o objeto a mandar na leitura, esconder texto atrás de hover, ou desalinhar os títulos das três placas |
| `home/HeroHome`   | a capa da página inicial                                                   | reutilizar noutro sítio; e pôr o título em dois elementos — ver abaixo                    |
| `home/Cruz`       | o "+" que atravessa uma página. `postos` muda o percurso                    | dar-lhe os mesmos postos em duas páginas — o que gasta o gesto é repeti-lo **igual**       |
| `home/Curva`      | o corte entre dois capítulos                                               | pôr uma linha reta no lugar dela; e usá-la sem `de`, que deixa passar o fundo do `body`     |
| `home/ComoTrabalhamos` | os quatro passos: cards que se acumulam em computador, fila horizontal no telemóvel | transformá-los numa grelha — a acumulação é o ponto; e dar-lhes a pilha no telemóvel, onde não cabe |
| `home/ProvaCarrossel`  | o trabalho feito, num carrossel de vidro que anda sozinho a cada 2 s, sem prender a página | voltar a pinar a página a ele; tirar o botão de pausa (WCAG 2.2.2); usá-lo para hierarquia |
| `home/ServicosMostra`  | os serviços um de cada vez, com a meia-roda à direita a escolher qual | catalogar aqui os seis — a página inicial apresenta, a `/servicos` cataloga; e trocar o hover pelo clique, em vez de o acrescentar |
| `home/Pacotes`    | por onde um projeto começa                                                 | escrever preços; saem de proposta, ver `docs/05`. E distinguir o destacado só com a etiqueta |
| `Fecho`           | o convite, e é a **cabeça do rodapé** — não uma secção antes dele           | usá-lo fora do `Footer`, ou pôr um segundo CTA neste bloco: é o defeito que ele veio corrigir |
| `Hero` *(sem uso)* | era a capa antiga                                                         | —                                                                                          |
| `Testimonials`    | o que os clientes dizem, na homepage a seguir aos serviços                 | inventar a frase de um cliente para encher a secção — ver abaixo                           |
| `Wordmark`        | o logótipo com link para "/"                                               | ver `docs/03`                                                                              |
| `Lockup` / `Logo` | o logótipo "D+" e o "+" isolado                                            | desenhar o logótipo à mão em SVG — ver `docs/03`                                           |
| `Providers`       | o `refresh` do ScrollTrigger depois do `load` e dos breakpoints            | acrescentar providers sem necessidade; voltar a pôr uma biblioteca de scroll suave (Lenis ou outra) — ver "O scroll é do browser" |

Secções encadeadas levam **`top={false}`** na segunda em diante, para o
espaçamento não duplicar. É o padrão em toda a homepage. Há também
`bottom={false}`, para a secção seguinte encostar a esta — é o que cola a faixa
de projetos à lista de clientes.

> **Nunca `className="pt-0"`.** Esteve assim em 13 sítios e **não funcionava a
> partir dos 640px**: o `pt-0` só ganha ao `py-16`, e as variantes `sm:py-24` e
> `lg:py-32` são escritas depois no CSS gerado, portanto ganhavam de volta. O
> site andou com o dobro do espaço entre secções encadeadas em todo o desktop, e
> nenhum valor que se afinasse no `className` o corrigia — porque o problema não
> era o valor, era uma classe a tentar anular outra da mesma especificidade. Por
> isso o `Section` desliga cada metade por **ausência de classe**, e não por
> `-0`. Se voltares a ver espaço a dobrar, é aqui que se procura.

## A homepage conta uma história

Outubro de 2026. A home preserva o que distingue o remake: a coreografia
conduzida pelo scroll, o leque de cards do processo e a meia-roda dos serviços.
A melhoria não os substitui por uma página estática. A ordem passa a:

| # | Capítulo | Forma |
| --- | --- | --- |
| 0 | Capa | Um h1 visível e oficina digital em profundidade, com dois CTAs |
| 1 | Trabalho | Sete projetos, galeria horizontal conduzida pelo scroll em desktop |
| 2 | Processo | Cards que entram, rodam e se acumulam; fila conduzida pelo scroll em mobile |
| 3 | Serviços | Meia-roda interativa, cenas pinadas, troca por scroll, hover, clique e teclado |
| 4 | Pacotes | Três pontos de partida e uma saída para todos os serviços |

A galeria preserva setas, contador e progresso. Em desktop ≥1024px tem pin com
pausas `comPausa`; escolher uma seta ou usar as teclas move o scroll vertical
para a posição correspondente. Abaixo desse breakpoint e com movimento reduzido,
o percurso é horizontal nativo com snap, sem pin. Não se repetem projetos.
O catálogo e os sete slugs selecionados na home são independentes.

A oficina é um asset ImageGen com alfa e versões WebP. O h1 é um elemento
visível só: o título e a imagem têm áreas próprias, sem sobreposição. O símbolo
não foi gerado: continua a ser o `Logo`. O prompt e os ficheiros estão em
`docs/08-home-remake.md`.

O convite continua integrado no rodapé, igual nas páginas públicas. Os grounds
alternam com `Curva`: bg → paper → bg-deep → bg.

**Nenhuma página tem convite próprio no fim.** O `/portfolio` tinha uma placa
"O próximo pode ser o teu", mesmo antes do convite do rodapé — dois convites
seguidos, o defeito do #73. Saiu em dezembro de 2026: a página acaba no índice
de projetos (`capitulo-fundo`), e a classe `portfolio-fim` faz o
`--fim-ground` passar a `--bg-deep` em `app/globals.css`, como a home faz com
os pacotes. Uma página que acabe noutro ground precisa da mesma regra. O “+” acompanha o percurso
inteiro; nenhuma animação é exigida a quem pede movimento reduzido.

### O percurso do "+" mede-se de zero a `"max"`

O `Cruz` é conduzido pelo scroll da **página inteira**, e é isso que o deixa
sobreviver aos cortes entre capítulos. O ScrollTrigger dele leva `start: 0` e
**`end: "max"`** — e nenhuma das duas alternativas óbvias serve:

- `trigger: document.body` com `end: "bottom bottom"` mede o corpo do documento
  no momento em que o `_refreshAll` do ScrollTrigger tem os pins **revertidos**,
  portanto sem os ~6000 px que a `ComoTrabalhamos`, a `ProvaCarrossel` e a
  `ServicosMostra` acrescentam. Foi assim que o "+" chegou a atingir o último
  posto aos 50% da página e a ficar lá parado o resto do caminho;
- um número, ou uma função que devolva o `maxScroll`, é avaliado uma vez por
  refresh e sofre do mesmo problema.

O `"max"` é o único valor que o GSAP volta a corrigir num **segundo passe**, no
fim do `_refreshAll`, já com os espaçadores dos pins no sítio. Se acrescentares
uma secção pinada à página, o gesto acompanha sozinho.

### A fronteira entre capítulos tem cinco camadas

A `Curva` não é só a forma sólida. São cinco coisas, de baixo para cima: o
ground do capítulo que fica para trás (a prop **`de`**), a forma sólida com a
cor do que chega (`cor`), três **linhas de nível** que sobem para dentro do
capítulo anterior a esbater-se, uma **costura** de pontos cinco unidades acima
da aresta, e o **"+" semeado ao longo dela**.

Tudo o que não é a forma sólida vive **acima** da fronteira, sobre o ground do
capítulo que fica para trás. É o que faz a divisória ler-se como uma margem em
vez de um corte de tesoura — e é o que a distingue de um separador de template,
numa peça que se repete dez vezes no site.

- **O `de` não é opcional por preguiça.** Sem ele a metade de cima do SVG é
  transparente e deixa passar o fundo do `body`: no par claro→escuro da
  `ProvaCarrossel` para os serviços isso punha um corte a régua por cima da
  curva, que é exatamente o que ela existe para não ser.
- **A costura corre acima da aresta, não em cima dela.** Na última passagem o
  capítulo que chega é o próprio laranja, e uma costura laranja sobre laranja
  não existe.
- **O SVG fica em `z-0`.** Chega para tapar o `Cruz`, que está no mesmo plano e
  vem antes no DOM. Com um `z` acima de 1 a curva passa a ser a única superfície
  da página por cima do `.grain-overlay` — e vê-se: uma faixa lisa com uma
  aresta reta a atravessá-la de lado a lado.

#### A curva é dados, não uma string de path

O `d` deriva dos pontos de controlo, e não o contrário. Uma string de path serve
para desenhar e mais nada, e os "+" precisam de saber **por onde é que a curva
passa**. A alternativa — medi-la no browser com `getPointAtLength` — obrigava a
`Curva` a ser componente de cliente e a esperar pelo DOM para desenhar uma coisa
que é estática. Assim os pontos e o traço não podem divergir: são a mesma fonte.

#### O "+" da divisória tem três regras

A geometria vem do `Logo`, que a lê de `lib/brand.ts`. Nunca se redesenha à mão
— ver `docs/03`.

1. **Nada de rotações perto de 45°.** Um "+" a meio caminho é um X, e um X ao
   longo da fronteira lê-se como um botão de fechar. É a mesma regra do `Cruz`,
   e vem do mesmo sítio: do protótipo, onde aconteceu.
2. **Nenhum "+" atravessa a aresta.** Metade laranja sobre o capítulo que fica e
   metade sobre o que chega não se lê como símbolo, lê-se como erro de recorte.
   O `dy` de cada um tem de ser maior do que meia altura do símbolo mais as
   cinco unidades da costura. Foi a primeira versão da lista, e via-se.
3. **A poeira não sobrevive a uma faixa de 60px.** Num ecrã estreito a divisória
   encolhe para o mínimo do `clamp` mas continua a ter 1440 unidades de largura,
   ou seja os "+" ficam quatro vezes mais juntos e com 3px. Medido a 580px: os
   pequenos leem-se como sujidade em cima da costura. Abaixo de `md` ficam só os
   seis maiores.

Os "+" vivem **fora** do SVG. Lá dentro apanhavam o `preserveAspectRatio="none"`,
que estica tudo com a caixa — num ecrã de 390px a divisória é 0.27× em largura e
0.39× em altura, e o símbolo chegava oval. Fora dele são caixas quadradas
posicionadas em percentagem da mesma caixa, e o mapeamento do `viewBox` é linear,
portanto a percentagem dá exatamente o ponto da curva.

#### O acento muda com o ground que fica para trás

Sobre escuro o `--primary` dá ~7.9:1 e lê-se sozinho. Sobre o `--paper` dá
~2.2:1, e a mesma divisória que tem carácter entre dois capítulos escuros ficava
a boiar na passagem da prova para os serviços: os ecos a 0.12 e 0.22 de opacidade
desapareciam. Por isso a prop **`ground="claro"`** troca o acento para
`--primary-strong` e sobe as opacidades — o que se iguala entre as dez passagens
é a **presença**, não o número. Nenhuma das duas cores é nova: são tokens do
`app/globals.css`.

O `ground` não se deduz do `de` porque o `de` é uma string de CSS que o servidor
não resolve. Hoje há **uma só** passagem clara em todo o site: a terceira da
página inicial.

### O fim do site é um bloco só

Setembro de 2026, issue #73. A página inicial **acabava duas vezes**: a
`home/Fecho` — ground laranja, um convite, dois botões — e logo a seguir o
rodapé, com outro título de convite ("Vamos somar ao teu próximo projeto"),
outro botão para `/contacto` e só depois a navegação. Dois grounds, dois
títulos, dois CTAs para o mesmo sítio, um a seguir ao outro. E, depois de uma
página inteira de capítulos com movimento, o último capítulo era o único
completamente parado.

Hoje é **um bloco só**, e é o mesmo nas seis páginas: a `Curva` para o laranja,
o convite (`components/Fecho.tsx`) e, **no mesmo ground**, a navegação, as redes
e o legal. O corte entre o laranja e o rodapé deixou de se ver porque deixou de
haver dois grounds — não é uma emenda melhor feita, é uma emenda que não existe.

O bloco partilha agora um acabamento de metal laranja polido: um único
`MaterialGround finish="metal"` atravessa convite, navegação e legal, **só com
o grão escovado** — as dobras do metal saem, porque em laranja as arestas se
liam como riscas diagonais. O `Footer.module.css` dá o lustro com quatro
camadas largas e de transição longa, sem arestas: um reflexo difuso à
direita, luz de cima, um lustro diagonal suave e a base a recuar para o
`--primary-strong`. A primeira versão tinha dois feixes estreitos e intensos,
que puxavam o olho para as riscas e não para o convite. Sem novas cores nem
animações. A luz desvanece no topo para ligar à `Curva`
no laranja original; a poeira e o CTA conservam o comportamento existente.
O fundo continua opaco e igual nos dois temas. Em cores forçadas, as camadas
decorativas desaparecem.

| | |
| --- | --- |
| Onde vive | `components/Footer.tsx`, montado uma vez em `app/layout.tsx` |
| Quem anima | `components/Fecho.tsx`, o único cliente do bloco |
| O ground | `--primary`, com a `Curva` a trazê-lo de `--bg` |
| O CTA | **um**: "Começar a conversa". O email fica por baixo, a fazer o segundo caminho |

**A `Curva` mudou de dono.** Estava na `app/page.tsx`, ao lado do `Fecho`;
passou para dentro do `Footer`. Por isso o `de` é `var(--bg)` e é o mesmo em
todas as páginas — **as seis acabam num ground `--bg`**, e se alguma passar a
acabar noutro, é a metade de cima daquele SVG que denuncia.

#### O que resolve, resolve com movimento

Quatro gestos, e nenhum deles é a condição de o conteúdo existir:

1. **O título sobe de dentro de uma máscara**, uma linha de cada vez. O `h2`
   continua a ser um elemento só — quem lê com leitor de ecrã recebe a frase
   inteira; as máscaras são `span`s por dentro.
2. **A poeira de "+" converge para a régua** que fecha o convite, e a régua
   desenha-se com ela. É a peça que o `Cruz` andou a atravessar a página a
   pousar: o gesto do site **resolve** em vez de desvanecer.
3. **O subtítulo, o CTA e o email chegam a seguir**, com o `stagger` da casa.
4. **A zona de baixo entra em `Reveal`**, escalonada — o bloco continua a
   acontecer depois da régua.

E dois que respondem ao rato, não ao scroll: o "+" do CTA roda 90° no hover
(a mesma coisa que o `Lockup` faz), e o botão inverte para creme.

**A viagem da poeira mede-se até `"max"`, não até ao fim da banda.** A banda tem
70svh: entre estar toda visível e o fundo dela chegar ao fim do ecrã há menos de
200px de scroll, portanto com `end: "bottom bottom"` a poeira espalhada **nunca
se via** — quem chegasse ao convite já a apanhava reunida. Com `end: "max"` a
viagem acaba exatamente quando a página acaba, que é o que ela quer dizer.

**A poeira tem as mesmas três regras da `Curva`**, e uma quarta que é só dela:

1. Nada de rotações perto de 45° — um "+" a meio caminho é um X.
2. A geometria vem do `Logo`, nunca se redesenha à mão (`docs/03`).
3. Vive **fora** de qualquer SVG esticado, em caixas quadradas.
4. **Nenhuma semente passa de 0,22 de opacidade**, porque ela passa por trás do
   texto a caminho da régua e escurece o ground debaixo dele. Os números estão
   no `docs/02`: a 0,22, o `paper-ink` cai a 4.18:1 e falha, o `primary-ink`
   fica em 4.81:1 — e é por isso que o texto do convite é todo `primary-ink`.

Com `prefers-reduced-motion` a poeira fica onde foi semeada, a régua está
desenhada e o convite lê-se inteiro. O que não há é a viagem.

#### O "+" da página mergulha por baixo do laranja

O `Cruz` é uma camada `fixed` em `z-0` e o rodapé é um ground **opaco**: no
último ecrã o "+" da página não se vê, faça ele o que fizer. Isso não é uma
avaria a corrigir com `z-index` — pô-lo por cima do laranja era pô-lo por cima
do CTA. O último posto passou a **descer e crescer**, como quem passa por baixo,
e quem continua o gesto do outro lado é a poeira do `Fecho`.

Duas consequências práticas: o último posto do `POSTOS_HOME` voltou a
`--primary` (o creme servia para marca-d'água **sobre** o laranja, e já não há
laranja nenhum onde pousar), e o `verificar-scroll.mjs` continua a dizer "anda
até ao fim" porque o que ele mede são as variáveis do gesto, não a visibilidade.

#### Três coisas que este bloco custou a aprender

- **`translate` e `transform` não são a mesma propriedade.** A poeira centra-se
  com `translate: -50% -50%` (a propriedade CSS) e o GSAP escreve o `transform`
  — as duas somam-se sem se pisarem. Com o `-translate-x-1/2` do Tailwind, o
  primeiro `gsap.set` apagava a centragem e a poeira saltava meio símbolo.
- **Uma máscara de linha corta as descidas.** Com `line-height: 0.95`, o "q" de
  "que" passa a linha de base e o `overflow-hidden` come-lhe o rabo. O par
  `pb-[0.14em] -mb-[0.14em]` devolve o espaço sem mexer no ritmo.
- **A 390px o título partia-se no hífen.** "Conta-nos o que" não cabe, e o único
  sítio por onde a linha quebrava era **dentro da palavra**: o convite abria com
  "Conta-" sozinho. O `whitespace-nowrap` no "Conta-nos" resolve, e não se vê no
  texto que o leitor de ecrã recebe.

### As páginas interiores também têm forma própria

Setembro de 2026, a seguir à segunda escrita da homepage. A regra das seis
formas não acaba na página inicial: se as cinco páginas interiores forem todas
"cabeçalho mais blocos empilhados", o site volta a ler-se como uma lista, só
que distribuída por ficheiros.

| Página | A forma | Porque esta |
| - | --- | --- |
| `/servicos` | Acordeão de seis colunas verticais, uma aberta de cada vez | Aqui quem chega já sabe o que procura. A inicial **apresenta** quatro serviços um a um; esta **cataloga** os seis, e catalogar quer dizer vê-los todos ao mesmo tempo |
| `/portfolio` | Índice tipográfico, com a capa real do ativo dentro de uma moldura de alumínio que não se mexe | A inicial já mostra o trabalho a passar de lado. A moldura é um render com a abertura transparente; a captura do cliente fica por baixo, em HTML — enquadra o trabalho, nunca o substitui |
| `/portfolio/[slug]` | Nome sobre o ambiente, a captura real logo a seguir numa placa 8:5 sem véu, e uma ficha-placa presa ao lado do texto | A sangrar, o nome ficava por cima da captura, e a captura tem os seus próprios títulos ("Que viatura procura?" atravessado por "Império Auto Concept"). Exposta, lê-se inteira |
| `/sobre` | Coluna central estreita, com as margens habitadas pelas notas; a peça de precisão no intervalo antes de "Em que acreditamos", à esquerda do título | Uma voz, notas à margem, e o único objeto da página num intervalo — não na capa, que é o gesto da inicial |
| `/contacto` | Duas colunas num ecrã, sem percurso; o título à escala da coluna, painel do formulário em grafite parado, peça de sinal pousada na aresta do painel (só desktop) | É onde se age. A 90px o título ia uma palavra por linha e empurrava o formulário |
| `/privacidade` | `PageHero` e texto, com o ambiente parado nas margens do cabeçalho | É a exceção, e é deliberada: um documento legal não leva composição — o ambiente não toca no texto da política |

**O "+" deixou de ser só da inicial.** A regra anterior dizia para não o repetir
noutra página. Estava certa enquanto a homepage era a única com esta gramática;
com cinco páginas a partilhá-la, o que gastava o gesto não era repeti-lo, era
repeti-lo **igual**. Cada página passa os seus `postos` — as interiores levam
quatro em vez de sete — e há duas regras que a inicial não precisou de ter,
porque lá o "+" vive quase sempre sobre imagem ou sobre vazio:

1. **Grande só onde não há texto corrido**, e por pouco tempo: o primeiro tramo
   acaba aos 22% do percurso. Com ele a durar até meio, o "+" ainda ia em escala
   1,6 quando o conteúdo começava, e ao lado das capas do portfólio isso não é
   um gesto de fundo, é uma mancha a competir com o trabalho.
2. **Nunca 45°.** Um "+" rodado a meio caminho é um X — e um X grande e cinzento
   por cima do trabalho lê-se como um botão de fechar.

E uma terceira, que é de pintura e não de composição: **numa página com `Cruz`,
as secções levam `relative`**. A camada do "+" é `fixed z-0`, e uma secção sem
`position` é pintada **antes** de qualquer elemento posicionado — ou seja, por
baixo dele. Na página inicial nunca se viu porque lá todas as secções já são
`relative`; na `/contacto` o "+" apareceu por cima do formulário, a tapar os
campos.

E uma quarta, que veio com os materiais de outubro: **o ambiente vive por baixo
do "+"**. O `AtelierBackdrop` pinta o seu próprio ground; dentro de uma secção
`isolate`, como o docs/10 descreve, ele ficava por cima da camada `fixed z-0` do
`Cruz` e apagava o primeiro tramo do gesto nas capas. O `paginas/Ambiente` põe-no
numa camada `z-index: -10`, por cima só do fundo do `body`. Isso só funciona em
secções **sem** `bg-*` próprio — numa secção com fundo, a camada negativa fica
por baixo dele e não se vê.

Duas notas de `MaterialSurface` que custaram uma volta: o `padding="none"` é
CSS sem camada e **ganha a qualquer utilidade do Tailwind** passada no
`contentClassName` (um `p-6` ali não faz nada) — o padding vai num `div`
interior; e o material ocupa `height: 100%` do pai, por isso um `sticky` vai num
invólucro próprio, nunca na `className` do material.

### O telemóvel não é o computador estreitado

Setembro de 2026, depois de o site estar feito. Medido a 390×844 contra o site
de referência do `BRIEF`, no mesmo ecrã: os nossos títulos eram **um terço** dos
dele (30–38px contra 79–113px) e a homepage era **73% mais longa** (15,6 ecrãs
contra 9). Não havia overflow, nem erros, nem quebras de desempenho — o site
funcionava; o que ele não era é **composto** para ali.

O que mudou, e o que fica como regra:

| | Regra |
| --- | --- |
| **Tipografia** | A escala vive em `globals.css` e o `vw` domina no telemóvel — ver `docs/02`. Nada de texto abaixo de 14px |
| **Comprimento** | A homepage passou de 15,6 para 13,3 ecrãs. O `verificar-scroll.mjs --mobile` tem um teto por rota — é um **travão de regressão**, não uma meta: quem acrescentar uma secção sabe logo |
| **Uma forma pode ter duas** | A `ComoTrabalhamos` é uma pilha de cards em computador e uma **fila horizontal** no telemóvel. Quatro cards sobrepostos num ecrã de 390px saíam pelas margens, e a pilha custava 2,8 ecrãs. É a mesma secção com a mesma informação e duas composições — e é o que a referência faz nesta mesma secção |
| **Pin, mas curto** | O pin fica onde a referência o tem. O que encurta é o percurso: a folga de um ecrã inteiro no fim do `ProvaCarrossel` acabou — virou a **pausa** de toda a gente, que no telemóvel é um décimo de ecrã (ver "Cada secção pinada abre e fecha com uma pausa"). O acordeão da `/servicos` **perde o pin**: lá está deitado, cabe num ecrã e meio, e o pin cobrava 3,4 ecrãs para mostrar o que já se via |
| **Toque** | 44px de área tocável. Consegue-se com `min-h-11` e `px`, sem mexer no desenho — e com `-mx`/`-my` a compensar, o elemento nem muda de sítio. A exceção é o link **dentro de uma frase**, que não se aumenta: abria buracos entre as linhas (WCAG 2.5.8) |
| **Ordem de leitura** | O que é margem em computador cai no fluxo no telemóvel, **pela ordem do JSX**. No `/sobre` isso punha as cinco notas antes da primeira frase do texto. Notas de margem escrevem-se **intercaladas** e só depois vão para a margem com `lg:absolute` |
| **O menu é um lugar** | Ecrã inteiro, links à escala dos títulos. E o header não pode ter `backdrop-blur` com ele aberto: um `backdrop-filter` cria bloco contentor para os `fixed` descendentes, e o painel ficava preso aos 64px do header |

### Chegar não é o mesmo que aparecer

Dois atributos, e o `scripts/verificar-scroll.mjs` trata-os de maneira
diferente:

| Atributo             | O que promete                                    | Como se verifica                                   |
| -------------------- | ------------------------------------------------ | -------------------------------------------------- |
| `data-reveal-item`   | entra de uma vez quando a secção aparece         | invisível dentro do ecrã, em qualquer posição, é avaria |
| `data-scroll-item`   | chega ao longo do percurso e fica                | tem de estar visível em **alguma** posição          |

Os cards da `ComoTrabalhamos` são do segundo tipo: enquanto a secção se
aproxima, é suposto ainda não terem chegado. Marcá-los como revelação enche o
verificador de avarias que não existem — e um verificador que ladra por tudo
deixa de se ler.

### O que saiu, e continua no repositório

A faixa de disciplinas (`Marquee`), a lista de clientes e a faixa de projetos
(`ProjectsMarquee`) deixaram de estar na página inicial. **Os ficheiros ficam**:
o `ProjectsMarquee` carrega meia dúzia de aprendizagens que custaram caro — o
arrasto, a inércia do telemóvel, o `setPointerCapture` que rouba o clique — e
apagá-lo deitava fora tudo isso por uma decisão de composição que pode mudar.
Estão sem uso, não estão mortos.

### Secções que se escondem

O `Testimonials` devolve `null` quando `lib/testimonials.ts` está vazio: não há
título, não há espaçamento, a secção não existe no HTML. **É o padrão a seguir
sempre que uma secção depende de dados que ainda não existem** — uma zona de
prova social vazia, ou um "em breve", anuncia que ninguém falou, o que é pior do
que o silêncio.

E o array só se preenche com frases que um cliente disse mesmo e autorizou. Um
testemunho inventado atribuído a um cliente real é uma avaliação falsa, não é
texto de rascunho — quem o lê não tem como distinguir.

### O pacote destacado é um ground, não uma etiqueta

Os quatro cards de "Por onde podemos começar" eram todos `bg-paper`, e o mais
escolhido distinguia-se por um rótulo no canto superior direito. Numa fila de
quatro colunas isso não faz o olho parar em lado nenhum: o rótulo lê-se depois
de já se ter lido os quatro títulos, e nessa altura já não recomenda nada.

Agora o card destacado é **`bg-primary` inteiro**, com `text-primary-ink` —
7,26:1, o par já medido no `docs/02` e o mesmo que o `Fecho` usa. O texto de
apoio vai a `/85` (5,86:1) para manter a hierarquia sem cair abaixo dos 4,5:1, e
o "+" da lista troca o laranja pela tinta do ground: sobre o creme ele tem
2,30:1 e é decorativo, sobre laranja desaparecia de vez.

**A etiqueta fica.** Se o destaque passasse a ser só a cor, quem não a distingue
deixava de saber qual é o pacote recomendado — 1.4.1 da WCAG. É ela que o diz
por escrito; a cor é que o diz à distância.

A coluna inteira acaba em laranja, porque o botão por baixo é `primary` como o
dos outros três. Não é acidente: o que separa o botão do card é o `gap-3` com o
ground escuro a passar no meio, e essa é a regra que não se desfaz — o botão
vive **por fora** da caixa.

## Movimento

**A biblioteca é o GSAP.** Setembro de 2026: o Motion saiu do projeto e o
movimento passou todo para `gsap` + `ScrollTrigger`, com `useGSAP` do
`@gsap/react`. Não voltes a instalar o `motion` — duas bibliotecas de animação
no mesmo site são duas gramáticas, e elas divergem.

**Os valores vivem em `lib/motion.ts`, na constante `MOVIMENTO`, e em mais lado
nenhum.** Não escrevas durações à mão num componente. E não são gosto: saíram de
uma medição a 120 fps sobre um site de referência, registada em
`docs/motion-reference.md`.

| | Valor | Era antes |
| --- | --- | --- |
| Entrada de um bloco no scroll | **0,475 s** | 0,45–0,6 s |
| Opacidade dentro dessa entrada | **0,29 s** | a mesma da posição |
| Entrada da página (hero) | **0,95 s** | 0,6 s |
| Transição entre páginas | 0,45 s | 0,45 s |
| Curva | **`power2.out`** | `[0.22, 1, 0.36, 1]` |
| Curva de quem assenta (`easeCarta`) | **`back.out(1.4)`** | não existia |
| Stagger entre irmãos | **0,15 s** | 0,06–0,08 s |
| Deslocamento de entrada | **44 px** | 16 px |
| Pausa de uma secção pinada | **0,35 ecrãs** (0,1 no telemóvel) | não havia |

- **A opacidade e a posição têm durações diferentes de propósito.** O bloco acaba
  de aparecer aos 290 ms e continua a assentar até aos 475 ms. Com uma duração
  só, chega inteiro de uma vez e lê-se como um `fade` com deslocamento; com duas,
  tem peso.
- **A curva é mais suave do que a anterior.** A `[0.22, 1, 0.36, 1]` ia em 96% do
  percurso a meio do tempo; a `power2.out` vai em 84%. A antiga dispara e trava.
- **Há uma segunda curva, e só para gestos com percurso.** O `easeCarta`
  (`back.out(1.4)`) passa do destino e volta — medido, ~7% da distância — e é o
  que faz um card dos passos ler-se como uma carta a assentar em vez de uma
  caixa a travar a direito. Aplica-se a **posição e rotação**; numa opacidade ou
  numa cor, ultrapassar o destino é um `flash`. O `1.4` é deliberadamente mais
  curto do que o `1.7` que o GSAP traz: acima dos 10% aquilo vira brinquedo.
- `Reveal` dispara uma vez (`once: true`) — nada re-anima ao subir.
- **Nada de `setState` a partir de um callback do GSAP.** Vale para o
  `onComplete` de uma animação e vale para o `onUpdate` de um ScrollTrigger. O
  `setState` re-renderiza durante o tick do próprio GSAP; se o render mexer no
  layout — e mexe, é para isso que serve — o ScrollTrigger recalcula-se a meio
  do seu update. Custou duas vezes: um separador pendurado no `Reveal`, e um
  `Cannot read properties of undefined (reading 'end')` no `ServicosAcordeao`,
  onde a coluna aberta mudava de largura a cada frame de scroll. **O estado de
  quem é conduzido pelo scroll vive num atributo** (`data-aberta`,
  `data-ativo`), escrito no DOM, com o CSS a tratar do resto — como o `Cruz`
  faz com as suas variáveis. O React não precisa de saber.
- **Movimento reduzido deixou de vir de borla.** O `MotionConfig` desarmava as
  animações sozinho; o GSAP não desarma nada. Cada componente que anima **tem de
  verificar** `prefers-reduced-motion` e mostrar o conteúdo sem o animar. A regra
  de `app/globals.css` continua a tratar do marquee, do spin e da transição do
  Estúdio (`estudio-*`, ver docs/07), que são CSS.
  **Uma exceção:** o `ProjectsMarquee` transporta conteúdo navegável, e congelá-lo
  deixaria três projetos fora do ecrã sem forma de lá chegar. Aí o componente
  desliga o avanço automático (lê a mesma preferência em JS, porque o movimento é
  scroll e não animação CSS) e `globals.css` acrescenta-lhe snap: continua a
  arrastar-se, só não anda sozinho.
- **O scroll é do browser, no site todo.** Não há Lenis nem outra biblioteca de
  scroll suave — saiu em dezembro de 2026, e não por esquecimento. Para fazer o
  seu deslizar, o Lenis punha na `window` ouvintes de `wheel` e `touchmove`
  **não passivos** e cancelava o scroll do browser: cada evento da roda passava
  a esperar pela thread principal, e a página só andava quando o JavaScript lhe
  escrevia a posição, frame a frame. Num trackpad isso troca a inércia do
  sistema por uma curva artificial, e nos capítulos pinados, onde o GSAP já
  ocupa a mesma thread, lia-se como scroll pesado e forçado. Sem ele a página
  rola no compositor, mesmo com a thread principal ocupada — a mesma conclusão
  a que chegaram a Preguiça e a Damira (`docs/ROLAGEM-NATIVA.md` de cada uma).
  **A suavidade das animações não se perdeu**: vem do `scrub` de cada
  ScrollTrigger, que interpola a *animação* e não a página. Os valores de
  `scrub` ficaram todos como estavam.
- **Os pins levam `anticipatePin: PIN_NATIVO`** (`lib/motion.ts`). Com o scroll
  no compositor, o ScrollTrigger só prende o palco quando o JavaScript corre, e
  num gesto rápido isso é um frame depois de a página passar o início: o palco
  sobe uns píxeis e volta. O `anticipatePin` aplica o pin esse bocadinho mais
  cedo. Um pin novo leva-o também.
- **Uma imagem dentro de uma cena `hidden` não é `lazy`.** Num `display: none`
  o browser só pede uma imagem `lazy` quando ela aparece — nas cenas dos
  serviços, isso era no instante da troca, a meio do pin, e a descodificação
  caía nesse frame como um soluço do scroll. As quatro figuras do
  `ServicosMostra` são `eager`.
- **A faixa de projetos move-se por `scrollLeft`, não por `translateX`.** É o que a
  torna agarrável: quem quer voltar a um projeto que passou arrasta-o de volta em
  vez de esperar pela volta. Vem de borla o dedo, o trackpad, a roda com shift e as
  setas; o arrasto com o rato é o único que precisa de código. O ciclo fecha-se
  pondo o `scrollLeft` sempre dentro de uma ronda — sem isso o browser encravava
  no extremo esquerdo, que nunca deixa passar de 0.
- **Dentro da faixa não há `backdrop-filter`.** Cada card tem três superfícies
  desfocadas sobre a capa, e a faixa mostra 15 cards: medido no Chrome, **todos os
  elementos com `backdrop-filter` da homepage estavam dentro do carrossel** — a serem
  recompostos a cada frame de um contentor a rolar depressa. Aí o desfoque dá lugar a
  superfície opaca (`bg-bg/85`), pela prop `blur={false}` do `ProjectCard`; nas
  grelhas paradas fica como está. Não o resolvas com CSS a caçar classes por dentro
  do viewport — a decisão é de quem usa o card, e passa pela prop.
- **Escrever no `scrollLeft` cancela a inércia do telemóvel.** Por isso o avanço
  automático espera ~250 ms sem movimento vindo de fora antes de voltar a empurrar:
  enquanto o impulso do dedo corre, o componente só o acompanha. Sem essa espera o
  primeiro frame a seguir ao dedo sair mata o impulso e a faixa parece presa.
- **Pausar ao passar por cima é só para o rato.** Um toque também dispara
  `pointerenter`, mas o `pointerleave` correspondente muitas vezes nunca chega — e a
  faixa ficava parada para sempre a partir do primeiro toque. Filtra por
  `pointerType === "mouse"`; o dedo tem o par `touchstart`/`touchend`.
- **A posição dá a volta numa janela centrada**, não na primeira ronda. O mínimo para
  o ciclo fechar deixava a faixa colada ao extremo esquerdo, onde um impulso bate na
  parede do scroll e pára a seco. A janela é uma ronda inteira centrada no que dá
  para rolar, o que garante a mesma folga dos dois lados em qualquer largura.
- **As repetições da faixa não levam `inert`.** `inert` tira do teclado e do leitor
  de ecrã, mas também mata o rato — e como a faixa mostra várias rondas ao mesmo
  tempo, metade dos cards no ecrã não abriam ao clique. O que se quer é `aria-hidden`
  na `<li>` e `tabIndex={-1}` no link (prop `focusable={false}` do `ProjectCard`):
  clicável para quem vê, invisível para quem tabula. São 15 cards e **5** alvos de
  teclado.
- **Numa faixa arrastável não uses `setPointerCapture`.** Parece o caminho certo
  para o arrasto continuar quando o cursor sai do elemento, mas o Chrome redireciona
  também o `click` para quem capturou o ponteiro — e o link do projeto deixa de o
  receber, portanto clicar num card não abre nada. Medido: o alvo do `click` era a
  `div` do viewport, e o listener no `<a>` nunca disparava. O arrasto fora da faixa
  faz-se com `pointermove`/`pointerup` na `window`.
- **Uma faixa arrastável tem de cancelar o `dragstart`.** O browser tem um arrasto
  próprio para links e imagens, e ele ganha ao nosso: sem o cancelar, agarrar num
  card arrasta o *link do projeto* em vez da faixa. `-webkit-user-drag: none` chega
  ao Chrome e ao Safari e deixa o Firefox de fora — o listener chega aos três. O
  track leva ainda `select-none`, senão o arrasto pinta seleção pelo caminho.
- **As duas faixas correm no mesmo sentido**, da direita para a esquerda. Chegou-se
  aí a olhar para o ecrã: a faixa de projetos ao contrário lê-se como se a página
  estivesse a recuar. Contrariá-las uma à outra parece boa ideia no papel e não é.
- **Nenhuma animação pode ser a condição de o conteúdo existir.** Tudo o que nasce
  invisível à espera de animar leva `data-reveal`, e `globals.css` mostra esses
  elementos enquanto o `<html>` não tiver a classe `js` — posta por um script inline
  em `app/layout.tsx`. Sem isto, o HTML pré-renderizado sai com dezenas de elementos
  a `opacity:0` e quem não executa JavaScript vê uma página em branco. O `Reveal`
  tem ainda um temporizador de segurança: se o observador de viewport não disparar
  (renderizadores headless, separadores em segundo plano), mostra-se ao fim de 1,2 s.
- **O `<html>` leva `suppressHydrationWarning`, e é preciso.** O script da classe
  `js`, acima, mexe-lhe no `class` antes de o React hidratar, e troca o
  `data-theme` (e, no Estúdio, acrescenta `data-area`). O servidor manda
  `class="…__variable"` e o browser já tem mais uma classe — diferença que o React
  reporta como erro de hidratação na consola. O `suppressHydrationWarning` cala-o
  **só nesse elemento e só nos atributos dele**; a árvore por baixo continua
  verificada. **Não o alastres ao `<body>` nem a componentes:** aí um aviso destes é
  um bug a sério e tem de aparecer.
- **Hover em cards: o contorno acende, e o card sobe — mas são duas coisas.** O
  anel está sempre lá, `ring-2 ring-transparent`, para que o hover não mexa no
  tamanho da caixa; o que muda é a cor — e acende **com a cor que o card não
  tem**: `ring-primary` sobre creme e sobre `surface`, `ring-ink` sobre o card
  laranja dos pacotes. Ali `ring-primary-ink` parece a escolha óbvia e não é: o
  anel desenha-se por fora da caixa, sobre o ground escuro, e `primary-ink`
  contra `bg` são 0,02 de luminosidade — não se via, e em movimento reduzido
  esse card ficava sem resposta nenhuma. O deslocamento é `-translate-y-1` e vive **sozinho atrás
  de `motion-safe:`** — a regra global de `globals.css` corta a *duração* da
  transição, não o deslocamento, portanto sem essa variante quem pede movimento
  reduzido continua a ver o card saltar, só que instantaneamente. Com ela sobra a
  mudança de cor, que é o que se quer. `duration-200`, a mesma dos botões: é
  resposta a um gesto, não uma entrada — e por isso é um dos poucos números que
  não vem do `MOVIMENTO`, que é a gramática do scroll. Botões:
  `active:scale-[0.97]`.

### Cada secção pinada abre e fecha com uma pausa

As secções pinadas encadeavam-se sem respiro: cada uma começava a animar no
instante em que a anterior acabava, e acabava no instante em que a seguinte
começava. O primeiro card de uma secção já entrava enquanto a anterior ainda
saía, e **não havia um momento em que se visse um capítulo parado e inteiro**.

A pausa é um **tramo de scroll morto** nos dois extremos do pin: a página está
presa, a animação não anda. Antes de arrancar mostra o capítulo por começar —
o título sozinho, a primeira capa, o serviço 01 — e depois de acabar mostra-o
inteiro, quieto, antes de a página deslizar para o seguinte.

Três coisas que a definem:

- **É espaço, não tempo.** Numa secção com `scrub` o relógio é a roda do rato.
  O token conta-se em **ecrãs de scroll**, não em segundos.
- **É igual em todas.** `ComoTrabalhamos`, `ProvaCarrossel`, `ServicosMostra` e
  o `ServicosAcordeao` da `/servicos` usam o mesmo número. É gramática do site,
  não afinação de uma secção — quem escrever a próxima chama `comPausa` e tem-na.
- **Vem de `lib/motion.ts`.** O valor é `MOVIMENTO.pausa` e a aritmética é a
  função `comPausa(animacao)`, que recebe o comprimento da animação em px e
  devolve o `end` do trigger já com as duas pausas somadas, mais a conversão do
  progresso de volta ao tramo do meio. **Não se escreve a pausa à mão** — havia
  duas assim antes desta regra, uma em cada carrossel, e eram diferentes uma da
  outra.

Duas notas de quem a montou:

- **Numa timeline a pausa da saída tem de ter um tramo que a ocupe.** O GSAP
  encurta a timeline ao último tween, e o `scrub` volta a esticá-la até ao fim
  do pin — a pausa desaparecia sozinha. O `ComoTrabalhamos` fecha com um
  `tl.to({}, { duration: fracao })` só para isso.
- **`comPausa` chama-se dentro do `end: () => …` e do `onUpdate`**, nunca uma
  vez na montagem: a pausa é uma fração da altura do ecrã, e o ecrã muda de
  tamanho e de breakpoint sem o componente voltar a montar.

**O que isto custa em altura**, medido a 9 de setembro de 2026: a homepage passa
de 13,4 para 14,5 ecrãs em computador, e de 13,3 para 13,5 no telemóvel — onde o
travão do verificador está em 14. É por isso que a pausa do telemóvel é um
décimo de ecrã e não 0,35: a 0,15 a página ia a 13,8, o que gastava a margem
toda e deixava o travão a disparar ao primeiro que lhe tocasse. Em troca, a
folga de um ecrã inteiro que o `ProvaCarrossel` tinha no fim desapareceu — era
esta pausa, escrita à mão e só de um lado.

E os postos do `Cruz` **não mexeram**: as fronteiras entre capítulos deslocaram-se
menos de 0,04 do percurso, e nenhum posto mudou de capítulo — o de
`--paper-muted` continua a cair a meio do creme do `ProvaCarrossel`. Foi medido,
não presumido; ver a linha da tabela no fim deste doc.

### O que o GSAP custou a aprender

Cinco coisas que partiram o site e a razão de cada uma. Não as desfaças:

- **Nada de `setState` num `onComplete` do GSAP.** O `Reveal` avisava o React
  quando acabava de animar. Doze `Reveal` a fazer isso re-renderizavam *durante o
  tick do próprio GSAP*, o que voltava a mexer no layout, o que fazia o
  ScrollTrigger recalcular dentro do mesmo tick. Quem mostra o bloco é o GSAP, a
  escrever no DOM — o React não precisa de saber.
- **Nada de `ResizeObserver` sobre o `<body>` a chamar `ScrollTrigger.refresh()`.**
  Parece o passo óbvio para apanhar imagens `lazy` e realimenta-se: o `refresh()`
  mexe no layout, que dispara o observer, que chama `refresh()`. O ScrollTrigger
  já ouve o `resize` da janela; para as imagens, o `load` chega.
- **Nada de `clearProps: "all"`.** Devolver o elemento ao CSS devolve-o à regra
  que o esconde (ver abaixo), e ele desaparece para sempre. Põe `opacity: 1` à
  mão; `clearProps: "transform"` é seguro.
- **Nada de `mm.revert()` à mão dentro do `useGSAP`.** Ele já reverte o que for
  criado no seu escopo. Revertê-lo duas vezes, com o StrictMode a montar e
  desmontar, matava a timeline da segunda montagem — e o bloco ficava preso no
  estado inicial, com `opacity: 0` escrito no `style`.
- **O verificador roda com a roda do rato antes de tudo.** O
  `scripts/verificar-scroll.mjs` rola com `window.scrollTo`, que passa ao lado
  de qualquer coisa que se meta entre a roda e a página. Foi assim que o site
  esteve imóvel à roda, no tempo do Lenis, sem nenhuma verificação dar por isso;
  por isso a primeira coisa que ele faz é dar uma volta à roda e confirmar que a
  página anda. Fica: é barato, e é a única forma de apanhar a próxima vez.

E uma regra nova em `app/globals.css`, que faz par com a que já lá estava:

```css
html.js [data-reveal], html.js [data-reveal-item] { opacity: 0; }
```

O Motion escrevia o estado inicial no HTML servido, portanto o elemento já
chegava invisível. **O GSAP só lhe toca depois de hidratar**, o que deixava um
frame — vários, numa ligação lenta — com tudo visível e no sítio final, seguido
de um salto para trás para a animação começar. As duas regras juntas cobrem os
dois mundos: sem JavaScript nada se esconde, com JavaScript quem mostra é o GSAP.

**Um contentor que não é animado não pode levar `data-reveal`.** O contentor do
`Hero` levava, e a regra de cima escondia-o para sempre — os filhos animavam
dentro de um pai a `opacity: 0`. Marca só o que o GSAP vai mesmo tocar.

### O sublinhado da `Nav` é um elemento só

Viaja entre os links; não é um por link a aparecer e a desaparecer. É a diferença
entre o menu parecer um mecanismo e parecer cinco luzes a piscar.

O Motion fazia isto com `layoutId` e media as duas posições sozinho. Em GSAP
mede-se à mão — a posição do link ativo dentro da lista, e o `x` e a largura
animam para lá. O `Flip` do GSAP fazia o mesmo com menos código, **mas é plugin
do Club**: se um dia o projeto tiver licença, é aqui que se usa. Para um risco de
2 px não se pediu.

### O hero e a navegação da home

O hero usa um único h1 visível, com tracking −0,035em. A oficina fica à direita
em desktop e abaixo do texto em mobile. A entrada anima a posição e a escala;
a profundidade acompanha o scroll. A transição de página não esconde a árvore
inteira antes de hidratar.

O menu mobile usa `dialog.showModal()`: foco contido, Escape nativo e regresso
ao botão de abertura. Fecha ao escolher destino e ao passar para desktop.
O scroll do fundo fica bloqueado só enquanto o diálogo está aberto. A
navegação desktop indica a página ativa com fundo e `aria-current`.

O processo mantém as poses de chegada e de repouso, e o mobile mantém o
percurso horizontal pinado. A roda conserva a sua geometria, a trégua da escolha
manual e as teclas direcionais. Cada serviço ganha um caso real; os de menus e
painel ligam ao Café Preguiça, com QR code e NFC mencionados no exemplo.

### A meia-roda dos serviços

Setembro de 2026. A navegação da `ServicosMostra` era uma coluna de quatro
botões redondos e a troca era um corte seco. Passou a uma **meia-roda** encostada
à direita — um semicírculo com os quatro serviços ao longo do arco, que se
percorre com o rato sem clicar. O que se aprendeu a fazê-la:

- **Os segmentos são `<button>` recortados com `clip-path`, não SVG.** O
  `clip-path` recorta também o **hit-testing**, portanto quatro botões
  sobrepostos na mesma caixa só respondem cada um dentro da sua fatia — e
  continuam a ser botões, com `role="tab"`, teclado e leitor de ecrã de borla.
  Um `<path>` dentro de um SVG obrigava a reconstruir tudo isso à mão.
- **O `clip-path` corta o `outline` do foco.** O indicador global de
  `focus-visible` desenha-se na caixa do botão, que o recorte deita fora: o foco
  ficava invisível. Por isso o anel de foco vive **dentro** do sector, à volta do
  número. É a mesma regra de sempre — não se anula o foco sem pôr outra coisa no
  lugar —, só que aqui quem o anulava era a forma.
- **A geometria é `polygon()` calculado, não uma string escrita à mão.** O centro
  do círculo é o canto **direito** da caixa, que tem um raio de largura e dois de
  altura: o `x` conta em raios e o `y` em meios. As mesmas funções desenham o
  sector, o anel de fundo e a posição do número — se fossem três, divergiam.
- **A escala do ativo obriga a devolver o `transform` ao CSS.** A montagem roda
  cada segmento para o seu sítio e deixa `rotate: 0` escrito no `style`, o que
  ganha à classe que faz o ativo crescer. A entrada acaba com
  `clearProps: "transform"` — `"all"` continua proibido, ver acima.
- **Os segmentos são superfícies opacas.** Com uma tinta translúcida por cima do
  que está atrás, num ecrã estreito a roda cai sobre o círculo da figura, que tem
  a mesma luminosidade, e restavam quatro números a flutuar no escuro.
- **Chegar e trocar são dois gestos, e não se podem ler igual.** A entrada é a
  roda a **montar-se** de cima para baixo com a cena a chegar por baixo; a troca é
  a roda a **girar** — as peças saem e entram pelo lado para onde ela andou, e a
  figura chega com um resto de rotação. E a troca não sobrepõe as duas cenas: duas
  ilustrações a atravessarem-se a meio do crossfade liam-se como um borrão.
- **O hover precisa da mesma trégua que o clique**, e de mais uma: enquanto o
  ponteiro está **em cima** da roda, o scroll não manda de todo, e a trégua de dois
  segundos só começa a contar quando o rato sai. Por baixo dele o scroll continuou
  a andar; sem isto, o serviço que o rato acabou de escolher durava um frame.
- **O rato acrescenta, não substitui.** Um toque também dispara `pointerenter` e
  muitas vezes nunca manda o `pointerleave` — é a mesma lição do `ProjectsMarquee`.
  O dedo fica de fora do hover e chega ao serviço pelo clique, como sempre.
- **As peças desta secção não levam `data-reveal-item`.** É a exceção à regra, e é
  deliberada: a secção está quatro capítulos abaixo da dobra, portanto não há frame
  visível para tapar, e marcá-las punha o `verificar-scroll.mjs` a reportar como
  presas as posições em que a secção ainda vem a subir e a entrada ainda não
  disparou. Quem esconde é o `gsap.set` na hidratação; sem JavaScript nada se
  esconde, que é o que a regra protege.

## Acessibilidade

Isto não é opcional e já está em vigor:

- Ícones e formas decorativas levam `aria-hidden`. Se um SVG é `aria-hidden`, o
  elemento que o contém tem de ter `aria-label` (ver `Wordmark`).
- `focus-visible` está definido globalmente em `app/globals.css` e é o **único**
  indicador de foco do site — não o anules com `focus-visible:outline-none` sem
  alternativa visível. Esteve anulado no `Button` e no `ProjectCard`, o que
  apagava o foco em todos os CTAs e cards de uma vez. Se precisares mesmo de o
  substituir, põe um `ring` no lugar; nunca deixes o elemento sem nada.
- **Headings são estrutura, não estilo.** Um rótulo de 14px ("Email", "Serviços")
  é `p` ou `dt`, não `h2` — senão um leitor de ecrã anuncia "título nível 2" para
  aquilo que é a legenda de um campo. Se a região precisa de título e o desenho
  não o quer à vista, usa `sr-only`.
- **Contornos de controlos usam `border-strong`**, não `border` — ver `docs/02`.
- O link "Saltar para o conteúdo" em `app/layout.tsx` tem de continuar a ser o
  primeiro elemento focável do `<body>`.
- Contraste: `ink` para o que se lê primeiro, `muted` para o apoio. É
  hierarquia, não legibilidade — os rácios medidos estão em `docs/02`.

## O formulário de contacto

O caminho de uma mensagem:

`components/ContactForm.tsx` → `POST /api/contacto` → Resend → a caixa em
`site.email`.

O formulário abre com **atalhos** (`GRUPOS_INTERESSE` em `lib/contacto.ts`):
"Pedir demo grátis", os seis serviços e os três pacotes, em caixas que se
podem combinar. Cada grupo tem o rótulo **por cima** e os atalhos são cartões
da mesma largura numa grelha de três colunas (a partir de 640px), com o visto
num círculo à direita; escolhido, o cartão ganha aresta `primary` e véu
`primary/10`, com o texto em `ink`. A demo vem sozinha numa linha e diz lá
dentro o que inclui. No telemóvel os atalhos fluem em linha, do tamanho do
texto, e o círculo só aparece no escolhido — em duas colunas,
"Desenvolvimento" não cabia e o visto saía do cartão. Chegam ao servidor como `interesses` (lista de ids), o
`validarContacto` recusa ids que não existam, e o email leva-os por extenso
na linha "Interesse" e no assunto. Os botões do site que sabem do que se vai
falar usam `contactoCom(rotulo)` — o "Pedir proposta" da Landing page abre
`/contacto?interesse=landing-page`, já escolhida. O formulário lê o `?interesse`
depois de montar (não usa `useSearchParams`, para a página continuar
estática). O que a demo inclui está no `docs/05`.

Três ficheiros, cada um com um trabalho:

| Ficheiro                    | Faz                                                                 |
| --------------------------- | ------------------------------------------------------------------- |
| `lib/contacto.ts`           | as regras: campos, limites, mensagens de erro, o nome da armadilha  |
| `app/api/contacto/route.ts` | recebe, revalida, trava rajadas e envia pelo Resend                 |
| `components/ContactForm.tsx`| o formulário: valida no cliente, submete, mostra o que correu mal   |

**A validação vive em `lib/contacto.ts` e em mais lado nenhum.** O cliente valida
para dar resposta imediata, o servidor porque um POST não tem de passar pelo
formulário — mas as regras são as mesmas e importam-se do mesmo sítio. Se
puseres uma segunda cópia num dos lados, diverge.

### O remetente é um subdomínio, e isso é de propósito

O Resend envia de `site.emailFrom` — hoje `formulario@send.devplus.pt`. Não é
uma caixa que alguém leia, e não aparece em lado nenhum do site.

Está num **subdomínio** porque o `devplus.pt` já tem SPF e MX do webmail. Verificar
o domínio raiz no Resend poria dois registos SPF a competir, o que invalida os
dois e arrisca o email normal da equipa. O subdomínio isola o envio do formulário
e não toca no que faz o webmail funcionar.

O `reply-to` é sempre o email de quem escreveu: responder na caixa responde ao
visitante, não a nós próprios. É o ponto todo.

### Spam

Um campo-armadilha chamado `website`, `sr-only` no formulário. Preenchido, o
endpoint responde `200` e **não envia nada** — o bot segue caminho convencido de
que passou. Nunca o escondas com `display:none` nem `type="hidden"`: os bots que
interessa apanhar ignoram os dois.

### As defesas do endpoint, por ordem

Este é o único endpoint do site — de resto é tudo estático. As verificações estão
por ordem do mais barato para o mais caro, porque quanto mais cedo se recusa um
pedido, menos recursos ele gasta a ser recusado:

| # | Verifica                        | Recusa com | Porquê                                                     |
| - | ------------------------------- | ---------- | ---------------------------------------------------------- |
| 1 | `Origin` é a nossa              | `403`      | um POST de outro domínio nunca veio do nosso formulário     |
| 2 | corpo ≤ 32 KB                   | `413`      | ler antes de medir é como se enche a memória da função      |
| 3 | ≤ 20 pedidos / 10 min por IP    | `429`      | trava quem dispara em ciclo                                 |
| 4 | corpo é JSON, e é um objeto     | `400`      | `[1,2,3]` é JSON válido e não é um formulário               |
| 5 | armadilha vazia                 | `200` 🤫   | ver "Spam"                                                  |
| 6 | campos válidos                  | `400`      | `lib/contacto.ts`, as mesmas regras do cliente              |
| 7 | ≤ 3 **envios** / 10 min por IP  | `429`      | protege a caixa de quem já escreveu três vezes              |
| 8 | teto diário de envios           | `503`      | protege a quota do Resend                                   |

**Os limites 3 e 7 são dois de propósito.** O primeiro conta *pedidos*, o segundo
só conta o que chegou a sair. Se fossem um só, quem escrevesse o email mal três
vezes seguidas ficava impedido de enviar — um erro de distração não pode custar
o mesmo que um ataque.

**O tamanho mede-se a ler, não no `content-length`.** Esse cabeçalho pode mentir,
ou nem vir, se o pedido for `chunked`. O corpo é lido aos pedaços e o pedido morre
a meio da leitura assim que passa dos 32 KB.

**O IP vem do `x-vercel-forwarded-for` primeiro.** Na Vercel o `x-forwarded-for` é
reescrito pela plataforma e os IPs externos não passam, de propósito, para impedir
spoofing — mas pode ser sobreposto por um proxy montado por cima, e é só o
`x-vercel-forwarded-for` que sobrevive a isso. O `x-forwarded-for` fica em último,
porque é o único que um cliente consegue escrever se isto correr fora da Vercel.

### O que isto não trava

Os contadores vivem **na memória da instância**. Em serverless há N instâncias,
cada uma com a sua cópia, por isso o limite real é `N ×` o que está no ficheiro.
Isto trava o script que dispara em ciclo. **Não trava um ataque distribuído por
muitos IPs**, em que cada um se mantém dentro do seu limite e o conjunto esgota a
quota de envio na mesma.

Travar isso a sério exige ver todos os pedidos, e não só os que chegam a esta
instância — ou seja, à frente da função. O sítio é o **Vercel Firewall**, com uma
regra de rate limiting em `/api/contacto`. É configuração no dashboard, não é
código, e **está por fazer**.

### Os logs não levam dados de ninguém

O que se regista de um envio com sucesso é o `id` do Resend e mais nada. O email
de quem escreveu e o corpo da mensagem **nunca** vão para os logs: são dados
pessoais, e os logs da Vercel ficam guardados e visíveis a quem tenha acesso ao
projeto. Nas falhas regista-se a razão, não os campos.

### Configuração

`RESEND_API_KEY` no `.env.local` e nas Environment Variables da Vercel. Sem ela o
endpoint devolve `500` e regista o erro — **nunca** finge que enviou. Ver
`.env.example`.

## Ao alterar este documento

| Se mudares…                       | Faz também                                                                                                |
| --------------------------------- | --------------------------------------------------------------------------------------------------------- |
| criares um primitivo novo         | acrescenta-o à tabela acima                                                                               |
| a ordem ou a forma das secções    | `app/page.tsx` **e** a tabela em "A homepage conta uma história" — uma forma repetida é o defeito que ela existe para travar |
| o fecho, o rodapé ou o convite    | `components/Fecho.tsx` e `components/Footer.tsx` são **o mesmo bloco** — mexer num sem olhar para o outro é como o #73 nasceu. E o texto é de marca: ver `docs/01` |
| o ground em que uma página acaba  | o `de` da `Curva` que abre o `Footer` — ele é um só e serve as seis páginas |
| a poeira do `Fecho`               | nenhuma semente acima de 0,22 e nenhuma rotação perto de 45°; se subires a opacidade, volta a medir o texto por cima — os números estão no `docs/02` |
| as ilustrações da homepage        | volta a correr `python3 scripts/otimizar-ilustra.py <ficheiro>`; PNG por otimizar não entram em `public/` |
| qualquer coisa com scroll         | corre `node scripts/verificar-scroll.mjs` nas três passagens (normal, `--mobile`, `--reduzido`)          |
| a forma como a página rola        | nada de bibliotecas de scroll suave; rola com a **roda do rato** e confirma que `window` não tem ouvintes de `wheel`/`touchmove` não passivos |
| acrescentares um pin              | `anticipatePin: PIN_NATIVO`, como os outros                                                               |
| acrescentares uma secção pinada   | nada no `Cruz`: o `end: "max"` acompanha sozinho. Confirma na mesma que o verificador diz "anda até ao fim" |
| os grounds de um capítulo         | o `de` **e** o `cor` da `Curva` que lhe fica ao lado, em `app/page.tsx` — são dois, e o errado é sempre o que se esquece |
| um ground de capítulo para claro  | o `ground="claro"` da `Curva` que lhe fica ao lado — sem ele os ecos e a costura desaparecem sobre o creme |
| a sementeira de "+" da `Curva`    | confirma que nenhum atravessa a aresta: o `dy` tem de ser maior do que meia altura do símbolo mais cinco unidades |
| a forma de uma curva              | mexe nos pontos de controlo, não no `d` — ele é derivado, e os "+" saem dos mesmos números |
| um elemento que só chega a meio do scroll | marca-o `data-scroll-item`, não `data-reveal-item` — ver "Chegar não é o mesmo que aparecer" |
| a forma da roda dos serviços      | a geometria sai das constantes `ARCO` / `FOLGA` / `R_DENTRO` do `ServicosMostra.tsx`, e o sector, o anel de fundo e a posição do número das mesmas funções — não escrevas um `polygon()` à mão |
| a forma de uma página interior    | a tabela em "As páginas interiores também têm forma própria" — uma forma repetida é o defeito que ela existe para travar |
| o ambiente de uma página interior | confirma que a secção não tem `bg-*` próprio e que o "+" continua por cima dele — o `Ambiente` é uma camada negativa |
| o recorte da moldura do portfólio | a abertura do bitmap foi medida (x 143–854, y 109–523 em 1000×667); se a moldura mudar, mede outra vez e atualiza `.molduraJanela` em `components/paginas/paginas.module.css` |
| os postos do `Cruz` numa página   | confirma que o gesto continua a "andar até ao fim" no `verificar-scroll.mjs`, e que a meio da página não passa de 0,6 de escala |
| acrescentares uma secção a uma página com `Cruz` | dá-lhe `relative` — sem isso o "+" é pintado por cima dela |
| qualquer coisa que se veja no telemóvel | corre o verificador em `--mobile`: ele mede ecrãs de scroll, alvos de toque, texto miúdo e o "+" por cima de texto, e nenhuma dessas quatro coisas era apanhada antes |
| os postos do `Cruz`              | são **dois** conjuntos por página: `POSTOS_PAGINA` e `POSTOS_MOBILE` nas interiores, `POSTOS_HOME` e `POSTOS_HOME_MOBILE` na home. Em `vw`, o mesmo número é margem num ecrã de 1440 e centro num de 390 |
| um pin criado dentro de um `gsap.matchMedia` | nada: o `Providers` chama `ScrollTrigger.sort()` antes de cada `refresh` de breakpoint. Sem isso o pin recriado passa para o fim da lista e os de baixo medem-se sem ele — ver "Evolução atelier" |
| uma timeline que escreve `transform` e é revertida por breakpoint | limpa o `transform` à entrada do ramo seguinte (`clearProps`); o revert do GSAP pode deixar a pose do CSS composta inline |
| o ground de um card, ou o pacote destacado | confirma o contraste do título, do texto de apoio **e** do "+" da lista: são três, e o que se esquece é sempre o terceiro |
| um hover que desloca               | mete o deslocamento atrás de `motion-safe:` — a regra global corta a duração, não o `translate`, e sem a variante ele continua a acontecer |
| recolheres um testemunho          | `lib/testimonials.ts`; a secção aparece sozinha assim que o array deixar de estar vazio                  |
| a duração ou o easing             | **`lib/motion.ts`** e a tabela de valores acima — os componentes leem de lá, não têm números próprios      |
| a pausa de uma secção pinada      | `MOVIMENTO.pausa` / `pausaMovel` em **`lib/motion.ts`**, e nada nos componentes: eles chamam `comPausa`. Depois corre o verificador em `--mobile` — a pausa conta duas vezes por secção e a homepage tem teto |
| acrescentares uma secção pinada nova | dá-lhe a pausa com `comPausa`, como as outras quatro. Uma secção que arranca no primeiro pixel do pin volta a colar-se à anterior |
| o percurso de uma secção pinada   | volta a medir onde caem as fronteiras dos capítulos e confirma que os postos do `Cruz` não mudaram de capítulo — nas interiores sobretudo o de `--paper-muted`, que só se lê sobre o creme; na home, que nenhuma travessia nem nenhum "+" visível cai nos pacotes, que não têm fundo |
| introduzires um componente que anima | verifica `prefers-reduced-motion` dentro dele: o GSAP não o faz por ti                                   |
| o espaçamento vertical            | `components/ui/Section.tsx`, não as páginas                                                               |
| a largura máxima                  | `components/ui/Container.tsx`, não as páginas                                                             |
| as regras do formulário           | `lib/contacto.ts` — os dois lados importam de lá; não acrescentes uma segunda cópia                       |
| o serviço de envio ou o remetente | `app/api/contacto/route.ts`, `site.emailFrom` em `lib/site.ts`, a tabela do `docs/01` e os registos DNS   |
| um dos limites do endpoint        | a tabela de "As defesas do endpoint" — o número no doc e o do `route.ts` têm de dizer o mesmo             |
| o plano do Resend                 | o `TETO_DIARIO` em `app/api/contacto/route.ts`, que existe para ficar abaixo da quota desse plano         |
| o que o `Providers` monta         | nada que trave a roda: o scroll é do browser, no site e no Estúdio                                        |
| onde vive o `.grain-overlay`      | é textura do site público e mora na `CascaDoSite`; a regra CSS continua em `app/globals.css` (docs/02) |

### Adaptação dos capítulos imersivos

O leque do processo começa em 1280px; abaixo disso usa a fila por scroll, para
não cortar os cards nos tablets. Nos serviços mobile, os quatro seletores ficam abaixo da navegação, a figura
fica centrada e o texto tem uma área própria em baixo. A indicação QR/NFC e o CTA continuam
visíveis sem se sobrepor à figura. A galeria desktop limita a altura da capa
pelo viewport, para as setas caberem também em portáteis de 768px de altura.

Com movimento reduzido o scroll é o nativo, como sempre. A galeria deixa de ter pin; no processo, a fila mobile/tablet ganha
overflow horizontal nativo, para os quatro passos continuarem acessíveis. A
roda dos serviços mantém escolha manual, sem animação nem pin.

O processo recria a sua coreografia com `gsap.matchMedia()` quando a janela
atravessa os 1280px, revertendo os transforms e pins anteriores. Não exige
recarregar a página depois de rodar um dispositivo ou redimensionar a janela.

## Evolução atelier — 17 de outubro

O percurso atual é hero → projetos → prova QR/NFC → processo → serviços →
pacotes → rodapé. `NaMesa` usa o vídeo real, com controlos nativos e sem autoplay;
a figura acompanha o scroll apenas em desktop e sem movimento reduzido.
O hero mantém conteúdo visível por defeito; entrada por linhas, profundidade
por scroll e inclinação ao ponteiro fino usam wrappers diferentes e matchMedia.
A galeria usa enquadramentos forest/peach/mint. O leque conserva a coreografia,
mas os cards passam a ser tipográficos, com a entrega de cada etapa. Os serviços
partilham a família de assets do hero, com fundo por cena e recomposição quando
a preferência de movimento muda. Os pacotes passam a linhas comparáveis.
Ver docs/09 para o contrato visual, referências, prompts e âmbito.

### Redimensionar não pode deixar um capítulo vazio

Após mudança dos breakpoints 1024/1280, o `Providers` espera duas frames, chama
`ScrollTrigger.sort()` e só depois `refresh()`. O `sort` é a parte que faltava:
a galeria e o processo recriam os pins no seu `gsap.matchMedia`, os pins novos
vão para o fim da lista do ScrollTrigger, e os serviços — que não são recriados
— mediam-se antes deles. Reproduzido: carregar a 1366px, ir aos serviços,
estreitar para 874px, e o capítulo inteiro era um ecrã vazio (a cena ficava
2244, 1320 e 396px abaixo do topo a 15%, 50% e 85% do pin). Com o `sort`,
fica a 0 nos três pontos.

O processo, ao sair do leque, limpa o `transform` dos cards (`clearProps`): o
revert da timeline compunha-lhes a pose do CSS com o `scale` de partida, e a
fila horizontal ficava 400px mais larga do que num carregamento a frio. Depois
das duas correções, oito sequências de resize (1440→1024, 1024→1440, 1280→1279,
1279→1300, 390→1440, 1440→390, 768→1366, 1366→768→1366) dão a mesma altura de
página e os mesmos pins que um carregamento a frio na largura final.

### Atelier — o que mudou na composição

- **Hero.** Três `span` em bloco sem `nowrap` (ver docs/02 para a medida). A
  escultura fica quadrada até `min(620px, 46vw, 74svh)` a partir de 1280px, e
  `min(100%, 74svh)` abaixo disso.
- **Galeria.** Substituída pelo carrossel glass — ver "Conjunto final", abaixo.
- **Processo.** Cards de material (`MaterialSurface`, grafite no escuro,
  cristal no claro), com a entrega de cada passo em `PASSOS`. Em tablet a
  largura é `min(78vw, 24rem)`; com 78vw um card chegava aos 800px a 1024. Em
  desktop continua `min(20rem, 22vw)`.
- **Serviços.** A roda vem **antes** das cenas no DOM (desenha-se por cima com
  `z-[4]`): Tab a partir do serviço escolhido entra na cena dele e só depois
  sai da secção. A figura mede 32vw em tablet (com 34vw tocava na roda),
  `min(72vw, 31svh)` no telemóvel e `min(60vw, 24svh)` em ecrãs até
  700px de altura, centrada abaixo da fila de seletores.
- **O "+" e os pacotes.** Os pacotes não têm fundo opaco, e o "+" que antes
  passava escondido atrás dos cartões ficava por baixo do texto. Os postos da
  home acabam as travessias dentro dos serviços e encolhem o "+" até zero antes
  dos pacotes; só volta no último ecrã, por baixo do rodapé. Os da home em
  telemóvel são próprios (`POSTOS_HOME_MOBILE`), pela mesma razão.
- **`NaMesa`.** Sem `<track>`: a derivada não tem áudio (docs/06).

### O que foi verificado — 17 de outubro

Contra a build de produção (`next build --webpack`, `next start`), com
Playwright e o Chromium headless da cache local, e o browser integrado para o
vídeo (o Chromium headless não traz H.264):

- matriz 320×700, 360×780, 390×844, 768×1024, 1024×768, 1366×768 e 1440×900,
  com capturas de hero, galeria (início, meio, fim), `NaMesa`, processo (início,
  meio, fim), as quatro cenas dos serviços, pacotes e rodapé: zero overflow
  horizontal e zero erros de consola;
- movimento reduzido a 390 e 1366: sem pins, nenhum texto com
  opacidade 0, leque estático pelo CSS, fila e galeria com scroll nativo,
  escolha manual dos serviços;
- teclado: setas, Home e End da galeria com contador, progresso e setas
  sincronizados; setas, Home e End da roda; Tab e Shift+Tab entre roda e cena;
  foco visível; nenhum elemento oculto continua focável;
- toque emulado: menu mobile abre e fecha com Escape, toque na roda, gesto
  horizontal na galeria, gesto vertical continua a rolar a página;
- navegar para um caso de estudo e voltar, duas vezes: três pins, sem
  duplicados;
- vídeo: `preload="none"` respeitado até ao clique; depois do clique reproduz
  (0 → 2,4 s em 2,5 s), sem erros;
- texto a 200% (raiz a 32px): o título quebra dentro da coluna.

Não verificado: dispositivos físicos (toque e Safari iOS reais), Lighthouse e
Core Web Vitals. O pin do `ServicosAcordeao` que não se desfazia ao estreitar
abaixo de 768px foi resolvido na passagem seguinte (`gsap.matchMedia`).

## Conjunto final — cristal, temas e carris (17 de outubro, noite)

A entrega consolidada juntou as previews aprovadas no site real. O que ficou
e porquê:

- **Carrossel glass dos projetos (`ProvaCarrossel`).** Um cartão ao centro com
  capa verdadeira, nome, estado e serviços; vizinhos a ±1, ±2 e ±3 em
  perspetiva, escala e transparência (`--distance`, `--scale`, `--fade`,
  `--turn`). A volta é circular (`lib/carrossel.ts`). *(Substituído a 18 de
  outubro: o pin saiu e o carrossel anda sozinho — ver "A galeria anda
  sozinha", no fim.)* **O contrato com o
  scroll mudou:** em desktop o capítulo continua pinado, mas cada troço de
  0,55 ecrã põe o projeto seguinte ao centro, em vez de deslizar uma faixa — o
  pin passou de ~6500px para ~4000px. Setas, teclado (← → Home End), arrasto e
  clique num vizinho movem o **scroll** para a posição desse projeto, para o
  centro e a página dizerem sempre o mesmo. Sem pin no telemóvel e com
  movimento reduzido: aí é só manual. A seleção vive no DOM (`aplicar`), não no
  React, pela regra do GSAP acima; só o cartão do centro tem elementos
  focáveis. O desfoque do vidro está só no cartão do centro. O capítulo é
  **inverso**: vidro claro sobre creme no escuro, vidro escuro sobre grafite no
  claro, com fundo de metal.
- **Materiais por capítulo** (`MaterialGround`, docs/10): galeria metal,
  `NaMesa` vidro, processo cristal, serviços vidro (no palco pinado, não na
  secção), pacotes cetim. As junções continuam a ser as `Curva`, agora por
  papel (`ground="base|papel|verde|quente|fim"`); o rodapé lê `--fim-ground`, e
  a home troca-o com `html:has(.home-packages)` e o portfólio com
  `html:has(.portfolio-fim)`.
- **Pacotes da home.** Três placas `MaterialSurface` (grafite no escuro,
  cristal no claro, Website em forest/mint) com o objeto de cada pacote —
  folha, camadas, expositor — e as colunas comparáveis. Capítulo quente.
- **Tema** (docs/02): botão sol/lua fixo no canto inferior esquerdo. Por causa
  dele, o texto dos serviços em telemóvel subiu para `bottom: 5.5rem`, o
  acordeão de `/servicos` ganhou `md:pb-20` e o rodapé `pb-24`: nenhum controlo
  das cenas pinadas nem do fim da página fica por baixo do botão (medido em
  seis larguras). O indicador de desenvolvimento do Next passou para a direita
  (`devIndicators` em `next.config.ts`).
- **Carris no telemóvel** (`components/paginas/Carril.tsx`): portfólio (capa,
  nome, ano, estado, serviços e "Explorar projeto" no mesmo cartão) e serviços
  (objeto, nome, texto, etiquetas e "Falar sobre isto"). Scroll nativo com
  snap, contador, setas e ← →, sem autoplay. O índice e o acordeão continuam a
  partir de 768px. O acordeão monta e desmonta o pin com `gsap.matchMedia`, e o
  `Providers` reordena os pins também aos 768px.
- **Caso de estudo** (docs/06): `Dispositivos.tsx` e `notasDoCaso`.
- **Instagram** com o perfil (`InstagramLink`, `perfil()` em `lib/site.ts`) na
  navegação a partir de 1280px, no menu, no portfólio, no contacto e no rodapé.

### O que foi verificado — conjunto final

Build de produção (`next build --webpack` + `next start`), Playwright com o
Chromium headless da cache local, nos dois temas:

- tema: segue o sistema já no primeiro desenho (no `DOMContentLoaded`); a
  escolha manual vence o sistema, sobrevive a navegação de cliente e a
  recarregar; sem escolha, acompanha o sistema em direto; Enter no botão
  troca, dica visível ao foco, alvo de 48px; o Estúdio fica escuro com claro
  guardado;
- resize em oito sequências entre 390 e 1440px, nos dois temas, e em
  `/servicos` (1366→390→1366, 390→1366): pins e altura iguais aos de um
  carregamento a frio;
- carrossel: → End, seguinte no último (volta ao primeiro), anterior, scroll a
  50% do pin (projeto 04), clique num vizinho, Tab entra no link do centro;
  nenhum vizinho focável; ir a um caso e voltar mantém três pins;
- telemóvel com toque emulado: gesto horizontal troca o projeto, o vertical
  continua a rolar a página; carris do portfólio e dos serviços avançam; no
  caso, a vista Telemóvel tem proporção 0,462 e o scroll fica dentro do ecrã;
- movimento reduzido nos dois temas: sem pins, nada escondido,
  cartões sem transição, carrossel e roda manuais;
- contraste AA de todo o texto visível (incluindo navegação, rodapé e o
  formulário em erro), 1366 e 390px, nos dois temas: zero falhas;
- matriz 320, 390, 768, 1024, 1366 e 1440 na home e oito rotas interiores, nos
  dois temas: zero overflow, zero imagens partidas, zero erros de consola.

Não verificado: dispositivos físicos, Safari e Firefox, leitor de ecrã,
Lighthouse, Core Web Vitals e o custo real do `backdrop-filter` em telemóveis
modestos (está no cartão do centro, nos controlos, no botão do tema e, só no
tema claro, nas placas de material).

## Revisão da integração contra as previews — 17 de outubro

Esta passagem completa diferenças entre a integração e os estudos 3032/3042/3043:

- `PackagePlates` é a implementação única da bancada aprovada, usada na home
  e em `/servicos` através de `PacotesBancada`. Os três objetos são landing,
  development v3 e commerce; Website leva forest/mint e CTA cheio. Substitui
  a bancada antiga de três colunas e a sua etiqueta de popularidade.
- As capas interiores usam `MaterialGround`: vidro verde em Sobre, cristal
  em Serviços e cetim no Portfólio. A escala `interior-cover` segue os estudos
  sem os títulos de 74px que alongavam as capas mobile. O rótulo da página
  continua disponível a leitores de ecrã, visualmente o título lidera.
- Sobre usa três linhas em grelha, com texto e notas associados, alternadas
  em desktop e em fluxo em mobile. As notas absolutas foram removidas: a
  larguras intermédias sobrepunham-se ao texto central.
- `/servicos`: percurso em cristal, pacotes em cetim quente e FAQ mate. A
  FAQ usa disclosures HTML (`details`/`summary`), primeira aberta, grupo
  exclusivo, teclado nativo. Respostas e JSON-LD mantêm o mesmo conteúdo.
- Portfólio mobile mantém a capa, nome, estado e tags juntos; o cartão ativo
  ganha aresta/reflexo, escala e opacidade próprias. O vizinho anuncia a
  continuação. Sem autoplay e sem blur adicional. O índice desktop permanece.
- Privacidade inclui índice de âncoras (lateral sticky em desktop, horizontal
  em mobile), como na preview. O conteúdo legal e a data não mudam.
- Galeria: o fundo metálico vive agora dentro do palco pinado. Os cartões
  partilham a mesma célula de grid, que reserva a altura real do conteúdo:
  tags longas não colidem com as setas. O pin desktop só existe a partir de
  1024×800; em portáteis mais baixos a galeria é manual e a página segue em
  fluxo, para título, cartão e controlos nunca ficarem cortados.

Esta revisão é visual e funcional; não altera catálogo, estados de projetos,
contactos, preços ou compromissos comerciais.

A camada fixa de `Cruz` corta apenas a decoração no limite do viewport
(`overflow-clip`), evitando os 7px de scroll horizontal observados a 320px.
A entrada do título do hero desloca o título inteiro 12px de cima para baixo;
a entrada anterior das linhas a partir de +38px cruzava temporariamente a
introdução no telemóvel. O texto continua visível por omissão e o movimento
reduzido mantém a pose final.

### Afinação do header, menu e asset mobile

O header usa vidro nos dois temas e a cápsula desktop tem aresta/reflexo.
O menu mobile é um `dialog` na top layer, irmão do header, com margem de 12px,
vidro e fundo da página visível. Assim o blur do header não o contém.
Foco modal, Escape, links e reposição do scroll mantêm o comportamento nativo.

Na home mobile, os quatro seletores passam a uma fila acima da escultura,
que fica centrada em 50% da largura. A meia-roda mantém-se desde 768px.
O número decorativo grande desaparece em mobile, pois já está no seletor.
A figura ocupa a linha flexível entre os seletores e o texto, centrada nos
dois eixos. Mede até 86vw/40svh, reduzindo-se à altura realmente disponível,
com contain; o texto permanece em fluxo na linha inferior.

`Reveal` usa `toggleActions: play none none none` em vez de `once`: mantém
o trigger até ao unmount, sem repetir a animação nem remover triggers durante
o refresh síncrono de um pin posterior. Essa remoção podia invalidar a lista
interna do GSAP e falhar ao ler `end`. `Providers` remede após duas frames
também em navegação de cliente e ao cruzar 720px de altura.

A galeria pina a partir de **1024px de largura e 720px de altura**, e não de
800px: 1366×768 é o portátil de referência e lá a galeria tem de continuar
conduzida pelo scroll. Entre 720 e 799px o palco compacta-se (menos margem,
cartão a `min(30vw, 40svh)`). Medido com o projeto ao centro a meio do pin:
título abaixo do cabeçalho e controlos dentro do ecrã a 1024×720, 1024×768,
1280×720, 1366×768, 1440×900 e 1920×1080. A 1024×700 o título passava 4px por
baixo do cabeçalho — por isso o limite é 720, e abaixo dele a galeria é
manual.

### Consistência dos títulos

À exceção do hero da home, títulos principais, interiores e fecho usam o mesmo token de tamanho
e entrelinha (`docs/02`), incluindo a galeria pinada e QR/NFC. Cartões do
processo, serviços, pacotes, projetos e subtítulos usam 24px/peso 650.
A exceção é o nome do serviço nas cenas da home a partir de 768px: ao lado
de um número de 11rem é o título da cena, e volta à medida principal (a 24px
lia-se como legenda). Entre 1024 e 1279px fica em 3rem, com o bloco a 38vw,
para não chegar à figura — medido nas quatro cenas a 1024, 1180 e 1279px.
Não alterar o tamanho de um capítulo isoladamente; ajustar o token partilhado.

### Centragem mobile e header — 18 de outubro

O carril do processo usa margens simétricas calculadas pela largura do card
(84vw, máximo 24rem). Primeiro e último cartões ficam centrados; a fila
forma um grupo com título e introdução, centrado verticalmente no palco,
com intervalo de 2,5rem (1rem em ecrãs até 700px). Cards até 26rem de altura,
com adaptação a ecrãs de 700px ou menos. A grelha tem coluna `minmax(0, 1fr)`
para a largura do carril não alargar o título nem o palco.
O header usa a receita de vidro reforçada documentada em `docs/02`.

### Ritmo das secções e destaques editoriais — 18 de outubro

`Section` usa margens internas simétricas de 48px / 80px / 96px (mobile / sm /
lg); `top` e `bottom` continuam a desligar cada metade. O título, introdução e
conteúdo formam um conjunto: não prender o título ao topo de um palco enquanto
os cartões ficam centrados numa área independente.

As capas interiores usam altura mínima `min(680px, 78svh)` e padding simétrico
`clamp(4rem, 7vw, 6rem)`; em mobile, altura natural e 4rem por lado. Na secção
“Em que acreditamos”, objeto e título alinham pelo centro em desktop; em mobile
o objeto ocupa até 90% da largura e centra-se no mesmo eixo do conteúdo.

`Capa` e `PageHero` aceitam `ReactNode` para destacar uma parte do título com
`em`, sem alterar o texto. Serviços, Sobre, Portfólio, Contacto, Privacidade e
capítulo QR/NFC seguem a assinatura da home descrita em `docs/02`. Nomes de
clientes, títulos de cartões e títulos legais de navegação mantêm-se diretos.
O fecho aplica itálico à segunda frase, preservando tinta escura sobre laranja.

## A galeria anda sozinha, alumínio e atalhos — 18 de outubro

Revisão pedida sobre a preview da Vercel.

- **Galeria (`ProvaCarrossel`) sem pin.** Obrigar a percorrer os sete
  projetos para chegar à secção seguinte custava ~4000px de scroll. Agora a
  secção tem a altura do conteúdo e o carrossel **passa sozinho a cada 2 s**.
  Para com o rato em cima, com foco de teclado lá dentro (`:focus-visible`, para
  um clique numa seta não o deixar parado), com o botão de pausa
  (`aria-pressed`; o hover não serve a quem usa o dedo — WCAG 2.2.2), fora do
  ecrã (`IntersectionObserver`), com o separador escondido e com movimento
  reduzido (aí nem arranca). Setas, ← → Home End, arrasto e clique num vizinho
  continuam e recomeçam a contagem. O contador só é `aria-live` com a pausa
  ligada — com a volta a andar seria uma voz a cada 2 s.
- **A troca é um movimento, não dois quadros.** Posição, `z-index` (troca a
  meio, `steps(1, jump-both)`), transparência da capa e do texto (`--fade`) e
  desfoque correm na mesma curva e na mesma duração (`--troca`, 760ms). Os
  vizinhos a ±1 têm `blur(0px)` para o vidro poder entrar em transição. O
  cartão que dá a volta (−3 → +3) recebe `data-volta`: troca de lado sem
  transição de posição, a partir de opacidade 0 — não atravessa o palco por
  trás dos outros. O listener de 720px de altura saiu do `Providers`.
- **Abertura dos capítulos (`--abertura`).** `clamp(7rem, 5.5rem + 2.5vw,
  8.5rem)`: do topo do capítulo ao título, folgando o cabeçalho flutuante
  (81px). Usam-na a galeria, o processo (palco no telemóvel e título absoluto
  em desktop) e os pacotes (`Section top={false}` + `pt-[var(--abertura)]`).
  Medido a 1440×900: títulos a 122–124px do topo; antes 62px (galeria, por
  baixo do cabeçalho), 88px (processo) e 94px (pacotes). A âncora `#trabalho`
  do herói deixa o título visível a 122px (1366) e 112px (390).
- **Processo.** `easeCarta` passou de `back.out(1.4)` (~8% de ressalto) para
  `back.out(0.6)` (~1,25%). Os cartões são `MaterialSurface finish="aluminio"`
  (docs/10), com a mesma inclinação ao ponteiro.
- **Acordeão da `/servicos`.** A figura é a primeira linha da grelha da coluna
  (`grid-rows-[minmax(0,1fr)_auto_auto]`, imagem `fill` + `object-contain`) e
  ocupa o espaço todo por cima do texto. As colunas são de alumínio escovado
  (`.coluna` em `paginas.module.css`); a aberta sobe a sombra e ganha um fio de
  acento na borda.
- **FAQ animada.** `::details-content` com `interpolate-size: allow-keywords`
  anima a altura até `auto`; a resposta desce 10px e acende (`@starting-style`).
  Sem suporte, abre de uma vez como antes. Sem JavaScript.
- **Micro-movimento.** A seta dos `Button` avança 2px no hover; as ligações de
  texto com seta marcam-na com `data-seta="diagonal|frente|baixo"` e a regra em
  `@layer base` move-a na direção certa. Campos com halo suave no foco,
  atalhos do formulário com visto que entra.
  Tudo cortado pela regra global de movimento reduzido.
- **Contacto compacto.** Email e telefone uma linha cada, com o mesmo desenho,
  e disponibilidade e redes lado a lado a partir de `sm`. (Em outubro o
  telefone eram três linhas com retrato, uma por pessoa; desde dezembro de
  2026 é o número da empresa, ver docs/01.)
- **Destinos dos botões.** Rastreio de todas as ligações internas de `/`,
  `/portfolio`, `/servicos`, `/sobre`, `/contacto`, `/privacidade` e um caso de
  estudo: todas 200, todas as âncoras existem. "Pedir proposta" e "Falar sobre
  isto" levam o assunto (`contactoCom`).

## O loader, o menu e o disco do NFC — 19 de outubro

- **O loader (`components/Carregador.tsx`).** Cortina no `--bg` com o "D+":
  o "+" roda um quarto de volta e assenta, e uma barra fina enche. Montado
  pela `CascaDoSite`, por isso existe em todas as páginas do site público e
  nunca no Estúdio. Na **primeira entrada** vem do servidor e cobre desde o
  primeiro paint; sai depois do `load` e das fontes, nunca antes de 700 ms
  nem depois de 2,5 s. Em **cada navegação** volta a cobrir num
  `useLayoutEffect` (antes do paint) e abre aos 350 ms. A saída é a cortina a
  abrir para cima (`clip-path`, 0,7 s) com o logótipo a subir e a apagar.
  Sem JavaScript não aparece (`html:not(.js)`); se a hidratação falhar, uma
  animação de segurança esconde-o aos 4 s. Com movimento reduzido o "+" não
  roda e a cortina sai de uma vez (medido: 365 ms na primeira carga). É
  `aria-hidden`. Testes que fotografam a página têm de esperar que
  `.carregador` desapareça do DOM.
- **Menu do telemóvel.** Deixou de ser uma folha do ecrã inteiro com metade
  vazia: é um painel que desce do topo com a altura do conteúdo (553px a
  390×844), rola por dentro num ecrã baixo e tem por trás a página escurecida e
  desfocada (`::backdrop`).
- **O "+" do vídeo NFC (`NaMesa`).** O "+" esticado a 140% lia-se como duas
  barras verdes a sair dos lados do vídeo. Passou a disco de vidro verde
  (`--accent` misturado no `--ground`) com o "+" recortado lá dentro, a mesma
  figura do disco cobre do herói. Continua a mexer-se com o scroll em desktop.

## Fluidez do processo — 19 de outubro

A translação da fila até 1279px usa um tween ligado ao ScrollTrigger, com
`scrub: 0.35` e interpolação linear. A medição do percurso ocorre apenas na
criação/refresh, sem leituras de largura e `gsap.set` a cada atualização.
O ramo anterior tinha `scrub` sem animação associada: os saltos do scroll
passavam diretamente à posição. A fila já não tem troços mortos nos extremos.
Em desktop, o leque conserva as poses e os quatro passos, com 1,4 ecrãs de
movimento e pausas de 0,12 ecrã; antes consumia 2,5 ecrãs no total, agora 1,64.
Movimento reduzido mantém a fila nativa e o leque estático.

## Junções e perguntas sem saltos — 19 de outubro

As camadas de MaterialGround desvanecem nos 7rem das extremidades (no máximo
18% da altura) até ao ground sólido, igual ao token da Curva. A textura e os
planos deixam de terminar numa aresta reta visível. Serviços ganha Curva nas
passagens base → quente → base em torno dos pacotes.

A FAQ usa `Perguntas.tsx`: mantém details/summary nativos e as respostas do
array da página, mas anima a altura medida com Web Animations durante 360ms.
O conteúdo só fecha no fim da animação; não tem fade nem starting-style.
A pergunta anterior recolhe enquanto a nova expande. Cliques repetidos
interrompem a animação a partir da altura visível; resize e mudança da
preferência de movimento terminam a animação. Movimento reduzido é imediato.
Sem JavaScript, os disclosures nativos continuam funcionais. O refresh de
ScrollTrigger ocorre após a altura assentar, não a cada frame. Esta receita
substitui a anterior dependência de interpolate-size e ::details-content.

## Revisão antes de publicar — 19 de outubro

- **Os títulos de secção acabam em ponto**, com ou sem acento em itálico.
  "Por onde podemos começar", "Perguntas frequentes" e "Em que acreditamos"
  eram os únicos sem ele (o mesmo "Por onde podemos começar." da home tinha).
- **O título do contacto** tem o acento só em "projeto." e cola-o a "o teu"
  com espaços inseparáveis: o itálico laranja já não fica sozinho numa linha.
- **O 404 tem `<title>` próprio** ("Página não encontrada") e `noindex`;
  herdava o da home.
- **Uma rede sem `href` diz "em breve" no rodapé** (docs/01).
