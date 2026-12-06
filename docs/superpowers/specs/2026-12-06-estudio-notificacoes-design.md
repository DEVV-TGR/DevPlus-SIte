# Notificações de pagamentos no Estúdio — desenho

Pedido do Tomás a 2026-12-06. Aprovado antes de se escrever código; o que
ficar valendo passa para `docs/07-estudio.md` no mesmo PR.

## Porquê

O Tomás quer o Estúdio no telemóvel, como uma app, e que ele avise sozinho
quando há um pagamento para tratar — sem ter de abrir o resumo para descobrir.
Para já, **só pagamentos, dos dois lados**: o que os clientes nos devem
(alojamentos e domínios) e o que nós temos de pagar (as despesas que se
repetem). Projetos e tarefas atrasados vêm depois, pelo mesmo caminho.

## Objetivos

- O Estúdio instala-se no ecrã principal e abre como app (ícone, ecrã inteiro).
- Uma notificação por manhã, só nos dias em que há alguma coisa, com o que vence
  hoje e o que já venceu e ninguém marcou.
- Tocar na notificação abre o resumo, onde já estão os botões "Recebido" e
  "Pago".
- Cada pessoa ativa (e desativa) no seu telemóvel.

## Não-objetivos

- Projetos e tarefas atrasados (fica para a seguir, sobre esta base).
- Funcionar sem rede, guardar páginas em cache, app nas lojas.
- Escolher a hora ou o tipo de aviso por pessoa.

## Anti-objetivos — falha mesmo que funcione

- **Duas notificações no mesmo dia.** A Vercel pode chamar a tarefa duas vezes;
  a segunda não pode voltar a enviar.
- **Uma notificação a dizer "nada para hoje".** Sem nada, não se envia nada.
- **A notificação a dizer uma coisa e o resumo outra.** A lista sai da mesma
  função que desenha o "ainda este mês".
- **O site público passar a oferecer-se para instalar como "Estúdio".** O
  manifesto só existe nas páginas do Estúdio.
- **Abrir a CSP** ou deixar a tarefa diária ser chamada por qualquer pessoa.

## Restrições

- **iPhone:** iOS 16.4 ou mais, e só depois de "Adicionar ao ecrã principal"
  no Safari. Android e computador funcionam no browser.
- **A app do ecrã principal não partilha cookies com o Safari.** Cada pessoa
  entra uma vez com o GitHub dentro da app (e no GitHub também, se lá não
  estiver). O manifesto leva `scope: "/"` para o regresso do OAuth
  (`/api/estudio/auth/callback`) ficar dentro da app; isto verifica-se num
  iPhone a sério antes de dar por feito.
- **Tarefa agendada da Vercel:** uma vez por dia chega para qualquer plano. A
  hora é aproximada (dentro da hora marcada) e em UTC: `0 8 * * *` dá 8h–9h em
  Lisboa no inverno e 9h–10h no verão.
- **Não há framework de testes**, e não se inventa um: lint, tipos, build e o
  teste de fumo do CI.
- **Dependência nova: `web-push`** (cifra e assinatura VAPID). O `npm audit`
  do CI tem de continuar a zero.
- **O `.env.local` aponta para a base de produção.** A migração e qualquer teste
  que grave uma subscrição escrevem em dados reais — só com o OK do Tomás.

## Abordagens consideradas

1. **Notificações do próprio telemóvel (web push) — escolhida.** É a única que
   dá a app e os avisos, e é a base para os atrasos depois. Custo: peças novas
   (manifesto, service worker, chaves, tabela, tarefa) e o passo do ecrã
   principal no iPhone.
2. **Um email por manhã pelo Resend**, que o site já usa. Mais rápido de fazer,
   mas não é uma notificação de telemóvel e não avança a app.
3. **Um bot de Telegram.** Entrega bem, mas vive fora do Estúdio, obriga todos a
   ter Telegram e não avança a app.

## O desenho

### 1. A app instalável

- **Manifesto só no Estúdio:** `metadata.manifest` no `app/estudio/layout.tsx`,
  a apontar para um manifesto servido pelo Estúdio (não o `app/manifest.ts`,
  que entrava em todas as páginas do site). `name: "Estúdio DevPlus"`,
  `short_name: "Estúdio"`, `start_url: "/estudio"`, `scope: "/"`,
  `display: "standalone"`.
- **Cores do manifesto:** são hex, porque um manifesto não lê CSS — a mesma
  situação do `opengraph-image.tsx`. Usam os valores dos tokens de
  `app/globals.css` e a exceção escreve-se em `docs/02`.
- **Ícones:** 192, 512 e o `apple-touch-icon` de 180, gerados a partir de
  `images/Dev+-icone-2000.png` (o mark de `docs/03`), declarados só no layout do
  Estúdio.

### 2. O service worker

`public/estudio-sw.js`, registado com `scope: "/estudio"`. Faz duas coisas e
nada mais: mostra a notificação quando chega um push, e ao tocar abre (ou foca)
`/estudio`. Sem cache, sem offline. Servido com `Cache-Control: no-cache` para
uma versão nova chegar logo. A CSP atual (`script-src 'self'`) já o cobre.

### 3. Ativar no telemóvel

Um cartão **"Notificações neste aparelho"** no topo de `/estudio/sessoes` — é a
página dos aparelhos. Quatro estados, cada um a dizer o passo seguinte:

- **Não dá neste browser** (iPhone fora do ecrã principal): explica
  "Partilhar › Adicionar ao ecrã principal".
- **Desligadas:** botão "Ativar" (o pedido de permissão tem de vir de um toque).
- **Ligadas:** "Enviar uma de teste" e "Desativar".
- **Bloqueadas nas definições:** diz onde se desbloqueia.

Na mesma página, os aparelhos com notificações ligadas, cada um com o dono.

### 4. Os dados

Duas tabelas novas em `lib/estudio/schema.sql`:

- **`notificacoes_aparelhos`** — `utilizador_id` (cascade), `endpoint` único,
  as duas chaves da subscrição (`p256dh`, `auth`), o aparelho em duas palavras
  (`lib/estudio/aparelho.ts`), `criada_em`. Sair do Estúdio não a apaga: o
  aviso é do telemóvel. Terminar a sessão de um aparelho perdido, sim — e o
  cascade de apagar o utilizador também.
- **`notificacoes_envios`** — `dia date primary key`, `enviado_em`, quantas.
  É o que impede o segundo envio: a tarefa faz `insert … on conflict do
  nothing` e só envia se a linha entrou.

Escritas em Server Actions em `lib/estudio/acoes.ts`, todas com
`requerSessao()`: ativar (grava ou atualiza pelo `endpoint`), desativar,
enviar uma de teste (só aos aparelhos de quem carregou).

### 5. A lista — uma fonte só

O cálculo do "ainda este mês" que hoje vive em `app/estudio/(dentro)/page.tsx`
sai para uma função pura em `lib/estudio/tipos.ts` (`aindaEsteMes(repetem,
cobrancas, hoje)`), que o resumo e a notificação usam. A notificação leva as
linhas com `quando <= hoje`: o que vence hoje e o que está em atraso, dos dois
lados.

### 6. A tarefa diária

- `vercel.json` ganha `crons: [{ path: "/api/estudio/notificacoes/diaria",
  schedule: "0 8 * * *" }]`.
- A rota só aceita `Authorization: Bearer ${CRON_SECRET}`, comparado em tempo
  constante (`iguaisEmTempoConstante` de `sessao.ts`). Sem segredo
  configurado, recusa sempre — como o `ESTUDIO_LOGINS` vazio.
- Lista vazia → não envia nem marca o dia. Com lista → marca o dia, envia a
  todos os aparelhos. Resposta 404/410 do serviço de push → apaga esse aparelho
  (deixou de existir). Outros erros → ficam no registo da Vercel, e o resto
  continua.

### 7. O texto

Título com o número ("3 pagamentos para tratar"), corpo com uma linha por
pagamento, os de hoje primeiro e depois os em atraso, no máximo quatro linhas e
"e mais N". Cada linha diz o lado ("Receber"/"Pagar"), o quê, de quem e o
valor, em euros formatados por `formatarEuros`. `tag` fixa, para a de amanhã
substituir a de hoje em vez de se acumularem.

### 8. Variáveis de ambiente

`NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `CRON_SECRET`. O contacto
VAPID é `mailto:` + `site.email`, de `lib/site.ts`. As chaves geram-se uma vez;
o Tomás põe-nas na Vercel.

### 9. Docs que mudam no mesmo PR

- `docs/07-estudio.md` — secção "As notificações"; `public/estudio-sw.js` no
  `controla:`.
- `docs/02` — a exceção das cores do manifesto.
- `docs/03` — os ícones novos da app.
- `app/privacidade/page.tsx#registo-interno` — o que se guarda de cada aparelho.

## Verificação

- Lint, tipos, build (o CI).
- A rota diária: 401 sem o segredo, e com ele a resposta certa para um dia com
  e sem pagamentos.
- Uma notificação de teste a chegar num browser de computador, em
  `next dev --experimental-https` — **grava um aparelho na base de produção**,
  por isso só com o OK do Tomás.
- O teste que conta é no iPhone, depois do deploy: instalar, entrar, ativar,
  receber a de teste. Esse é do Tomás.

## Deixado a quem constrói

O texto exato do cartão e dos estados, o desenho do cartão (sobre o `Bloco` e
o `Vazio`), o ícone, e a forma do manifesto servido (rota ou ficheiro estático),
desde que fique só no Estúdio.
