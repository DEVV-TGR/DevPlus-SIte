/** docs: docs/07-estudio.md */
"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { consulta, consultaUma } from "@/lib/estudio/db";
import { listarRepos } from "@/lib/estudio/repos";
import { aparelhoDe } from "@/lib/estudio/aparelho";
import { anotar } from "@/lib/estudio/entradas";
import { listarAparelhosComAvisos } from "@/lib/estudio/dados";
import { enviarAviso, notificacoesConfiguradas } from "@/lib/estudio/notificacoes";
import { COOKIE, idDaSessaoAtual, requerSessao } from "@/lib/estudio/sessao";
import { hojeEmLisboa } from "@/lib/estudio/tipos";
import {
  eData,
  eEstado,
  lerPercentagem,
  lerValor,
  validarDivisao,
  validarGasto,
  validarLevantamento,
  validarPagamento,
  validarObjetivo,
  validarReceita,
  validarSaldoDoBanco,
  validarSocio,
  validarSubscricao,
  validarValorCombinado,
  type ErrosDivisao,
} from "@/lib/estudio/validacao";
import {
  campo,
  LIMITES,
  ouNulo,
  validarCliente,
  validarProjeto,
  validarTarefa,
  type ErrosCliente,
  type ErrosProjeto,
} from "@/lib/estudio/validacao";

/**
 * As escritas do Estúdio.
 *
 * **Cada ação começa por `requerSessao()`.** Uma Server Action é um endpoint
 * como outro qualquer — quem souber o identificador chama-a de fora do
 * formulário, e a página onde o botão vive não protege nada. A verificação vive
 * aqui, ao lado da escrita, e não num sítio que se possa contornar.
 *
 * Validação: sempre a de `lib/estudio/validacao.ts`, a mesma que o formulário
 * corre no browser. Nunca uma segunda cópia — ver `lib/contacto.ts`, que já
 * fazia isto para o formulário de contacto.
 */

export type EstadoProjeto = { erros?: ErrosProjeto; erro?: string; ok?: boolean };
export type EstadoCliente = {
  erros?: ErrosCliente;
  erro?: string;
  ok?: boolean;
  /** Quantos trabalhos ficaram ligados a este cliente nesta gravação. */
  ligados?: number;
};

/** `"3"` -> `3`, e qualquer outra coisa -> `null`. Serve para os `id` que
 *  chegam de campos escondidos e de `<select>`. */
function paraId(valor: string): number | null {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function lerProjeto(form: FormData) {
  return {
    nome: campo(form.get("nome"), LIMITES.nome),
    clienteId: campo(form.get("clienteId"), 20),
    estado: campo(form.get("estado"), 20),
    progresso: campo(form.get("progresso"), 5),
    inicio: campo(form.get("inicio"), 10),
    prazo: campo(form.get("prazo"), 10),
    repoUrl: campo(form.get("repoUrl"), LIMITES.url),
    deployUrl: campo(form.get("deployUrl"), LIMITES.url),
    notas: campo(form.get("notas"), LIMITES.notas),
  };
}

/** Os projetos marcados no seletor de trabalhos. */
function lerProjetosEscolhidos(form: FormData): number[] {
  return form
    .getAll("projetos")
    .map((v) => (typeof v === "string" ? paraId(v) : null))
    .filter((v): v is number => v !== null);
}

/** Os repositórios marcados no seletor de trabalhos, por `full_name`. */
function lerReposEscolhidos(form: FormData): string[] {
  return form
    .getAll("repos")
    .filter((v): v is string => typeof v === "string")
    .map((v) => v.slice(0, 200));
}

/** Os responsáveis chegam como uma caixa por pessoa, todas com o mesmo nome.
 *  Escolhidos à mão, sempre — nunca se acrescenta quem está a gravar. */
function lerResponsaveis(form: FormData): number[] {
  return form
    .getAll("responsaveis")
    .map((v) => (typeof v === "string" ? paraId(v) : null))
    .filter((v): v is number => v !== null);
}

async function definirResponsaveis(projetoId: number, ids: number[]) {
  await consulta("delete from projeto_responsaveis where projeto_id = $1", [
    projetoId,
  ]);

  if (ids.length === 0) return;

  /* Um `insert` só, com a lista a ser desdobrada pela base. O `::bigint[]`
     obriga a que só entrem números — o array vai como parâmetro, nunca colado
     ao texto da consulta. */
  await consulta(
    `insert into projeto_responsaveis (projeto_id, utilizador_id)
     select $1, id from unnest($2::bigint[]) as id
     on conflict do nothing`,
    [projetoId, ids],
  );
}

export async function criarProjeto(
  _anterior: EstadoProjeto,
  form: FormData,
): Promise<EstadoProjeto> {
  await requerSessao();

  const dados = lerProjeto(form);
  const erros = validarProjeto(dados);
  if (Object.keys(erros).length > 0) return { erros };

  let id: number;

  try {
    const linha = await consultaUma<{ id: string }>(
      /* Sem `valor`: um projeto nasce sem preço combinado e escreve-se logo a
         seguir, na secção Dinheiro da ficha. É o que faz esta coluna ter um
         escritor só — ver `guardarValorCombinado`. */
      `insert into projetos
         (nome, cliente_id, estado, progresso, inicio, prazo,
          repo_url, deploy_url, notas)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       returning id`,
      [
        dados.nome.trim(),
        paraId(dados.clienteId),
        dados.estado,
        Number(dados.progresso),
        ouNulo(dados.inicio),
        ouNulo(dados.prazo),
        ouNulo(dados.repoUrl),
        ouNulo(dados.deployUrl),
        ouNulo(dados.notas),
      ],
    );

    if (!linha) return { erro: "Não foi possível criar o projeto." };

    id = Number(linha.id);
    await definirResponsaveis(id, lerResponsaveis(form));
  } catch (erro) {
    /* Nunca o conteúdo do formulário no log: passam por aqui notas sobre
       clientes. É a mesma regra do `app/api/contacto/route.ts`. */
    console.error("[estudio] falhou criar projeto:", erro);
    return { erro: "Não foi possível criar o projeto. Tenta outra vez." };
  }

  revalidatePath("/estudio");
  /* `redirect` atira — tem de ficar fora do `try`, senão o `catch` apanhava-o e
     transformava uma gravação bem-sucedida num erro. */
  redirect(`/estudio/projetos/${id}`);
}

export async function guardarProjeto(
  _anterior: EstadoProjeto,
  form: FormData,
): Promise<EstadoProjeto> {
  await requerSessao();

  const id = paraId(campo(form.get("id"), 20));
  if (!id) return { erro: "Projeto não encontrado." };

  const dados = lerProjeto(form);
  const erros = validarProjeto(dados);
  if (Object.keys(erros).length > 0) return { erros };

  try {
    await consulta(
      /* O `valor` **não** entra aqui de propósito. Este formulário já não o
         traz, e um `set valor = lerValor("")` punha `null` na coluna a cada
         gravação do nome ou do prazo — apagava o preço combinado sem ninguém
         pedir. Quem escreve esta coluna é só o `guardarValorCombinado`. */
      `update projetos
          set nome = $2, cliente_id = $3, estado = $4, progresso = $5,
              inicio = $6, prazo = $7, repo_url = $8,
              deploy_url = $9, notas = $10, atualizado_em = now()
        where id = $1`,
      [
        id,
        dados.nome.trim(),
        paraId(dados.clienteId),
        dados.estado,
        Number(dados.progresso),
        ouNulo(dados.inicio),
        ouNulo(dados.prazo),
        ouNulo(dados.repoUrl),
        ouNulo(dados.deployUrl),
        ouNulo(dados.notas),
      ],
    );

    await definirResponsaveis(id, lerResponsaveis(form));
  } catch (erro) {
    console.error("[estudio] falhou guardar projeto:", erro);
    return { erro: "Não foi possível guardar. Tenta outra vez." };
  }

  revalidatePath("/estudio");
  revalidatePath(`/estudio/projetos/${id}`);
  return { ok: true };
}

export async function apagarProjeto(form: FormData): Promise<void> {
  await requerSessao();

  const id = paraId(campo(form.get("id"), 20));
  if (!id) return;

  /* As tarefas e os responsáveis vão atrás por `on delete cascade`, declarado
     no esquema. Ver `lib/estudio/schema.sql`. */
  await consulta("delete from projetos where id = $1", [id]);

  revalidatePath("/estudio");
  redirect("/estudio");
}

/**
 * Liga trabalhos a um cliente.
 *
 * Aceita duas coisas ao mesmo tempo — projetos que já existem e repositórios
 * que ainda não foram importados — porque para quem está a marcar caixas são a
 * mesma coisa. Os repositórios são criados aqui, já com o cliente posto.
 *
 * Como na importação, **os dados do repositório vêm outra vez do GitHub**, não
 * do formulário: o browser só diz quais é que foram escolhidos.
 *
 * Devolve quantos ficaram ligados, para a página poder dizê-lo.
 */
async function ligarAoCliente(
  clienteId: number,
  projetoIds: number[],
  reposEscolhidos: string[],
): Promise<number> {
  let ligados = 0;

  if (projetoIds.length > 0) {
    const atribuidos = await consulta<{ id: string }>(
      `update projetos set cliente_id = $1, atualizado_em = now()
        where id = any($2::bigint[])
       returning id`,
      [clienteId, projetoIds],
    );
    ligados += atribuidos.length;
  }

  if (reposEscolhidos.length === 0) return ligados;

  const escolhidos = new Set(reposEscolhidos);
  const { repos, erro } = await listarRepos();
  /* Um GitHub em baixo não pode desfazer o que já se ligou acima. O cliente
     fica criado e os projetos existentes ligados; os repositórios importam-se
     depois. */
  if (erro) return ligados;

  const aTrazer = repos.filter((r) => escolhidos.has(r.nomeCompleto));
  if (aTrazer.length === 0) return ligados;

  const jaLa = await consulta<{ repo_url: string }>(
    "select repo_url from projetos where repo_url is not null",
  );
  const conhecidos = new Set(jaLa.map((l) => l.repo_url));
  const novos = aTrazer.filter((r) => !conhecidos.has(r.url));
  if (novos.length === 0) return ligados;

  const criados = await consulta<{ id: string }>(
    `insert into projetos (nome, estado, repo_url, deploy_url, notas, cliente_id)
     select * from unnest(
       $1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::bigint[]
     )
     returning id`,
    [
      novos.map((r) => r.nome),
      novos.map(() => "em-curso"),
      novos.map((r) => r.url),
      novos.map((r) => r.homepage),
      novos.map((r) => r.descricao),
      novos.map(() => clienteId),
    ],
  );

  return ligados + criados.length;
}

export async function criarCliente(
  _anterior: EstadoCliente,
  form: FormData,
): Promise<EstadoCliente> {
  await requerSessao();

  const dados = {
    nome: campo(form.get("nome"), LIMITES.nome),
    email: campo(form.get("email"), LIMITES.email),
    telefone: campo(form.get("telefone"), LIMITES.telefone),
    notas: campo(form.get("notas"), LIMITES.notas),
  };

  const erros = validarCliente(dados);
  if (Object.keys(erros).length > 0) return { erros };

  let ligados = 0;

  try {
    const linha = await consultaUma<{ id: string }>(
      `insert into clientes (nome, email, telefone, notas)
       values ($1, $2, $3, $4)
       returning id`,
      [
        dados.nome.trim(),
        ouNulo(dados.email),
        ouNulo(dados.telefone),
        ouNulo(dados.notas),
      ],
    );

    if (!linha) return { erro: "Não foi possível guardar o cliente." };

    ligados = await ligarAoCliente(
      Number(linha.id),
      lerProjetosEscolhidos(form),
      lerReposEscolhidos(form),
    );
  } catch (erro) {
    console.error("[estudio] falhou criar cliente:", erro);
    return { erro: "Não foi possível guardar o cliente. Tenta outra vez." };
  }

  revalidatePath("/estudio/clientes");
  revalidatePath("/estudio");
  return { ok: true, ligados };
}

export async function guardarCliente(
  _anterior: EstadoCliente,
  form: FormData,
): Promise<EstadoCliente> {
  await requerSessao();

  const id = paraId(campo(form.get("id"), 20));
  if (!id) return { erro: "Cliente não encontrado." };

  const dados = {
    nome: campo(form.get("nome"), LIMITES.nome),
    email: campo(form.get("email"), LIMITES.email),
    telefone: campo(form.get("telefone"), LIMITES.telefone),
    notas: campo(form.get("notas"), LIMITES.notas),
  };

  const erros = validarCliente(dados);
  if (Object.keys(erros).length > 0) return { erros };

  try {
    await consulta(
      `update clientes set nome = $2, email = $3, telefone = $4, notas = $5
        where id = $1`,
      [
        id,
        dados.nome.trim(),
        ouNulo(dados.email),
        ouNulo(dados.telefone),
        ouNulo(dados.notas),
      ],
    );
  } catch (erro) {
    console.error("[estudio] falhou guardar cliente:", erro);
    return { erro: "Não foi possível guardar. Tenta outra vez." };
  }

  revalidatePath("/estudio/clientes");
  revalidatePath(`/estudio/clientes/${id}`);
  revalidatePath("/estudio");
  return { ok: true };
}

export async function apagarCliente(form: FormData): Promise<void> {
  await requerSessao();

  const id = paraId(campo(form.get("id"), 20));
  if (!id) return;

  /* Os projetos ficam, com o cliente a `null` — `on delete set null` no
     esquema. Apagar um cliente não pode levar atrás o trabalho que se lhe fez. */
  await consulta("delete from clientes where id = $1", [id]);

  revalidatePath("/estudio/clientes");
  revalidatePath("/estudio");
  redirect("/estudio/clientes");
}

export async function juntarTarefa(form: FormData): Promise<void> {
  await requerSessao();

  const projetoId = paraId(campo(form.get("projetoId"), 20));
  if (!projetoId) return;

  const texto = campo(form.get("texto"), LIMITES.tarefa);
  if (validarTarefa(texto)) return;

  /* A tarefa nova entra no fim. `coalesce` porque a primeira de todas não tem
     máximo nenhum de que partir. */
  await consulta(
    `insert into tarefas (projeto_id, texto, utilizador_id, ordem)
     values ($1, $2, $3, coalesce((select max(ordem) + 1 from tarefas
                                    where projeto_id = $1), 0))`,
    [projetoId, texto.trim(), paraId(campo(form.get("utilizadorId"), 20))],
  );

  revalidatePath(`/estudio/projetos/${projetoId}`);
}

/**
 * Muda o texto de uma tarefa e quem fica com ela.
 *
 * Só existe na ficha do projeto. No resumo as tarefas são de leitura: aquilo é
 * uma vista do que está por fazer em todo o lado, e um campo de edição por
 * linha transformava-o num formulário gigante que ninguém pediu.
 */
export async function guardarTarefa(form: FormData): Promise<void> {
  await requerSessao();

  const id = paraId(campo(form.get("id"), 20));
  const projetoId = paraId(campo(form.get("projetoId"), 20));
  if (!id || !projetoId) return;

  const texto = campo(form.get("texto"), LIMITES.tarefa);
  /* Texto vazio não apaga a tarefa — deixa-a como estava. Apagar é um botão
     próprio, e não uma consequência de limpar um campo sem querer. */
  if (validarTarefa(texto)) return;

  await consulta(
    `update tarefas set texto = $3, utilizador_id = $4
      where id = $1 and projeto_id = $2`,
    [
      id,
      projetoId,
      texto.trim(),
      paraId(campo(form.get("utilizadorId"), 20)),
    ],
  );

  revalidatePath("/estudio");
  revalidatePath(`/estudio/projetos/${projetoId}`);
}

export async function alternarTarefa(form: FormData): Promise<void> {
  await requerSessao();

  const id = paraId(campo(form.get("id"), 20));
  const projetoId = paraId(campo(form.get("projetoId"), 20));
  if (!id || !projetoId) return;

  /* `marcar=feita` vem do resumo, que só mostra as tarefas por fazer: aí é
     para pôr como feita, e não para trocar — dois cliques seguidos não podem
     desfazer o primeiro. Sem ele, troca, como na checklist do projeto. */
  const soFeita = form.get("marcar") === "feita";

  /* O `and projeto_id` não é decoração: sem ele, um id de tarefa doutro projeto
     passava aqui na mesma. */
  await consulta(
    soFeita
      ? "update tarefas set feita = true where id = $1 and projeto_id = $2"
      : "update tarefas set feita = not feita where id = $1 and projeto_id = $2",
    [id, projetoId],
  );

  revalidatePath(`/estudio/projetos/${projetoId}`);
  /* O resumo também mostra as tarefas por fazer, e marca-as. */
  revalidatePath("/estudio");
}

export async function apagarTarefa(form: FormData): Promise<void> {
  await requerSessao();

  const id = paraId(campo(form.get("id"), 20));
  const projetoId = paraId(campo(form.get("projetoId"), 20));
  if (!id || !projetoId) return;

  await consulta("delete from tarefas where id = $1 and projeto_id = $2", [
    id,
    projetoId,
  ]);

  revalidatePath(`/estudio/projetos/${projetoId}`);
}

export type EstadoImportacao = {
  erro?: string;
  criados?: number;
  ignorados?: number;
};

/**
 * Traz repositórios da organização para dentro do Estúdio.
 *
 * O formulário manda só os `full_name` escolhidos — **os dados vêm outra vez do
 * GitHub**, não do que o browser enviou. Não é desconfiança de quem carrega no
 * botão: é que assim o nome e o link não podem chegar torcidos por um
 * formulário remendado, e o código fica com uma fonte só.
 *
 * Repetir a importação não duplica nada: o que já existe pelo `repo_url` é
 * saltado, e diz-se quantos foram.
 */
export async function importarRepos(
  _anterior: EstadoImportacao,
  form: FormData,
): Promise<EstadoImportacao> {
  await requerSessao();

  const escolhidos = new Set(
    form
      .getAll("repos")
      .filter((v): v is string => typeof v === "string")
      .map((v) => v.slice(0, 200)),
  );

  if (escolhidos.size === 0)
    return { erro: "Escolhe pelo menos um repositório." };

  const estado = campo(form.get("estado"), 20);
  if (!eEstado(estado)) return { erro: "Escolhe um estado da lista." };

  const { repos, erro } = await listarRepos();
  if (erro) return { erro };

  const aTrazer = repos.filter((r) => escolhidos.has(r.nomeCompleto));
  if (aTrazer.length === 0)
    return { erro: "Nenhum dos repositórios escolhidos existe já no GitHub." };

  try {
    const jaLa = await consulta<{ repo_url: string }>(
      "select repo_url from projetos where repo_url is not null",
    );
    const conhecidos = new Set(jaLa.map((l) => l.repo_url));

    const novos = aTrazer.filter((r) => !conhecidos.has(r.url));
    const ignorados = aTrazer.length - novos.length;

    if (novos.length === 0) return { criados: 0, ignorados };

    /* Um `insert` só. As listas vão como parâmetros e a base desdobra-as — em
       lado nenhum se cola texto do GitHub dentro da consulta. */
    await consulta(
      `insert into projetos (nome, estado, repo_url, deploy_url, notas)
       select * from unnest(
         $1::text[], $2::text[], $3::text[], $4::text[], $5::text[]
       )`,
      [
        novos.map((r) => r.nome),
        novos.map(() => estado),
        novos.map((r) => r.url),
        novos.map((r) => r.homepage),
        novos.map((r) => r.descricao),
      ],
    );

    revalidatePath("/estudio");
    revalidatePath("/estudio/importar");
    return { criados: novos.length, ignorados };
  } catch (erro) {
    console.error("[estudio] falhou importar repos:", erro);
    return { erro: "Não foi possível importar. Tenta outra vez." };
  }
}

/**
 * Define, de uma vez, quais são os trabalhos de um cliente — na ficha dele.
 *
 * O que estiver marcado fica ligado; o que **deixou** de estar marcado é
 * desligado. É o comportamento que uma lista de caixas promete: o que se vê é
 * o que fica. Desligar não apaga o projeto, só o deixa sem cliente.
 */
export async function definirProjetosDoCliente(
  _anterior: EstadoCliente,
  form: FormData,
): Promise<EstadoCliente> {
  await requerSessao();

  const clienteId = paraId(campo(form.get("clienteId"), 20));
  if (!clienteId) return { erro: "Cliente não encontrado." };

  const escolhidos = lerProjetosEscolhidos(form);

  try {
    /* Primeiro tira-se o que foi desmarcado. Com a lista vazia, `= any('{}')`
       não é verdade para nenhum id e desliga-se tudo — que é exatamente o que
       desmarcar tudo deve fazer. */
    await consulta(
      `update projetos set cliente_id = null, atualizado_em = now()
        where cliente_id = $1 and not (id = any($2::bigint[]))`,
      [clienteId, escolhidos],
    );

    const ligados = await ligarAoCliente(
      clienteId,
      escolhidos,
      lerReposEscolhidos(form),
    );

    revalidatePath("/estudio");
    revalidatePath("/estudio/clientes");
    revalidatePath(`/estudio/clientes/${clienteId}`);
    return { ok: true, ligados };
  } catch (erro) {
    console.error("[estudio] falhou definir os projetos do cliente:", erro);
    return { erro: "Não foi possível guardar. Tenta outra vez." };
  }
}

/* --------------------------------------------------------------------------
   Dinheiro

   Os valores chegam como texto — `1.500,50` é como se escreve cá — e passam
   todos pelo `lerValor()` de `lib/estudio/validacao.ts`, o mesmo que o
   formulário usa. Nunca um `Number()` direto: `Number("1.500,50")` é `NaN`, e
   um `NaN` que chegue à base é um valor perdido em silêncio.
   -------------------------------------------------------------------------- */

export type EstadoDinheiro = {
  erros?: Record<string, string>;
  erro?: string;
  ok?: boolean;
};

/**
 * O valor combinado de um projeto.
 *
 * Estado próprio, e não o `EstadoDinheiro` partilhado: este formulário vive ao
 * lado do de registar um pagamento, e um erro a escrever o valor não tem que
 * apagar o "Guardado" do pagamento do lado. É a mesma razão pela qual o
 * `Receitas.tsx` usa dois `useActionState` em vez de um.
 *
 * **É o único sítio que escreve `projetos.valor`.** O formulário do projeto
 * deixou de trazer o campo precisamente para isto: com dois escritores, uma
 * gravação do nome apagava o preço.
 */
export type EstadoValorCombinado = { erro?: string; ok?: boolean };

export async function guardarValorCombinado(
  _anterior: EstadoValorCombinado,
  form: FormData,
): Promise<EstadoValorCombinado> {
  await requerSessao();

  const id = paraId(campo(form.get("projetoId"), 20));
  if (!id) return { erro: "Projeto não encontrado." };

  const texto = campo(form.get("valor"), 20);
  const invalido = validarValorCombinado(texto);
  if (invalido) return { erro: invalido };

  try {
    await consulta(
      `update projetos set valor = $2, atualizado_em = now() where id = $1`,
      [id, lerValor(texto)],
    );
  } catch (erro) {
    console.error("[estudio] falhou guardar o valor combinado:", erro);
    return { erro: "Não foi possível guardar. Tenta outra vez." };
  }

  revalidatePath("/estudio");
  revalidatePath(`/estudio/projetos/${id}`);
  return { ok: true };
}

export async function registarPagamento(
  _anterior: EstadoDinheiro,
  form: FormData,
): Promise<EstadoDinheiro> {
  await requerSessao();

  const projetoId = paraId(campo(form.get("projetoId"), 20));
  if (!projetoId) return { erro: "Projeto não encontrado." };

  const dados = {
    valor: campo(form.get("valor"), 20),
    data: campo(form.get("data"), 10),
    descricao: campo(form.get("descricao"), LIMITES.nome),
  };

  const erros = validarPagamento(dados);
  if (Object.keys(erros).length > 0) return { erros };

  try {
    await consulta(
      `insert into pagamentos (projeto_id, valor, data, descricao)
       values ($1, $2, $3, $4)`,
      [projetoId, lerValor(dados.valor), dados.data, ouNulo(dados.descricao)],
    );
  } catch (erro) {
    console.error("[estudio] falhou registar pagamento:", erro);
    return { erro: "Não foi possível registar. Tenta outra vez." };
  }

  revalidatePath("/estudio");
  revalidatePath(`/estudio/projetos/${projetoId}`);
  revalidatePath("/estudio/financas/receitas");
  return { ok: true };
}

export async function apagarPagamento(form: FormData): Promise<void> {
  await requerSessao();

  const id = paraId(campo(form.get("id"), 20));
  const projetoId = paraId(campo(form.get("projetoId"), 20));
  if (!id || !projetoId) return;

  /* O `and projeto_id` não é decoração: sem ele, um id de pagamento doutro
     projeto passava aqui na mesma. Mesma regra das tarefas. */
  await consulta("delete from pagamentos where id = $1 and projeto_id = $2", [
    id,
    projetoId,
  ]);

  revalidatePath("/estudio");
  revalidatePath(`/estudio/projetos/${projetoId}`);
  revalidatePath("/estudio/financas/receitas");
}

/**
 * O alojamento ou o domínio de um site.
 *
 * Um `id` presente edita; ausente cria. É o que deixa terminar uma receita
 * (pondo-lhe `ate`) e começar outra a seguir, com o histórico do que se cobrou
 * antes intacto.
 */
export async function guardarReceita(
  _anterior: EstadoDinheiro,
  form: FormData,
): Promise<EstadoDinheiro> {
  await requerSessao();

  const projetoId = paraId(campo(form.get("projetoId"), 20));
  if (!projetoId) return { erro: "Projeto não encontrado." };

  const dados = {
    valor: campo(form.get("valor"), 20),
    tipo: campo(form.get("tipo"), 20),
    periodicidade: campo(form.get("periodicidade"), 20),
    desde: campo(form.get("desde"), 10),
    ate: campo(form.get("ate"), 10),
  };

  const erros = validarReceita(dados);
  if (Object.keys(erros).length > 0) return { erros };

  const id = paraId(campo(form.get("id"), 20));

  try {
    if (id) {
      await consulta(
        `update receitas
            set valor = $3, tipo = $4, periodicidade = $5, desde = $6, ate = $7
          where id = $1 and projeto_id = $2`,
        [
          id,
          projetoId,
          lerValor(dados.valor),
          dados.tipo,
          dados.periodicidade,
          dados.desde,
          ouNulo(dados.ate),
        ],
      );
    } else {
      await consulta(
        `insert into receitas (projeto_id, valor, tipo, periodicidade, desde, ate)
         values ($1, $2, $3, $4, $5, $6)`,
        [
          projetoId,
          lerValor(dados.valor),
          dados.tipo,
          dados.periodicidade,
          dados.desde,
          ouNulo(dados.ate),
        ],
      );
    }
  } catch (erro) {
    console.error("[estudio] falhou guardar receita:", erro);
    return { erro: "Não foi possível guardar. Tenta outra vez." };
  }

  revalidatePath("/estudio");
  revalidatePath(`/estudio/projetos/${projetoId}`);
  revalidatePath("/estudio/financas/receitas");
  return { ok: true };
}

export async function apagarReceita(form: FormData): Promise<void> {
  await requerSessao();

  const id = paraId(campo(form.get("id"), 20));
  const projetoId = paraId(campo(form.get("projetoId"), 20));
  if (!id || !projetoId) return;

  await consulta("delete from receitas where id = $1 and projeto_id = $2", [
    id,
    projetoId,
  ]);

  revalidatePath("/estudio");
  revalidatePath(`/estudio/projetos/${projetoId}`);
  revalidatePath("/estudio/financas/receitas");
}

/* --------------------------------------------------------------------------
   Cobranças

   Uma receita diz o que está contratado; um recebimento diz que **aquele
   vencimento** já foi pago. É o que tira a cobrança da lista do resumo e o que
   põe o dinheiro no saldo do mês, sem abater ao valor combinado do projeto —
   uma mensalidade não abate a um site.
   -------------------------------------------------------------------------- */

/** O projeto a que uma receita pertence. Serve para duas coisas ao mesmo
 *  tempo: confirmar que a receita existe antes de se escrever nela, e saber
 *  que ficha é que há de ser revalidada. */
async function receitaEProjeto(
  receitaId: number,
): Promise<{ projetoId: number; valor: number } | null> {
  const linha = await consultaUma<{ projeto_id: string; valor: string }>(
    "select projeto_id, valor from receitas where id = $1",
    [receitaId],
  );
  return linha
    ? { projetoId: Number(linha.projeto_id), valor: Number(linha.valor) }
    : null;
}

/**
 * Marca uma cobrança como recebida, num clique.
 *
 * É o botão do resumo: entra pelo valor da receita e com a data de hoje, que é
 * o caso normal — vi que entrou, dou-lhe baixa. Corrigir o valor ou a data
 * faz-se na ficha do projeto, que é onde se vê o histórico todo.
 *
 * `on conflict do nothing`: dois cliques seguidos no mesmo botão não podem
 * pôr o dinheiro duas vezes no saldo.
 */
export async function marcarRecebida(form: FormData): Promise<void> {
  await requerSessao();

  const receitaId = paraId(campo(form.get("receitaId"), 20));
  const vencimento = campo(form.get("vencimento"), 10);
  if (!receitaId || !eData(vencimento)) return;

  const receita = await receitaEProjeto(receitaId);
  if (!receita || receita.valor <= 0) return;

  await consulta(
    `insert into recebimentos (receita_id, vencimento, valor, data)
     values ($1, $2, $3, $4)
     on conflict on constraint recebimentos_unicos do nothing`,
    [receitaId, vencimento, receita.valor, hojeEmLisboa()],
  );

  revalidatePath("/estudio");
  revalidatePath(`/estudio/projetos/${receita.projetoId}`);
  revalidatePath("/estudio/financas/receitas");
}

/**
 * O mesmo, mas com o valor e a data escritos à mão — na ficha do projeto.
 *
 * `do update` e não `do nothing`: registar por cima de um vencimento que já lá
 * está é como se corrige um valor mal escrito. Sem isso, a única forma de
 * emendar era apagar e voltar a escrever.
 */
export async function registarRecebimento(
  _anterior: EstadoDinheiro,
  form: FormData,
): Promise<EstadoDinheiro> {
  await requerSessao();

  const receitaId = paraId(campo(form.get("receitaId"), 20));
  const vencimento = campo(form.get("vencimento"), 10);
  if (!receitaId || !eData(vencimento))
    return { erro: "Cobrança não encontrada." };

  const receita = await receitaEProjeto(receitaId);
  if (!receita) return { erro: "Cobrança não encontrada." };

  const dados = {
    valor: campo(form.get("valor"), 20),
    data: campo(form.get("data"), 10),
  };

  const erros = validarPagamento(dados);
  if (Object.keys(erros).length > 0) return { erros };

  try {
    await consulta(
      `insert into recebimentos (receita_id, vencimento, valor, data, notas)
       values ($1, $2, $3, $4, $5)
       on conflict on constraint recebimentos_unicos
         do update set valor = excluded.valor, data = excluded.data,
                       notas = excluded.notas`,
      [
        receitaId,
        vencimento,
        lerValor(dados.valor),
        dados.data,
        ouNulo(campo(form.get("notas"), LIMITES.nome)),
      ],
    );
  } catch (erro) {
    console.error("[estudio] falhou registar recebimento:", erro);
    return { erro: "Não foi possível registar. Tenta outra vez." };
  }

  revalidatePath("/estudio");
  revalidatePath(`/estudio/projetos/${receita.projetoId}`);
  revalidatePath("/estudio/financas/receitas");
  return { ok: true };
}

/** Desfaz um recebimento. A cobrança volta a aparecer por fazer, que é o que
 *  se quer quando o dinheiro afinal não era aquele. */
export async function apagarRecebimento(form: FormData): Promise<void> {
  await requerSessao();

  const id = paraId(campo(form.get("id"), 20));
  const projetoId = paraId(campo(form.get("projetoId"), 20));
  if (!id || !projetoId) return;

  /* O `join` não é decoração: sem ele, um id de recebimento de outro projeto
     era apagado daqui na mesma. Mesma regra das tarefas e dos pagamentos. */
  await consulta(
    `delete from recebimentos rc
      using receitas r
      where rc.id = $1 and r.id = rc.receita_id and r.projeto_id = $2`,
    [id, projetoId],
  );

  revalidatePath("/estudio");
  revalidatePath(`/estudio/projetos/${projetoId}`);
  revalidatePath("/estudio/financas/receitas");
}

export async function criarGasto(
  _anterior: EstadoDinheiro,
  form: FormData,
): Promise<EstadoDinheiro> {
  await requerSessao();

  const dados = {
    valor: campo(form.get("valor"), 20),
    data: campo(form.get("data"), 10),
    descricao: campo(form.get("descricao"), LIMITES.nome),
    periodicidade: campo(form.get("periodicidade"), 20),
  };

  const erros = validarGasto(dados);
  if (Object.keys(erros).length > 0) return { erros };

  try {
    await consulta(
      `insert into gastos (projeto_id, valor, data, descricao, periodicidade)
       values ($1, $2, $3, $4, $5)`,
      [
        /* Sem projeto = gasto do estúdio. Não entra na margem de projeto
           nenhum, porque existiria na mesma sem ele. */
        paraId(campo(form.get("projetoId"), 20)),
        lerValor(dados.valor),
        dados.data,
        dados.descricao.trim(),
        dados.periodicidade,
      ],
    );
  } catch (erro) {
    console.error("[estudio] falhou criar gasto:", erro);
    return { erro: "Não foi possível guardar o gasto. Tenta outra vez." };
  }

  revalidatePath("/estudio");
  revalidatePath("/estudio/financas/gastos");
  return { ok: true };
}

export async function apagarGasto(form: FormData): Promise<void> {
  await requerSessao();

  const id = paraId(campo(form.get("id"), 20));
  if (!id) return;

  await consulta("delete from gastos where id = $1", [id]);

  revalidatePath("/estudio");
  revalidatePath("/estudio/financas/gastos");
}

/**
 * Dá como pago, num clique, um mês de uma despesa que se repete.
 *
 * É o botão "Pago" do "ainda este mês" no resumo. Não mexe no gasto que se
 * repete — esse continua a ser o molde, e o primeiro pagamento. Cria uma linha
 * `unica` nova com a data de hoje, e é essa que conta no "saiu" do mês, na
 * fatia do circular e na lista de gastos. O `origem_id` e o `vencimento` dizem
 * que mês é que ela salda, e é por eles que a linha sai do "ainda este mês".
 *
 * `unica` e não uma cópia recorrente: se se repetisse, entrava no custo fixo a
 * dobrar e voltava a gerar vencimentos. Desfazer é apagar essa linha em
 * Finanças › Gastos.
 *
 * `on conflict do nothing`, como no `marcarRecebida`: dois cliques seguidos não
 * tiram o dinheiro duas vezes.
 */
export async function marcarGastoPago(form: FormData): Promise<void> {
  await requerSessao();

  const gastoId = paraId(campo(form.get("gastoId"), 20));
  const vencimento = campo(form.get("vencimento"), 10);
  if (!gastoId || !eData(vencimento)) return;

  /* O `select` verifica e copia de uma vez: um id que não existe, ou que é de
     um gasto que não se repete, não insere nada. */
  await consulta(
    `insert into gastos
            (projeto_id, valor, data, descricao, periodicidade, origem_id, vencimento)
     select g.projeto_id, g.valor, $3::date, g.descricao, 'unica', g.id, $2::date
       from gastos g
      where g.id = $1::bigint and g.periodicidade <> 'unica'
     on conflict on constraint gastos_ocorrencia_unica do nothing`,
    [gastoId, vencimento, hojeEmLisboa()],
  );

  revalidatePath("/estudio");
  revalidatePath("/estudio/financas/gastos");
}

/* --------------------------------------------------------------------------
   Objetivos

   Só se escreve o alvo. O que já está feito conta-o a base — ver
   `listarObjetivos()` em `lib/estudio/dados.ts`.
   -------------------------------------------------------------------------- */

export async function criarObjetivo(
  _anterior: EstadoDinheiro,
  form: FormData,
): Promise<EstadoDinheiro> {
  await requerSessao();

  const dados = {
    titulo: campo(form.get("titulo"), LIMITES.nome),
    metrica: campo(form.get("metrica"), 20),
    alvo: campo(form.get("alvo"), 20),
    prazo: campo(form.get("prazo"), 10),
    desde: campo(form.get("desde"), 10),
  };

  const erros = validarObjetivo(dados);
  if (Object.keys(erros).length > 0) return { erros };

  try {
    await consulta(
      `insert into objetivos (titulo, metrica, alvo, prazo, desde)
       values ($1, $2, $3, $4, $5)`,
      [
        dados.titulo.trim(),
        dados.metrica,
        lerValor(dados.alvo),
        ouNulo(dados.prazo),
        ouNulo(dados.desde),
      ],
    );
  } catch (erro) {
    console.error("[estudio] falhou criar objetivo:", erro);
    return { erro: "Não foi possível guardar. Tenta outra vez." };
  }

  revalidatePath("/estudio");
  return { ok: true };
}

export async function apagarObjetivo(form: FormData): Promise<void> {
  await requerSessao();

  const id = paraId(campo(form.get("id"), 20));
  if (!id) return;

  await consulta("delete from objetivos where id = $1", [id]);
  revalidatePath("/estudio");
}

/* ------------------------------------------------------------- sessões -- */

/**
 * Terminar a sessão de um aparelho, a partir da aba Sessões — para o telemóvel
 * que se perdeu ou o computador emprestado.
 *
 * Apaga a sessão e anota quem a perdeu, com o aparelho **dela** e não o de quem
 * carregou no botão. Se for a deste browser, sai-se: o cookie vai, e a próxima
 * página é a entrada.
 *
 * Qualquer pessoa do Estúdio pode terminar a sessão de qualquer outra. Somos
 * três e confiamos uns nos outros; o que interessa é que um aparelho perdido se
 * corta de qualquer lado, e não só do do dono.
 */
export async function terminarSessao(form: FormData): Promise<void> {
  await requerSessao();

  const id = paraId(campo(form.get("sessaoId"), 20));
  if (!id) return;

  const deste = await idDaSessaoAtual();

  /* Antes de apagar a sessão: com ela apagada, o `set null` deixava os avisos
     sem dono de sessão e o telemóvel perdido continuava a receber os
     pagamentos. Terminar a sessão de um aparelho é cortá-lo de tudo. */
  await consulta(`delete from notificacoes_aparelhos where sessao_id = $1`, [id]);

  const linha = await consultaUma<{
    github_login: string;
    utilizador_id: string;
    aparelho: string | null;
  }>(
    `delete from sessoes s
      using utilizadores u
      where s.id = $1 and u.id = s.utilizador_id
      returning u.github_login, s.utilizador_id, s.aparelho`,
    [id],
  );

  if (linha) {
    await anotar({
      como: "terminada",
      githubLogin: linha.github_login,
      utilizadorId: Number(linha.utilizador_id),
      aparelho: linha.aparelho,
    });
  }

  if (id === deste) {
    (await cookies()).delete(COOKIE);
    redirect("/estudio/entrar");
  }

  revalidatePath("/estudio/sessoes");
}

/* --------------------------------------------------------------------------
   A divisão

   Quem está na divisão, como se divide cada projeto, e o que já se pagou a
   cada um. Ver "A divisão" no docs/07.
   -------------------------------------------------------------------------- */

function revalidarDivisao(projetoId?: number) {
  revalidatePath("/estudio/financas/divisao");
  if (projetoId) revalidatePath(`/estudio/projetos/${projetoId}`);
}

export type EstadoDivisao = { erros?: ErrosDivisao; erro?: string; ok?: boolean };

/**
 * A comissão e as partes de um projeto, de uma vez.
 *
 * "Partes iguais" não escreve linhas: apaga as que houver, e o projeto volta à
 * regra. Assim um sócio que entre amanhã entra também nos projetos que nunca
 * fugiram à regra, e só os que foram escritos à mão ficam como estavam.
 */
export async function guardarDivisao(
  _anterior: EstadoDivisao,
  form: FormData,
): Promise<EstadoDivisao> {
  await requerSessao();

  const projetoId = paraId(campo(form.get("projetoId"), 20));
  if (!projetoId) return { erro: "Projeto não encontrado." };

  /* Os sócios vêm da base e não do formulário: um campo `parte-<id>` de alguém
     que não existe não pode criar uma parte. */
  const socios = (await consulta<{ id: string }>("select id from socios")).map(
    (l) => Number(l.id),
  );

  const comissaoSocio = campo(form.get("comissaoSocio"), 20);
  const dados = {
    comissaoSocio:
      comissaoSocio && socios.includes(Number(comissaoSocio)) ? comissaoSocio : "",
    comissaoPct: campo(form.get("comissaoPct"), 10),
    aMedida: campo(form.get("modo"), 10) === "medida",
    partes: socios.map((id) => campo(form.get(`parte-${id}`), 10)),
  };

  const erros = validarDivisao(dados);
  if (Object.keys(erros).length > 0) return { erros };

  try {
    await consulta(
      `update projetos set comissao_socio_id = $2, comissao_pct = $3 where id = $1`,
      [
        projetoId,
        dados.comissaoSocio ? Number(dados.comissaoSocio) : null,
        dados.comissaoSocio ? lerPercentagem(dados.comissaoPct) : null,
      ],
    );

    await consulta("delete from partes where projeto_id = $1", [projetoId]);

    if (dados.aMedida) {
      await consulta(
        `insert into partes (projeto_id, socio_id, percentagem)
         select $1, s, p from unnest($2::bigint[], $3::numeric[]) as t(s, p)`,
        [
          projetoId,
          socios,
          dados.partes.map((p) => (p.trim() ? lerPercentagem(p) : 0)),
        ],
      );
    }
  } catch (erro) {
    console.error("[estudio] falhou guardar a divisão:", erro);
    return { erro: "Não foi possível guardar. Tenta outra vez." };
  }

  revalidarDivisao(projetoId);
  return { ok: true };
}

export async function criarSocio(
  _anterior: EstadoDinheiro,
  form: FormData,
): Promise<EstadoDinheiro> {
  await requerSessao();

  const nome = campo(form.get("nome"), LIMITES.nome).trim();
  const erro = validarSocio(nome);
  if (erro) return { erros: { nome: erro } };

  try {
    await consulta("insert into socios (nome) values ($1)", [nome]);
  } catch (e) {
    /* 23505 é o `unique` do nome — o mesmo nome duas vezes partia a página em
       duas colunas iguais, e ninguém sabia qual era qual. */
    if ((e as { code?: string }).code === "23505")
      return { erros: { nome: "Já há alguém na divisão com esse nome." } };
    console.error("[estudio] falhou criar sócio:", e);
    return { erro: "Não foi possível guardar. Tenta outra vez." };
  }

  revalidarDivisao();
  return { ok: true };
}

/**
 * Tira alguém da divisão. As partes dele vão-se com ele (e os outros ficam com
 * o resto, ver `pesosDoProjeto()`); o que já se lhe pagou não deixa — o
 * `restrict` do esquema recusa, e a página só mostra o botão a quem não tem
 * nada pago.
 */
export async function apagarSocio(form: FormData): Promise<void> {
  await requerSessao();

  const id = paraId(campo(form.get("id"), 20));
  if (!id) return;

  try {
    await consulta("delete from socios where id = $1", [id]);
  } catch (erro) {
    console.error("[estudio] falhou apagar sócio:", erro);
    return;
  }

  revalidatePath("/estudio/projetos", "layout");
  revalidarDivisao();
}

export async function registarLevantamento(
  _anterior: EstadoDinheiro,
  form: FormData,
): Promise<EstadoDinheiro> {
  await requerSessao();

  const dados = {
    socio: String(paraId(campo(form.get("socioId"), 20)) ?? ""),
    valor: campo(form.get("valor"), 20),
    data: campo(form.get("data"), 10),
  };

  const erros = validarLevantamento(dados);
  if (Object.keys(erros).length > 0) return { erros };

  try {
    await consulta(
      `insert into levantamentos (socio_id, valor, data, notas)
       values ($1, $2, $3, $4)`,
      [
        Number(dados.socio),
        lerValor(dados.valor),
        dados.data,
        ouNulo(campo(form.get("notas"), LIMITES.nome)),
      ],
    );
  } catch (erro) {
    console.error("[estudio] falhou registar levantamento:", erro);
    return { erro: "Não foi possível registar. Tenta outra vez." };
  }

  revalidarDivisao();
  return { ok: true };
}

export async function apagarLevantamento(form: FormData): Promise<void> {
  await requerSessao();

  const id = paraId(campo(form.get("id"), 20));
  if (!id) return;

  await consulta("delete from levantamentos where id = $1", [id]);
  revalidarDivisao();
}

/* --------------------------------------------------------------------------
   O saldo do banco
   -------------------------------------------------------------------------- */

/**
 * O saldo real da conta, escrito por quem a vê. Acrescenta-se uma linha nova em
 * vez de se corrigir a anterior: a página mostra sempre a mais recente, e as
 * antigas ficam como histórico do que o banco dizia.
 *
 * Revalida o layout das Finanças inteiro, porque o cartão vive na cabeça das
 * três páginas.
 */
export async function registarSaldoDoBanco(
  _anterior: EstadoDinheiro,
  form: FormData,
): Promise<EstadoDinheiro> {
  const utilizador = await requerSessao();

  const dados = {
    valor: campo(form.get("valor"), 20),
    data: campo(form.get("data"), 10),
  };

  const erros = validarSaldoDoBanco(dados);
  if (Object.keys(erros).length > 0) return { erros };

  try {
    await consulta(
      `insert into saldos_do_banco (valor, data, notas, criado_por)
       values ($1, $2, $3, $4)`,
      [
        lerValor(dados.valor),
        dados.data,
        ouNulo(campo(form.get("notas"), LIMITES.nome)),
        utilizador.id,
      ],
    );
  } catch (erro) {
    console.error("[estudio] falhou registar o saldo do banco:", erro);
    return { erro: "Não foi possível guardar. Tenta outra vez." };
  }

  revalidatePath("/estudio/financas", "layout");
  return { ok: true };
}

/* --------------------------------------------------------------------------
   As notificações

   Ligar e desligar as notificações da manhã num aparelho. Ver "As
   notificações" no docs/07.
   -------------------------------------------------------------------------- */

export type EstadoNotificacoes = { ok: boolean; erro?: string };

/**
 * Guarda a subscrição deste aparelho. Ativar duas vezes no mesmo browser
 * atualiza a linha (pelo `endpoint`) em vez de criar outra, e passa-a para quem
 * está agora com a sessão aberta.
 */
export async function ativarNotificacoes(
  subscricao: unknown,
): Promise<EstadoNotificacoes> {
  const utilizador = await requerSessao();

  const valida = validarSubscricao(subscricao);
  if (!valida) {
    return { ok: false, erro: "Este aparelho mandou uma subscrição que não se percebe." };
  }

  const sessaoId = await idDaSessaoAtual();
  const aparelho = aparelhoDe((await headers()).get("user-agent"));

  await consulta(
    `insert into notificacoes_aparelhos
            (utilizador_id, sessao_id, endpoint, p256dh, auth, aparelho)
     values ($1, $2, $3, $4, $5, $6)
     on conflict (endpoint) do update
        set utilizador_id = excluded.utilizador_id,
            sessao_id     = excluded.sessao_id,
            p256dh        = excluded.p256dh,
            auth          = excluded.auth,
            aparelho      = excluded.aparelho`,
    [utilizador.id, sessaoId, valida.endpoint, valida.p256dh, valida.auth, aparelho],
  );

  revalidatePath("/estudio/sessoes");
  return { ok: true };
}

/** Desliga as notificações de um aparelho, pelo `endpoint` que o browser dá. */
export async function desativarNotificacoes(endpoint: string): Promise<void> {
  await requerSessao();
  if (typeof endpoint !== "string" || endpoint.length > 1000) return;

  await consulta(`delete from notificacoes_aparelhos where endpoint = $1`, [endpoint]);
  revalidatePath("/estudio/sessoes");
}

/**
 * Uma notificação de teste, só para os aparelhos de quem carregou — para ver
 * que chega sem esperar pela manhã seguinte. Um aparelho que já não existe
 * apaga-se, como na rota da manhã.
 */
export async function enviarNotificacaoDeTeste(): Promise<EstadoNotificacoes> {
  const utilizador = await requerSessao();

  if (!notificacoesConfiguradas()) {
    return { ok: false, erro: "As notificações ainda não estão configuradas." };
  }

  const meus = (await listarAparelhosComAvisos()).filter(
    (a) => a.utilizadorId === utilizador.id,
  );
  if (meus.length === 0) {
    return { ok: false, erro: "Não tens nenhum aparelho com as notificações ligadas." };
  }

  const { enviadas, mortos } = await enviarAviso(meus, {
    titulo: "Notificações ligadas",
    corpo: "É assim que o Estúdio te avisa dos pagamentos, todas as manhãs.",
  });

  if (mortos.length > 0) {
    await consulta(
      `delete from notificacoes_aparelhos where endpoint = any($1::text[])`,
      [mortos],
    );
    revalidatePath("/estudio/sessoes");
  }

  return enviadas > 0
    ? { ok: true }
    : { ok: false, erro: "Não deu para enviar. Desativa e volta a ativar neste aparelho." };
}
