/** docs: docs/06-projetos.md — o shape, as regras e as lacunas por preencher estão aí. */

export type Project = {
  slug: string;
  name: string;
  client: string;
  category: string;
  year: string;
  /** Data em que este caso de estudo foi **reescrito**, em `YYYY-MM-DD`. Não é o
   *  `year` — esse é o ano do trabalho, e serviria `2026-01-01` a seis projetos,
   *  uma data que nunca aconteceu. É a única coisa que o `app/sitemap.ts` aceita
   *  como `lastModified`: escreve-se à mão quando o texto muda de facto, e quem
   *  não a tiver continua a não emitir data nenhuma. Não preencher em massa. */
  updatedAt?: string;
  /** Só quando o site está mesmo no ar — sem isto, não há botão de visita. */
  url?: string;
  summary: string;
  services: string[];
  /** Qual das cores da marca tinge a capa deste projeto. */
  accent: "primary" | "accent";
  /** Fora do site sem sair do catálogo: some do portfólio, da home, do
   *  sitemap e do "próximo projeto", e o endereço redireciona para
   *  `/portfolio` (`next.config.ts`). Tirar o campo devolve-o. Ver docs/06. */
  oculto?: boolean;
  /** "em-curso" mostra a etiqueta no card e no caso de estudo. */
  status: "em-curso" | "concluido";
  /** Capa do card, em /public/capas. Sem imagem, cai na forma gerada em CSS. */
  image?: string;
  imageAlt?: string;
  /** Corpo do caso de estudo. */
  overview: string;
  contribution: string;
};

/**
 * O catálogo alimenta o portfólio; a seleção da home vive em HOME_PROJECT_SLUGS.
 * A cor de capa alterna entre `primary` e `accent` — ver docs/06.
 */
const catalogo: Project[] = [
  {
    slug: "cafe-preguica",
    name: "Café Preguiça",
    client: "Café Preguiça — Cocktails & Snacks",
    category: "Café & cocktail bar",
    year: "2026",
    updatedAt: "2026-10-16",
    status: "concluido",
    url: "https://cafepreguica.pt",
    image: "/capas/cafe-preguica.jpg",
    imageAlt:
      "Site do Café Preguiça, com a identidade da casa e a apresentação dos cocktails e snacks.",
    summary:
      "Da mesa à ementa, por QR code ou NFC. Um site com a personalidade da casa e um painel para a equipa gerir a carta.",
    services: [
      "Web Design",
      "Desenvolvimento",
      "Menus & Ecrãs Digitais",
      "Painel de Gestão",
    ],
    accent: "primary",
    overview:
      "O Café Preguiça, em Ermesinde, precisava de levar a identidade do espaço para o digital e tornar a carta acessível a quem já está à mesa. A equipa precisava também de autonomia para atualizar produtos e preços sem depender de alterações ao código.",
    contribution:
      "Desenhámos e desenvolvemos o site em português e inglês, com uma apresentação própria dos cocktails e snacks. Criámos a ementa digital e o painel que permite à equipa gerir a carta. Nas mesas, os suportes com QR codes e NFC abrem a ementa: basta ler o código com a câmara ou aproximar um telemóvel compatível. Os acessos por mesa podem ser acompanhados no painel, ligando a experiência no espaço à ferramenta de gestão.",
  },
  {
    slug: "cafe-avenida",
    name: "Café Avenida",
    // Oculto a 19 de outubro, por pedido do utilizador (docs/06).
    oculto: true,
    client: "Café Avenida",
    category: "Café & restauração",
    year: "2026",
    updatedAt: "2026-10-16",
    status: "concluido",
    url: "https://cafe-avenida.vercel.app",
    image: "/capas/cafe-avenida.jpg",
    imageAlt:
      "Página inicial do Café Avenida, com fotografia do espaço e acesso à ementa.",
    summary:
      "Uma casa com presença própria na web. Site e ementa em três línguas, acessíveis no telemóvel por QR code.",
    services: ["Web Design", "Desenvolvimento", "Menus & Ecrãs Digitais"],
    accent: "accent",
    overview:
      "O Café Avenida, em Alpendurada, precisava de um site que apresentasse o espaço, mostrasse as sugestões da casa e desse acesso simples à ementa, tanto antes da visita como à mesa.",
    contribution:
      "Criámos o site com fotografias do espaço, galeria, sugestões, localização e horário com indicação de aberto ou fechado. A ementa está disponível em português, inglês e francês, organizada por categorias e preparada para consulta no telemóvel. Os QR codes nas mesas dão acesso direto à carta, e as imagens otimizadas mantêm a navegação leve.",
  },
  {
    slug: "damira",
    name: "Confeitaria Damira",
    client: "Confeitaria Damira",
    category: "Loja online · Confeitaria",
    year: "2026",
    updatedAt: "2026-12-03",
    status: "concluido",
    url: "https://www.damira.pt",
    image: "/capas/damira-20261203.jpg",
    imageAlt:
      "Página inicial da Confeitaria Damira, com o título «Histórias com sabor.» e um boneco de gengibre pendurado na árvore de Natal.",
    summary:
      "Uma loja online feita à medida da casa, do bolo montado camada a camada ao pedido que sai no balcão.",
    services: ["Web Design", "Desenvolvimento", "Painel de Gestão", "Motion & Interação"],
    accent: "primary",
    overview:
      "A Confeitaria Damira, em Ermesinde, junta pastelaria, padaria e cozinha desde 1996. Precisava de receber encomendas online sem perder o fio no balcão, com um site que parecesse a casa e não uma loja qualquer, e que respeitasse as regras da cozinha: mínimos, horários, prazos e dias sem encomenda.",
    contribution:
      "Desenhámos e desenvolvemos a loja online à medida da casa, com a identidade, as fotografias e as escolhas da equipa da Damira, afinadas ecrã a ecrã até cada botão fazer o que a casa queria. O catálogo junta os sabores de Natal, os bolos, a carta do dia a dia, o vegan e os kits de festa, com 10% de desconto em todas as encomendas. O bolo personalizado monta-se camada a camada, e cada escolha só mostra o que combina com a anterior. No fim, levanta-se na loja, com dia e hora marcados, e paga-se no balcão, ou recebe-se em casa, por orçamento e transferência. Fizemos também o painel do balcão, onde cada pedido entra, recebe proposta e se acompanha até sair, e o da gerência, para mudar produtos, preços, fotografias e as opções do bolo, ou pausar a loja quando a cozinha está cheia. O site fala português e inglês."
  },
  {
    slug: "taskuinha-do-pirata",
    name: "Taskuinha do Pirata",
    client: "Rumoceano — Taskuinha",
    category: "Taberna de petiscos",
    year: "2026",
    updatedAt: "2026-10-19",
    status: "concluido",
    url: "https://taskuinhapirata.pt",
    image: "/capas/taskuinha-do-pirata.jpg",
    imageAlt:
      "Página inicial da Taskuinha do Pirata, com o nome em letra de tabuleta sobre a fotografia da fachada da taberna à noite e um esqueleto pirata sentado num baú a beber uma cerveja.",
    summary:
      "Um site que veste a decoração da taberna e põe a ementa em quatro línguas, para quem chega pela praia e pelo Caminho de Santiago.",
    services: [
      "Web Design",
      "Desenvolvimento",
      "Menus & Ecrãs Digitais",
      "Painel de Gestão",
    ],
    accent: "accent",
    overview:
      "A Taskuinha do Pirata é uma taberna à beira-mar em Vila Chã, decorada de alto a baixo: barris na fachada a soletrar o nome, tecto de tábuas turquesa com um mural de nau em tempestade e um esqueleto pirata sentado à porta. O pedido do dono foi só um, e não era sobre design — o site não podia parecer uma coisa à parte do restaurante. Quem entrasse tinha de sentir que já estava dentro da casa. E como a porta dá para o Caminho de Santiago, metade de quem chega no Verão não fala português.",
    contribution:
      "Desenhámos e desenvolvemos o site de raiz, com a casa real como referência: madeira, pergaminho e letra de tabuleta, num tema nocturno único, com fotografias do espaço por trás de cada secção. A ementa completa vive numa página só, e o site inteiro fala quatro línguas — português, inglês, francês e espanhol — cada uma com o seu endereço, para se poder enviar a um amigo. Do mesmo desenho saiu a ementa impressa, pronta a entregar na gráfica. Criámos também o painel de gestão, onde a casa muda pratos, preços e horário sem nos ligar.",
  },
  {
    slug: "imperio-auto-concept",
    name: "Império Auto Concept",
    client: "Império Auto Concept",
    category: "Stand automóvel",
    year: "2026",
    updatedAt: "2026-10-19",
    status: "concluido",
    url: "https://www.imperioautoconcept.com",
    image: "/capas/imperio-auto-concept.jpg",
    imageAlt:
      "Página inicial do Império Auto Concept, com filtro de pesquisa por marca, modelo e combustível sobre uma fotografia de uma viatura.",
    summary:
      "Um stand online com página própria para cada viatura e um painel que liberta a equipa dos portais de classificados.",
    services: ["Web Design", "Desenvolvimento", "Painel de Gestão"],
    accent: "primary",
    overview:
      "O Império Auto Concept vende automóveis e queria deixar de depender dos portais de classificados para mostrar o stock. O desafio era ter um site próprio, onde cada viatura tem a sua página, e que a equipa conseguisse manter atualizado sem nos ligar de cada vez que entra ou sai um carro.",
    contribution:
      "Desenhámos e desenvolvemos o site de raiz, com base de dados própria: cada viatura tem a sua página, e quem chega filtra o stock por marca, modelo e combustível sem sair da página inicial. O painel de gestão deixa a equipa publicar novos anúncios, editar os que já existem, gerir as fotografias de cada viatura e marcar o que já foi vendido — tudo sem tocar em código.",
  },
  {
    slug: "jsk",
    name: "JSK",
    client: "JSK",
    category: "Plataforma multi-serviço",
    year: "2025",
    status: "concluido",
    url: "https://jsk.pt",
    image: "/capas/jsk.jpg",
    imageAlt:
      "Página inicial da JSK, com o título de boas-vindas sobre uma fotografia de equipamento de videovigilância e um formulário de orçamento.",
    summary:
      "Várias áreas de negócio numa só plataforma, com uma navegação que se mantém simples à medida que a empresa cresce.",
    services: ["Web Design", "Desenvolvimento", "SEO"],
    accent: "primary",
    overview:
      "A JSK reúne diferentes serviços sob a mesma marca e precisava de um site que apresentasse cada área com clareza, sem confundir o visitante. O desafio foi criar uma estrutura capaz de acomodar vários tipos de conteúdo e continuar fácil de navegar.",
    contribution:
      "Desenhámos e construímos o site do zero. Começámos por arrumar os serviços de forma que cada visitante chegue depressa ao que lhe interessa, demos-lhes uma linguagem visual comum e escrevemos o site a pensar em velocidade e em aparecer nas pesquisas. Ficou uma base pronta a receber novos serviços sem ter de se refazer nada.",
  },
  {
    slug: "antonio-home-repair",
    name: "António Home Repair",
    client: "António Home Repair Services",
    category: "Serviços ao domicílio",
    year: "2025",
    status: "concluido",
    url: "https://antoniohomerepairservices.pt",
    image: "/capas/antonio-home-repair.jpg",
    imageAlt:
      "Página inicial da António Home Repair Services, com o título a laranja sobre um fundo preto com ilustrações de ferramentas.",
    summary:
      "Um site que troca o passa-palavra por contactos que chegam do telemóvel, para quem repara e mantém casas ao domicílio.",
    services: ["Web Design", "Desenvolvimento"],
    accent: "accent",
    overview:
      "A António Home Repair Services queria deixar de depender do passa-palavra e passar a ter presença online própria — um site que explicasse os serviços e tornasse o contacto imediato, sobretudo a partir do telemóvel.",
    contribution:
      "Tratámos da identidade, do design e do desenvolvimento. Organizámos os serviços de forma legível, demos destaque às chamadas para ação e otimizámos para mobile e pesquisa local, onde estão os clientes deste tipo de negócio.",
  },
];

/**
 * Os casos em tópicos curtos — "o que era preciso" e "o que fizemos" —, que é
 * o que a página do caso mostra desde outubro de 2026, por pedido do
 * utilizador. Resumem o `overview` e o `contribution` de cada projeto sem
 * acrescentar nada: as pendências (sites em
 * construção) continuam ditas. O texto longo fica no catálogo. Ver docs/06.
 */
export const notasDoCaso: Record<string, { preciso: string[]; feito: string[] }> = {
  "cafe-preguica": {
    preciso: [
      "Levar a identidade da casa para o digital.",
      "Dar autonomia à equipa para atualizar a carta.",
    ],
    feito: [
      "Site em português e inglês.",
      "Ementa digital e painel de gestão.",
      "QR code e NFC nas mesas.",
    ],
  },
  "cafe-avenida": {
    preciso: [
      "Apresentar o espaço e as sugestões da casa.",
      "Facilitar o acesso à ementa antes e durante a visita.",
    ],
    feito: [
      "Site com galeria, localização e horário.",
      "Ementa em português, inglês e francês.",
      "QR codes nas mesas.",
    ],
  },
  "taskuinha-do-pirata": {
    preciso: [
      "Trazer a decoração da taberna para o site.",
      "Receber quem chega sem falar português.",
    ],
    feito: [
      "Design inspirado na casa real.",
      "Site e ementa em quatro línguas.",
      "Ementa impressa e painel de gestão.",
    ],
  },
  "imperio-auto-concept": {
    preciso: [
      "Mostrar o stock num site próprio.",
      "Dar uma página a cada viatura.",
    ],
    feito: [
      "Pesquisa por marca, modelo e combustível.",
      "Base de dados e páginas de viaturas.",
      "Painel de gestão para o stock e as fotos.",
    ],
  },
  "jsk": {
    preciso: [
      "Organizar várias áreas de negócio.",
      "Manter a navegação clara ao crescer.",
    ],
    feito: [
      "Design e desenvolvimento de raiz.",
      "Serviços com linguagem visual comum.",
      "Preparado para velocidade e pesquisa.",
    ],
  },
  "antonio-home-repair": {
    preciso: [
      "Criar presença online própria.",
      "Facilitar contactos a partir do telemóvel.",
    ],
    feito: [
      "Identidade, design e desenvolvimento.",
      "Serviços organizados e contactos em destaque.",
      "Otimização para mobile e pesquisa local.",
    ],
  },
  "damira": {
    preciso: [
      "Receber encomendas online sem perder o fio no balcão.",
      "Um site com a cara da casa, e não de uma loja qualquer.",
      "Respeitar as regras da cozinha: mínimos, horários e prazos.",
    ],
    feito: [
      "Loja online à medida, em português e inglês.",
      "Bolo personalizado, camada a camada.",
      "Levantar e pagar na loja, ou receber em casa.",
      "Painéis do balcão e da gerência.",
    ],
  },
};

/**
 * Uma peça mostrada em cartão no caso de estudo: imagem, título e **uma frase**.
 * `desenho` é um plano (SVG, sem fundo), `captura` é um print real. Ver docs/06.
 */
export type Peca = {
  titulo: string;
  texto: string;
  tipo: "desenho" | "captura";
  imagem: { src: string; width: number; height: number };
};

/**
 * O que um projeto **ainda em desenvolvimento** vai ter, em desenhos — para
 * quem não tem endereço nem captura, e não pode mostrar fotografias. Um
 * trabalho por entregar não se explica em parágrafos. Os desenhos saem de
 * `scripts/desenhar-damira.mjs`. A Damira foi para o ar a 3 de dezembro: com
 * `capturas`, a página já não mostra estas peças (ficam guardadas).
 */
export const pecasDoCaso: Record<string, Peca[]> = {
  "damira": [
    {
      titulo: "Loja online",
      texto: "O cliente escolhe, junta ao cesto e encomenda, do telemóvel ou do computador.",
      tipo: "desenho",
      imagem: { src: "/projetos/damira/loja.svg", width: 380, height: 680 },
    },
    {
      titulo: "Painel do balcão",
      texto: "Cada pedido entra na hora e passa de “por preparar” a “pronto” com um toque.",
      tipo: "desenho",
      imagem: { src: "/projetos/damira/balcao.svg", width: 840, height: 620 },
    },
    {
      titulo: "Painel da gerência",
      texto: "Produtos, preços e horários num só sítio, com as vendas à vista.",
      tipo: "desenho",
      imagem: { src: "/projetos/damira/gerencia.svg", width: 980, height: 640 },
    },
  ],
};

/**
 * O painel de gestão por dentro: prints reais, tirados em 19 de outubro de
 * 2026 com a conta da DevPlus, cortados sem nomes de pessoas nem sessões.
 * Servidos de `public/projetos/<slug>/`. A primeira peça vai a toda a largura
 * quando são três. Ver docs/06.
 */
export const painelDoCaso: Record<string, Peca[]> = {
  // Damira: prints do painel em modo de teste, com pedidos fictícios (docs/06).
  "damira": [
    {
      titulo: "O balcão",
      texto: "Os pedidos por dia, os urgentes à vista, e o que falta confirmar.",
      tipo: "captura",
      imagem: { src: "/projetos/damira/painel-balcao-20261203.webp", width: 1400, height: 973 },
    },
    {
      titulo: "A resposta",
      texto: "Um preço para o bolo, e o cliente recebe a proposta para aceitar.",
      tipo: "captura",
      imagem: { src: "/projetos/damira/painel-proposta-20261203.webp", width: 880, height: 781 },
    },
    {
      titulo: "As opções do bolo",
      texto: "A casa escolhe que coberturas combinam com cada massa, e o site obedece.",
      tipo: "captura",
      imagem: { src: "/projetos/damira/painel-bolos-20261203.webp", width: 1400, height: 973 },
    },
    {
      titulo: "Os produtos",
      texto: "Preços, tamanhos, alergénios e fotografias, mudados pela casa sem nos ligar.",
      tipo: "captura",
      imagem: { src: "/projetos/damira/painel-produto-20261203.webp", width: 1400, height: 973 },
    },
  ],
  "cafe-preguica": [
    {
      titulo: "O painel da casa",
      texto: "A carta, as leituras das mesas e a newsletter, à vista assim que se entra.",
      tipo: "captura",
      imagem: { src: "/projetos/cafe-preguica/painel-inicio.webp", width: 1400, height: 712 },
    },
    {
      titulo: "A ementa",
      texto: "Preços, pratos novos e o que acabou, mudados pela equipa sem nos ligar.",
      tipo: "captura",
      imagem: { src: "/projetos/cafe-preguica/painel-ementa.webp", width: 1400, height: 1000 },
    },
    {
      titulo: "As mesas",
      texto: "Quantas vezes cada mesa abriu a carta por QR ou NFC, e a que horas.",
      tipo: "captura",
      imagem: { src: "/projetos/cafe-preguica/painel-mesas.webp", width: 1380, height: 812 },
    },
  ],
  "taskuinha-do-pirata": [
    {
      titulo: "A ementa",
      texto: "Pratos e preços mudam-se aqui, categoria a categoria.",
      tipo: "captura",
      imagem: { src: "/projetos/taskuinha-do-pirata/painel-ementa.webp", width: 880, height: 770 },
    },
    {
      titulo: "A casa",
      texto: "Horário, telefone e morada atualizados pela casa, sem tocar em código.",
      tipo: "captura",
      imagem: { src: "/projetos/taskuinha-do-pirata/painel-horario.webp", width: 880, height: 595 },
    },
  ],
  "imperio-auto-concept": [
    {
      titulo: "As viaturas",
      texto: "Todo o stock numa lista, com o estado e o preço de cada carro.",
      tipo: "captura",
      imagem: { src: "/projetos/imperio-auto-concept/painel-viaturas.webp", width: 1124, height: 580 },
    },
    {
      titulo: "As fotos",
      texto: "Carregam-se, ordenam-se e escolhe-se a capa de cada anúncio.",
      tipo: "captura",
      imagem: { src: "/projetos/imperio-auto-concept/painel-fotos.webp", width: 840, height: 600 },
    },
    {
      titulo: "A ficha",
      texto: "Marca, preço, quilómetros e o resto da ficha, num formulário só.",
      tipo: "captura",
      imagem: { src: "/projetos/imperio-auto-concept/painel-ficha.webp", width: 840, height: 600 },
    },
  ],
};

/**
 * A loja por dentro: prints reais do site no ar, para as lojas online, onde
 * as molduras de `Dispositivos` mostram a página inicial mas não o que se faz
 * nela. Tirados a 1440×900 e ampliados 2×, com o cesto só no browser (nenhum
 * pedido enviado). Servidos de `public/projetos/<slug>/`. Ver docs/06.
 */
export const lojaDoCaso: Record<string, Peca[]> = {
  "damira": [
    {
      titulo: "O catálogo da casa",
      texto: "Natal, bolos, carta do dia a dia, vegan e festas, com as fotografias da casa e o desconto à vista.",
      tipo: "captura",
      imagem: { src: "/projetos/damira/loja-catalogo-20261203.webp", width: 1400, height: 875 },
    },
    {
      titulo: "O bolo à medida",
      texto: "Massa, cobertura, recheio e decoração: cada escolha só mostra o que combina com a anterior.",
      tipo: "captura",
      imagem: { src: "/projetos/damira/loja-bolo-20261203.webp", width: 1400, height: 1062 },
    },
    {
      titulo: "O cesto",
      texto: "O desconto aplica-se sozinho, e o que é sob orçamento ou ao quilo vem dito.",
      tipo: "captura",
      imagem: { src: "/projetos/damira/loja-cesto-20261203.webp", width: 880, height: 1153 },
    },
    {
      titulo: "Levantar na loja",
      texto: "Dia e hora marcados no calendário da cozinha, e o pagamento feito no balcão.",
      tipo: "captura",
      imagem: { src: "/projetos/damira/loja-levantar-20261203.webp", width: 1400, height: 1050 },
    },
    {
      titulo: "Receber em casa",
      texto: "Dentro da zona de entrega, com orçamento por email e pagamento por transferência.",
      tipo: "captura",
      imagem: { src: "/projetos/damira/loja-entrega-20261203.webp", width: 1400, height: 1039 },
    },
  ],
};

export type Captura = { src: string; width: number; height: number };

/**
 * Capturas de página inteira dos sites publicados, em computador (1440px) e
 * telemóvel (390px), servidas de `public/casos/`. **Não são sites vivos**: no
 * caso de estudo percorrem-se por scroll dentro de uma moldura, e um clique
 * abre o `url` original. Só existem para projetos com `url`: não se inventa
 * captura de um site que não está no ar.
 * As capturas são verificadas até ao rodapé; páginas com animações usam
 * a apresentação estática original quando disponível. Ver docs/06.
 */
export const capturas: Record<string, { desktop: Captura; mobile: Captura }> = {
  "damira": {
    desktop: { src: "/casos/damira-desktop-20261203.webp", width: 1440, height: 6245 },
    mobile: { src: "/casos/damira-mobile-20261203.webp", width: 390, height: 5765 },
  },
  "cafe-preguica": {
    desktop: { src: "/casos/cafe-preguica-desktop-20261019.webp", width: 1440, height: 8367 },
    mobile: { src: "/casos/cafe-preguica-mobile-20261019.webp", width: 390, height: 9547 },
  },
  "cafe-avenida": {
    desktop: { src: "/casos/cafe-avenida-desktop-20261019.webp", width: 1440, height: 5226 },
    mobile: { src: "/casos/cafe-avenida-mobile-20261019.webp", width: 390, height: 5469 },
  },
  "taskuinha-do-pirata": {
    desktop: { src: "/casos/taskuinha-do-pirata-desktop-20261019.webp", width: 1440, height: 7263 },
    mobile: { src: "/casos/taskuinha-do-pirata-mobile-20261019.webp", width: 390, height: 8452 },
  },
  "imperio-auto-concept": {
    desktop: { src: "/casos/imperio-auto-concept-desktop-20261019.webp", width: 1440, height: 4331 },
    mobile: { src: "/casos/imperio-auto-concept-mobile-20261019.webp", width: 390, height: 5718 },
  },
  "jsk": {
    desktop: { src: "/casos/jsk-desktop-20261019.webp", width: 1440, height: 4381 },
    mobile: { src: "/casos/jsk-mobile-20261019.webp", width: 390, height: 7145 },
  },
  "antonio-home-repair": {
    desktop: { src: "/casos/antonio-home-repair-desktop-20261019.webp", width: 1440, height: 3534 },
    mobile: { src: "/casos/antonio-home-repair-mobile-20261019.webp", width: 390, height: 3739 },
  },
};

/** O que o site mostra: o catálogo sem os projetos ocultos. */
export const projects: Project[] = catalogo.filter((p) => !p.oculto);
/** Os slugs ocultos: `next.config.ts` redireciona-os, temporariamente, para `/portfolio`. */
export const slugsOcultos: string[] = catalogo.filter((p) => p.oculto).map((p) => p.slug);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** Seleção editorial da home, independente da ordem do catálogo completo. */
export const HOME_PROJECT_SLUGS = [
  "cafe-preguica",
  "cafe-avenida",
  "jsk",
  "antonio-home-repair",
  "imperio-auto-concept",
  "taskuinha-do-pirata",
  "damira",
] as const;
export const homeProjects: Project[] = HOME_PROJECT_SLUGS.flatMap((slug) => {
  const project = catalogo.find((p) => p.slug === slug);
  if (!project) throw new Error(`Projeto da home inexistente: ${slug}`);
  return project.oculto ? [] : [project];
});
