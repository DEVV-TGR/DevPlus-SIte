# Notificações de pagamentos no Estúdio — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** o Estúdio instala-se no telemóvel e manda, uma vez por manhã, uma notificação com os pagamentos que vencem hoje ou estão em atraso, dos dois lados.

**Architecture:** um manifesto e um service worker só do Estúdio fazem dele uma app instalável; cada aparelho que ativa guarda a subscrição de push na base; uma tarefa agendada da Vercel calcula a lista com a mesma função do "ainda este mês" do resumo e envia com `web-push`.

**Tech Stack:** Next.js 16.4 (App Router, Server Actions, Route Handlers), Postgres via `pg` (`lib/estudio/db.ts`), `web-push`, Vercel Cron.

**Spec:** `docs/superpowers/specs/2026-12-06-estudio-notificacoes-design.md`

## Global Constraints

- Branch `feat/estudio-notificacoes`; nada de worktrees; PR contra `DEVV-TGR/DevPlus-SIte`, base `master`; o merge não é nosso.
- Lê `docs/07-estudio.md` antes de mexer em qualquer ficheiro com `docs:` no topo; cada ficheiro novo leva `/** docs: docs/07-estudio.md */` na primeira linha (no `.js` do service worker, `// docs: docs/07-estudio.md`).
- Português de Portugal, "tu", acentos certos, em código, comentários e ecrã. A marca é `DevPlus`.
- Nenhuma cor à mão: o manifesto usa `BRAND_HEX` de `lib/brand.ts`; os componentes usam os tokens.
- O email vem de `site.email` (`lib/site.ts`); nunca escrito à mão.
- `hoje` é sempre `hojeEmLisboa()` de `lib/estudio/tipos.ts`.
- Não há framework de testes e não se acrescenta um (ver `.github/workflows/ci.yml`). As verificações são: `npm run lint`, `npx tsc --noEmit`, `npm run build`, scripts de verificação **fora do repositório** (na scratchpad) corridos com `node --experimental-strip-types` contra `lib/estudio/tipos.ts` (que não importa nada), e `curl` contra o servidor local.
- **O `.env.local` aponta para a base de produção.** Ler à vontade; qualquer escrita (migração, gravar um aparelho, marcar um envio) só depois de o Tomás dizer que sim nessa conversa.
- Valores do desenho: cron `0 8 * * *`; rota `/api/estudio/notificacoes/diaria`; `Authorization: Bearer ${CRON_SECRET}`; manifesto `name: "Estúdio DevPlus"`, `short_name: "Estúdio"`, `start_url: "/estudio"`, `scope: "/"`, `display: "standalone"`; service worker em `/estudio-sw.js` com `scope: "/estudio"`; no máximo quatro linhas no corpo e depois "e mais N"; `tag` fixa `estudio-pagamentos`.
- Variáveis: `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `CRON_SECRET`. A chave privada e o segredo nunca aparecem no chat nem num commit.

## Review Focus

1. **A Vercel chama a tarefa duas vezes no mesmo dia** → só a primeira envia (Task 4, verificação da rota com dois pedidos seguidos).
2. **Um aparelho deixou de existir (desinstalou a app, 404/410)** → é apagado e os outros recebem na mesma (Task 4, `enviarAviso` devolve os endpoints mortos e a rota apaga-os).
3. **O mesmo telemóvel carrega em "Ativar" duas vezes, ou volta a ativar depois de desativar** → uma linha só, por `endpoint` (Task 2, `on conflict (endpoint) do update`).
4. **iPhone no Safari, sem a app instalada, ou permissão recusada** → o cartão explica o passo seguinte e não mostra um botão que não faz nada (Task 5, os quatro estados).
5. **Faltam as chaves VAPID ou o `CRON_SECRET` na Vercel** → a rota recusa (401 sem segredo, 503 sem chaves) **sem marcar o dia**, e o cartão diz que as notificações ainda não estão configuradas (Tasks 4 e 5).

---

### Task 1: A lista do "ainda este mês" numa função só

**Files:**
- Modify: `lib/estudio/tipos.ts` (acrescentar o tipo `Recorrente`, `LinhaDoMes`, `aindaEsteMes`, `textoDoAviso`)
- Modify: `lib/estudio/dados.ts:976-990` (o tipo `Recorrente` passa a vir de `tipos.ts`; `dados.ts` reexporta-o para não partir quem o importa de lá)
- Modify: `app/estudio/(dentro)/page.tsx:141-205` (o bloco que monta `aindaEsteMes` passa a chamar a função)

**Interfaces:**
- Produces:
  - `export type Recorrente` — o mesmo tipo que hoje está em `dados.ts`, movido sem mudanças.
  - `export type LinhaDoMes = { chave: string; quando: string; lado: "entra" | "sai"; id: number; descricao: string; contexto: string | null; valor: number }`
  - `export function aindaEsteMes(repetem: Recorrente[], cobrancas: Cobranca[], hoje: string): LinhaDoMes[]` — exatamente a lógica que hoje está em `page.tsx` (comentário incluído), com `ROTULO_RECEITA[c.tipo]` na descrição das cobranças; ordenada por `quando`.
  - `export type Aviso = { titulo: string; corpo: string }`
  - `export function textoDoAviso(linhas: LinhaDoMes[], hoje: string): Aviso | null`

- [ ] **Step 1: Mover o tipo `Recorrente` e extrair `aindaEsteMes`**

Mover o tipo; em `dados.ts` ficar `export type { Recorrente } from "@/lib/estudio/tipos";`. Em `page.tsx` substituir o bloco por `const linhasDoMes = aindaEsteMes(repetem, cobrancas, hoje);` e manter o resto da página igual (o nome da variável que a página usa a seguir não muda de significado). Retirar de `page.tsx` os imports que deixarem de ser usados.

- [ ] **Step 2: Implementar `textoDoAviso`**

Regras, todas fixadas pelo desenho:
- Entram as linhas com `quando <= hoje`. Nenhuma → `null`.
- Ordem: primeiro as de `quando === hoje`, depois as em atraso, da mais antiga para a mais recente.
- `titulo`: `"1 pagamento para tratar"` / `` `${n} pagamentos para tratar` ``.
- Cada linha do `corpo`: `` `${lado === "entra" ? "Receber" : "Pagar"} · ${descricao}${contexto ? ` · ${contexto}` : ""} — ${formatarEuros(valor)}` ``, e às em atraso acrescenta-se `` ` (desde ${formatarData(quando)})` ``.
- No máximo quatro linhas; havendo mais, uma quinta `` `e mais ${resto}` ``. Linhas separadas por `\n`.

- [ ] **Step 3: Verificar com um script na scratchpad**

Criar `<scratchpad>/verificar-aviso.ts` que importa `aindaEsteMes` e `textoDoAviso` de `lib/estudio/tipos.ts` (caminho absoluto) e confirma com `node:assert`:
- uma receita mensal com `desde: "2026-11-06"` sem pagos e `hoje = "2026-12-06"` → uma linha "Receber" com `quando: "2026-12-06"` (a cobrança do próprio dia não aparece a dobrar);
- uma despesa mensal com `base: "2026-11-03"` sem pagos → linha "Pagar" com `quando: "2026-12-03"` e texto com `(desde ` ;
- a mesma despesa com `pagos: ["2026-12-03"]` → sai;
- seis linhas vencidas → corpo com quatro linhas e `e mais 2`;
- só linhas com `quando > hoje` → `textoDoAviso` dá `null`.

Run: `node --experimental-strip-types <scratchpad>/verificar-aviso.ts`
Expected: termina sem erros (código 0).

- [ ] **Step 4: Tipos, lint e build**

Run: `npx tsc --noEmit && npm run lint`
Expected: sem erros.

- [ ] **Step 5: Commit**

```bash
git add lib/estudio/tipos.ts lib/estudio/dados.ts "app/estudio/(dentro)/page.tsx"
git commit -m "refactor(estudio): o ainda este mês numa função só, para a notificação a usar"
```

---

### Task 2: As tabelas e as escritas dos aparelhos

**Files:**
- Modify: `lib/estudio/schema.sql` (duas tabelas novas, com o porquê em comentário, no estilo do ficheiro)
- Modify: `lib/estudio/tipos.ts` (tipo `AparelhoComAvisos`)
- Modify: `lib/estudio/dados.ts` (leituras)
- Modify: `lib/estudio/validacao.ts` (validar a subscrição que chega do browser)
- Modify: `lib/estudio/acoes.ts` (ativar, desativar; `terminarSessao` apaga os avisos da sessão)

**Interfaces:**
- Produces:
  - Tabela `notificacoes_aparelhos (id bigint identity pk, utilizador_id bigint not null references utilizadores(id) on delete cascade, sessao_id bigint references sessoes(id) on delete set null, endpoint text not null unique, p256dh text not null, auth text not null, aparelho text, criada_em timestamptz not null default now())`.
  - Tabela `notificacoes_envios (dia date primary key, enviado_em timestamptz not null default now(), quantas integer not null)`.
  - `export type AparelhoComAvisos = { id: number; endpoint: string; p256dh: string; auth: string; aparelho: string | null; utilizadorId: number; nome: string; criadaEm: string }`
  - `export async function listarAparelhosComAvisos(): Promise<AparelhoComAvisos[]>` (todos, para a rota e para a lista do cartão)
  - `export type SubscricaoValida = { endpoint: string; p256dh: string; auth: string }`
  - `export function validarSubscricao(valor: unknown): SubscricaoValida | null` — `endpoint` tem de ser `https://`, até 1000 caracteres; `p256dh` e `auth` só base64url, até 200 caracteres.
  - `export async function ativarNotificacoes(subscricao: unknown): Promise<{ ok: boolean; erro?: string }>`
  - `export async function desativarNotificacoes(endpoint: string): Promise<void>`

- [ ] **Step 1: As tabelas em `schema.sql`**

Acrescentar as duas tabelas como `create table if not exists`, depois da `saldos_do_banco`. Comentários a dizer: o aviso é do aparelho e não da sessão (sair não o apaga — por isso `set null`); terminar a sessão de um aparelho perdido apaga-o, e é a ação que o faz; `notificacoes_envios` existe para a Vercel poder chamar a tarefa duas vezes sem mandar duas notificações.

- [ ] **Step 2: Leitura, validação e ações**

- `ativarNotificacoes`: `requerSessao()`, `validarSubscricao`, `idDaSessaoAtual()`, `aparelhoDe((await headers()).get("user-agent"))`; `insert … on conflict (endpoint) do update set utilizador_id, sessao_id, p256dh, auth, aparelho`; `revalidatePath("/estudio/sessoes")`. Inválida → `{ ok: false, erro: "Este aparelho mandou uma subscrição que não se percebe." }`.
- `desativarNotificacoes`: `requerSessao()`; apaga pelo `endpoint`; revalida.
- `terminarSessao`: antes do `delete from sessoes`, `delete from notificacoes_aparelhos where sessao_id = $1`.

- [ ] **Step 3: Tipos e lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: sem erros.

- [ ] **Step 4: Correr a migração — PARAR e pedir o OK do Tomás**

A base é a de produção. Depois do sim:

Run: `node --env-file=.env.local scripts/estudio-migrar.mjs`
Expected: termina sem erro; `psql`/consulta de verificação mostra as duas tabelas vazias.

- [ ] **Step 5: Commit**

```bash
git add lib/estudio/schema.sql lib/estudio/tipos.ts lib/estudio/dados.ts lib/estudio/validacao.ts lib/estudio/acoes.ts
git commit -m "feat(estudio): os aparelhos com notificações, e o registo dos envios"
```

---

### Task 3: A app instalável e o service worker

**Files:**
- Create: `app/estudio/manifest.webmanifest/route.ts`
- Create: `public/estudio/icone-192.png`, `public/estudio/icone-512.png`, `public/estudio/icone-180.png`
- Create: `public/estudio-sw.js`
- Modify: `app/estudio/layout.tsx` (metadata e viewport)
- Modify: `next.config.ts` (cabeçalhos do `/estudio-sw.js`)

**Interfaces:**
- Produces: `/estudio/manifest.webmanifest` (público, `Content-Type: application/manifest+json`); `/estudio-sw.js`, que espera um push com JSON `{ titulo: string; corpo: string; url: string; tag: string }`.

- [ ] **Step 1: Ícones**

A partir de `images/Dev+-icone-2000.png`, como em `docs/03`:

```bash
mkdir -p public/estudio
for s in 512 192 180; do sips -z $s $s "images/Dev+-icone-2000.png" --out public/estudio/icone-$s.png; done
```

Expected: `sips -g pixelWidth public/estudio/icone-*.png` dá 180, 192 e 512.

- [ ] **Step 2: O manifesto**

`GET` que devolve `Response.json(...)` com o `Content-Type` acima e os valores das Global Constraints, mais `background_color` e `theme_color: BRAND_HEX.bg`, `description` curta ("A casa onde a DevPlus se organiza."), `lang: site.lang`, e os ícones 192 e 512 (`purpose: "any"`). Público de propósito: o browser pede o manifesto sem cookies.

- [ ] **Step 3: O layout do Estúdio**

Em `app/estudio/layout.tsx`: `metadata.manifest = "/estudio/manifest.webmanifest"`, `metadata.icons = { apple: "/estudio/icone-180.png" }`, `metadata.appleWebApp = { capable: true, title: "Estúdio", statusBarStyle: "black-translucent" }`, e `export const viewport: Viewport = { themeColor: BRAND_HEX.bg }`. Nada disto vai para o `app/layout.tsx`.

- [ ] **Step 4: O service worker**

`public/estudio-sw.js`, só dois ouvintes:
- `push`: lê o JSON, `self.registration.showNotification(titulo, { body: corpo, icon: "/estudio/icone-192.png", badge: "/estudio/icone-192.png", tag, renotify: true, data: { url } })` dentro de `event.waitUntil`. Sem dados → não mostra nada.
- `notificationclick`: fecha; procura em `clients.matchAll({ type: "window", includeUncontrolled: true })` uma janela cujo `url` contenha `/estudio` e faz `focus()` + `navigate(url)`; não havendo, `clients.openWindow(url)`.

Sem `fetch`, sem cache.

- [ ] **Step 5: Cabeçalhos**

Em `next.config.ts`, uma entrada para `source: "/estudio-sw.js"` com `Cache-Control: no-cache, no-store, must-revalidate` e `Content-Type: application/javascript; charset=utf-8`, ao lado dos cabeçalhos de segurança que já lá estão (que continuam a aplicar-se). A CSP não muda.

- [ ] **Step 6: Verificar**

Run: `npm run build && (npm start &) && sleep 5 && curl -sI localhost:3000/estudio/manifest.webmanifest && curl -s localhost:3000/estudio/manifest.webmanifest && curl -sI localhost:3000/estudio-sw.js && curl -s localhost:3000/ | grep -c manifest; curl -s localhost:3000/estudio/entrar | grep -c manifest`
Expected: o manifesto responde 200 com `application/manifest+json` e os valores certos; o service worker 200 com `no-cache`; a home dá `0` (o site público não tem manifesto) e a entrada do Estúdio dá `1` ou mais. Parar o servidor.

- [ ] **Step 7: Commit**

```bash
git add app/estudio public/estudio public/estudio-sw.js next.config.ts
git commit -m "feat(estudio): o Estúdio instala-se no ecrã principal"
```

---

### Task 4: O envio e a tarefa diária

**Files:**
- Modify: `package.json`, `package-lock.json` (`web-push`, `@types/web-push` em dev)
- Create: `lib/estudio/notificacoes.ts` (só servidor)
- Create: `app/api/estudio/notificacoes/diaria/route.ts`
- Modify: `lib/estudio/acoes.ts` (`enviarNotificacaoDeTeste`)
- Modify: `vercel.json` (`crons`)
- Modify: `.env.local` (só localmente; nunca em commit)

**Interfaces:**
- Consumes: `aindaEsteMes`, `textoDoAviso`, `Aviso`, `hojeEmLisboa` (Task 1); `listarAparelhosComAvisos`, `AparelhoComAvisos`, tabelas (Task 2); o formato do push do service worker (Task 3); `cobrancasPorReceber`, `recorrentes` de `dados.ts`; `iguaisEmTempoConstante` de `sessao.ts`.
- Produces:
  - `export function notificacoesConfiguradas(): boolean` — `true` só com as duas chaves VAPID.
  - `export async function enviarAviso(aparelhos: AparelhoComAvisos[], aviso: Aviso): Promise<{ enviadas: number; mortos: string[] }>` — `mortos` são os `endpoint` que responderam 404 ou 410; outros erros vão para `console.error("[estudio] …")` e o resto continua. Payload `JSON.stringify({ titulo, corpo, url: "/estudio", tag: "estudio-pagamentos" })`. VAPID com `` `mailto:${site.email}` ``.
  - `export async function avisoDeHoje(hoje: string): Promise<Aviso | null>` — `textoDoAviso(aindaEsteMes(await recorrentes(), await cobrancasPorReceber(hoje), hoje), hoje)` (as duas leituras em paralelo).
  - `export async function enviarNotificacaoDeTeste(): Promise<{ ok: boolean; erro?: string }>` — só aos aparelhos de quem carregou; título "Notificações ligadas", corpo "É assim que o Estúdio te avisa dos pagamentos, todas as manhãs."

- [ ] **Step 1: Dependência e chaves**

```bash
npm install web-push && npm install -D @types/web-push && npm audit --audit-level=high
```

Expected: auditoria sem vulnerabilidades altas. Depois gerar as chaves com `npx web-push generate-vapid-keys --json` e o segredo com `openssl rand -base64 32`, e acrescentá-los ao `.env.local` **por script**, sem os imprimir. Confirmar com `grep -c "VAPID\|CRON_SECRET" .env.local` → `3`.

- [ ] **Step 2: `lib/estudio/notificacoes.ts`**

Sem `import "server-only"`: nenhum ficheiro de `lib/estudio/` o usa, e este segue o mesmo arranjo do `dados.ts` (só é importado por código de servidor). Configurar o VAPID dentro de `enviarAviso`, não no topo do módulo, para o build não falhar sem chaves.

- [ ] **Step 3: A rota**

`GET`:
1. Sem `CRON_SECRET`, ou cabeçalho diferente (comparado com `iguaisEmTempoConstante`) → `401`.
2. `!notificacoesConfiguradas()` → `503` e `console.error`; não marca o dia.
3. `hoje = hojeEmLisboa()`; `aviso = await avisoDeHoje(hoje)`; `null` → `200 { enviado: false, motivo: "nada para hoje" }`, sem marcar.
4. `insert into notificacoes_envios (dia, quantas) values ($1, 0) on conflict do nothing returning dia`; sem linha → `200 { enviado: false, motivo: "já enviado hoje" }`.
5. `enviarAviso`; apagar os `mortos`; `update notificacoes_envios set quantas = $2 where dia = $1`; `200 { enviado: true, enviadas }`.

- [ ] **Step 4: A tarefa agendada**

`vercel.json` ganha `"crons": [{ "path": "/api/estudio/notificacoes/diaria", "schedule": "0 8 * * *" }]`, mantendo o `regions`.

- [ ] **Step 5: Verificar a recusa (sem escrever na base)**

Run: `npm run build && (npm start &) && sleep 5 && curl -s -o /dev/null -w "%{http_code}\n" localhost:3000/api/estudio/notificacoes/diaria && curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer errado" localhost:3000/api/estudio/notificacoes/diaria`
Expected: `401` e `401`.

- [ ] **Step 6: Verificar o envio — PARAR e pedir o OK do Tomás**

Com o segredo certo, a rota lê a produção e **marca o dia na base de produção**. Depois do sim: dois pedidos seguidos com o segredo do `.env.local`. Expected: o primeiro `enviado: true` (ou `nada para hoje`, se for o caso — e então nada foi escrito); o segundo `já enviado hoje`. Se escreveu, apagar a linha de teste de `notificacoes_envios` para a tarefa a sério correr amanhã de manhã — também com o OK dele.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json lib/estudio/notificacoes.ts app/api/estudio/notificacoes lib/estudio/acoes.ts vercel.json
git commit -m "feat(estudio): a notificação dos pagamentos, todas as manhãs"
```

---

### Task 5: O cartão "Notificações neste aparelho"

**Files:**
- Create: `components/estudio/NotificacoesNesteAparelho.tsx` (`"use client"`)
- Modify: `app/estudio/(dentro)/sessoes/page.tsx` (o cartão no topo, e a lista de aparelhos com notificações)

**Interfaces:**
- Consumes: `ativarNotificacoes`, `desativarNotificacoes` (Task 2); `enviarNotificacaoDeTeste`, `notificacoesConfiguradas` (Task 4); `listarAparelhosComAvisos` (Task 2); `Bloco`, `TopoDoBloco`, `Vazio` de `components/estudio/Bloco`; `Button` de `components/ui/Button`.
- Produces: `export function NotificacoesNesteAparelho(props: { chavePublica: string | null }): JSX.Element` — `chavePublica` a `null` quando `notificacoesConfiguradas()` é `false`.

- [ ] **Step 1: O componente**

Estados, decididos no `useEffect` (nunca durante o render do servidor):
- `chavePublica === null` → "As notificações ainda não estão configuradas." (sem botão)
- sem `serviceWorker`/`PushManager` → num iPhone (UA com `iPhone|iPad`) e fora de `display-mode: standalone`: "No iPhone, as notificações só funcionam com o Estúdio no ecrã principal: no Safari, Partilhar › Adicionar ao ecrã principal, e abre-o a partir daí."; noutros: "Este browser não deixa receber notificações."
- `Notification.permission === "denied"` → "Bloqueaste as notificações neste aparelho. Volta a ligá-las nas definições do telemóvel (no iPhone: Definições › Notificações › Estúdio)."
- sem subscrição → botão "Ativar": `navigator.serviceWorker.register("/estudio-sw.js", { scope: "/estudio", updateViaCache: "none" })`, `pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })`, `ativarNotificacoes(sub.toJSON())`. A permissão pede-se dentro do clique.
- com subscrição → "Ligadas neste aparelho." com "Enviar uma de teste" e "Desativar" (`sub.unsubscribe()` e `desativarNotificacoes(sub.endpoint)`).

Erros das ações aparecem por baixo, numa frase. O texto de cada estado diz o passo seguinte (regra 2 de docs/07).

- [ ] **Step 2: A página Sessões**

O cartão vai antes do bloco "aparelhos", e passa `chavePublica = notificacoesConfiguradas() ? process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY! : null`. Por baixo do cartão, ou dentro dele, a lista de `listarAparelhosComAvisos()` — nome da pessoa e aparelho —, com `Vazio` quando não há nenhum ("Ninguém ligou ainda as notificações. Abre o Estúdio no telemóvel e carrega em Ativar."). A leitura falha sozinha (`.catch` → `null`), como o histórico da porta no resumo, para uma base sem a migração não deitar a página abaixo.

- [ ] **Step 3: Tipos, lint, build**

Run: `npx tsc --noEmit && npm run lint && npm run build`
Expected: sem erros.

- [ ] **Step 4: Ver no browser**

Abrir `/estudio/sessoes` no browser do app com `next dev` (a sessão é a do Tomás; só ler). Confirmar o cartão no estado certo para o browser e que o resto da página está igual. Carregar em "Ativar" grava um aparelho em produção — só com o OK do Tomás.

- [ ] **Step 5: Commit**

```bash
git add components/estudio/NotificacoesNesteAparelho.tsx "app/estudio/(dentro)/sessoes/page.tsx"
git commit -m "feat(estudio): ativar as notificações a partir das Sessões"
```

---

### Task 6: Docs e entrega

**Files:**
- Modify: `docs/07-estudio.md` (secção "As notificações"; `controla:` com `public/estudio-sw.js` e `public/estudio/`; a tabela "O que lá está" com `lib/estudio/notificacoes.ts` e o componente; a tabela "Ao alterar este documento" com o texto do aviso e o cron)
- Modify: `docs/README.md` (mapa inverso: `public/estudio-sw.js`, `public/estudio/` → 07)
- Modify: `docs/02-cores-e-tipografia.md` ("Os hex duplicados": o manifesto do Estúdio usa `BRAND_HEX.bg`)
- Modify: `docs/03-simbolo-e-logotipo.md` (os três ícones da app e o comando `sips` que os gera)
- Modify: `app/privacidade/page.tsx` (no parágrafo da ferramenta interna: quem liga as notificações guarda o endereço de entrega do browser e o tipo de aparelho, e desligar apaga-os)

- [ ] **Step 1: Escrever os docs**

A secção do 07 diz o que o código não diz: porquê web push e não email; porque o manifesto só existe no Estúdio; porque `scope: "/"`; a regra "sair não desliga, terminar a sessão desliga"; o `notificacoes_envios`; a hora aproximada em UTC; e que a lista é a mesma do "ainda este mês". Sem copiar o esquema.

- [ ] **Step 2: Verificação completa**

Run: `npm run lint && npx tsc --noEmit && npm audit --audit-level=high && npm run build`
Expected: tudo verde.

- [ ] **Step 3: Commit, push e PR**

```bash
git add docs app/privacidade/page.tsx
git commit -m "docs: as notificações do Estúdio"
git push -u origin feat/estudio-notificacoes
gh pr create --repo DEVV-TGR/DevPlus-SIte --base master
```

O corpo do PR lista o que fica para o Tomás: as três variáveis na Vercel (com os valores do `.env.local`), a migração se ainda não correu, e o teste no iPhone (instalar, entrar com o GitHub dentro da app, ativar, receber a de teste).
