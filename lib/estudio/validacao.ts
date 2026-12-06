/** docs: docs/07-estudio.md */
import {
  ESTADOS,
  METRICAS,
  PERIODICIDADES,
  TIPOS_RECEITA,
  hojeEmLisboa,
  type Estado,
  type Metrica,
  type Periodicidade,
  type TipoReceita,
} from "@/lib/estudio/tipos";

/**
 * As regras dos formulários do Estúdio, num só sítio — o formulário valida para
 * dar resposta imediata, a ação valida porque um POST não tem de passar pelo
 * formulário. É a mesma escolha de `lib/contacto.ts`, e pela mesma razão: duas
 * cópias das regras divergem ao segundo mês.
 *
 * A voz das mensagens é a do resto do site (ver docs/01): fala-se por "tu" e
 * diz-se o que fazer, não o que está errado.
 */

export const LIMITES = {
  nome: 120,
  email: 200,
  telefone: 40,
  url: 500,
  notas: 5000,
  tarefa: 300,
} as const;

export type ErrosProjeto = Partial<
  Record<
    | "nome"
    | "estado"
    | "progresso"
    | "inicio"
    | "prazo"
    | "repoUrl"
    | "deployUrl"
    | "notas",
    string
  >
>;

export type ErrosCliente = Partial<
  Record<"nome" | "email" | "telefone" | "notas", string>
>;

/** A ordem conta: é por ela que o formulário decide onde pôr o foco. */
export const CAMPOS_PROJETO = [
  "nome",
  "estado",
  "progresso",
  "inicio",
  "prazo",
  "repoUrl",
  "deployUrl",
  "notas",
] as const;

export const CAMPOS_CLIENTE = ["nome", "email", "telefone", "notas"] as const;

/* Tão permissiva como a de `lib/contacto.ts`, e pela mesma razão: validar email
   a sério por regex é impossível, e o endereço confirma-se é ao escrever. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Datas civis, `YYYY-MM-DD`. É o que o `<input type="date">` envia. */
const DATA = /^\d{4}-\d{2}-\d{2}$/;

/** Uma data civil, `YYYY-MM-DD`. É o que o `<input type="date">` envia, e o que
 *  as colunas `date` do Estúdio guardam — ver docs/07. */
export function eData(valor: string): boolean {
  return DATA.test(valor);
}

export function eEstado(valor: string): valor is Estado {
  return (ESTADOS as readonly string[]).includes(valor);
}

/** Um endereço que o browser saiba abrir. Aceita-se vazio; o que não se aceita
 *  é um `javascript:` disfarçado de link num campo que depois vira `<a href>`. */
function urlValida(valor: string): boolean {
  try {
    const url = new URL(valor);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export type DadosProjeto = {
  nome: string;
  clienteId: string;
  estado: string;
  progresso: string;
  inicio: string;
  prazo: string;
  repoUrl: string;
  deployUrl: string;
  notas: string;
};

export function validarProjeto(dados: DadosProjeto): ErrosProjeto {
  const erros: ErrosProjeto = {};

  if (!dados.nome.trim()) erros.nome = "Dá um nome ao projeto.";
  else if (dados.nome.length > LIMITES.nome)
    erros.nome = `O nome não pode passar dos ${LIMITES.nome} caracteres.`;

  if (!eEstado(dados.estado)) erros.estado = "Escolhe um estado da lista.";

  const progresso = Number(dados.progresso);
  if (!Number.isInteger(progresso) || progresso < 0 || progresso > 100)
    erros.progresso = "O progresso é um número de 0 a 100.";

  /* O valor combinado não se valida aqui. Não vem neste formulário — escreve-se
     na secção Dinheiro da ficha, e quem o valida é o `validarValorCombinado()`
     mais abaixo. Um projeto pode existir muito antes de haver preço, e `null`
     na base quer dizer isso mesmo: não é zero. */

  if (dados.inicio && !DATA.test(dados.inicio))
    erros.inicio = "Escolhe uma data de início no calendário.";

  if (dados.prazo && !DATA.test(dados.prazo))
    erros.prazo = "Escolhe um prazo no calendário.";

  /* Um prazo antes do início não é um erro de distração: é um dos dois campos
     preenchido no sítio errado, e mais vale dizê-lo já. */
  if (!erros.inicio && !erros.prazo && dados.inicio && dados.prazo)
    if (dados.prazo < dados.inicio)
      erros.prazo = "O prazo é antes do início — troca as datas.";

  if (dados.repoUrl.trim() && !urlValida(dados.repoUrl.trim()))
    erros.repoUrl = "O link do repositório tem de começar por https://.";

  if (dados.deployUrl.trim() && !urlValida(dados.deployUrl.trim()))
    erros.deployUrl = "O link do site tem de começar por https://.";

  if (dados.notas.length > LIMITES.notas)
    erros.notas = `As notas não podem passar dos ${LIMITES.notas} caracteres.`;

  return erros;
}

export type DadosCliente = {
  nome: string;
  email: string;
  telefone: string;
  notas: string;
};

export function validarCliente(dados: DadosCliente): ErrosCliente {
  const erros: ErrosCliente = {};

  if (!dados.nome.trim()) erros.nome = "Escreve o nome do cliente.";
  else if (dados.nome.length > LIMITES.nome)
    erros.nome = `O nome não pode passar dos ${LIMITES.nome} caracteres.`;

  if (dados.email.trim()) {
    if (dados.email.length > LIMITES.email)
      erros.email = `O email não pode passar dos ${LIMITES.email} caracteres.`;
    else if (!EMAIL.test(dados.email.trim()))
      erros.email = "Este email parece ter alguma coisa trocada.";
  }

  if (dados.telefone.length > LIMITES.telefone)
    erros.telefone = `O telefone não pode passar dos ${LIMITES.telefone} caracteres.`;

  if (dados.notas.length > LIMITES.notas)
    erros.notas = `As notas não podem passar dos ${LIMITES.notas} caracteres.`;

  return erros;
}

export function validarTarefa(texto: string): string | undefined {
  if (!texto.trim()) return "Escreve a tarefa antes de a juntares.";
  if (texto.length > LIMITES.tarefa)
    return `A tarefa não pode passar dos ${LIMITES.tarefa} caracteres.`;
  return undefined;
}

/** Um campo do `FormData` como texto, com teto. Sem isto, um POST direto
 *  empurra megabytes para dentro da base — é a mesma defesa do
 *  `app/api/contacto/route.ts`. */
export function campo(valor: FormDataEntryValue | null, maximo: number): string {
  return typeof valor === "string" ? valor.slice(0, maximo + 1) : "";
}

/** Texto vazio vira `null`: na base, "não preenchido" é `null` e não `''`. */
export function ouNulo(valor: string): string | null {
  const limpo = valor.trim();
  return limpo === "" ? null : limpo;
}

/* ------------------------------------------------------------------------
   Dinheiro
   ------------------------------------------------------------------------ */

/** `numeric(10,2)` na base dá quase cem milhões. Isto é um teto de sanidade
 *  muito abaixo disso: um valor com sete dígitos num estúdio de três pessoas é
 *  quase de certeza um zero a mais. */
export const VALOR_MAXIMO = 9_999_999.99;

/**
 * Lê um valor em euros escrito por uma pessoa. Devolve `null` se não der.
 *
 * Em Portugal escreve-se `1.500,50`, e um `parseFloat` disso dá `1`. As regras
 * são estas, e são deliberadamente previsíveis em vez de espertas:
 *
 * - Se houver **vírgula**, a vírgula é o decimal e os pontos são milhares.
 *   `1.500,50` -> 1500.50
 * - Se só houver **ponto**, é decimal quando tem 1 ou 2 dígitos a seguir, e
 *   milhares nos outros casos. `1.50` -> 1.50, `1.500` -> 1500.
 * - `€`, espaços e espaços duros são ignorados.
 *
 * O caso ambíguo (`1.500` querer dizer um euro e meio) não existe na prática:
 * ninguém escreve o preço de um trabalho assim.
 */
export function lerValor(texto: string): number | null {
  const limpo = texto
    .replace(/[\s  ]/g, "")
    .replace(/€/g, "")
    .trim();

  if (!limpo) return null;
  if (!/^-?[\d.,]+$/.test(limpo)) return null;

  let normalizado: string;

  if (limpo.includes(",")) {
    normalizado = limpo.replace(/\./g, "").replace(",", ".");
  } else {
    const ponto = limpo.lastIndexOf(".");
    const decimais = ponto === -1 ? -1 : limpo.length - ponto - 1;
    normalizado =
      decimais === 1 || decimais === 2 ? limpo : limpo.replace(/\./g, "");
  }

  const numero = Number(normalizado);
  if (!Number.isFinite(numero)) return null;

  /* Arredonda aos cêntimos aqui, uma vez, para não haver um `1500.0000001` a
     chegar à base e a estragar somas depois. */
  return Math.round(numero * 100) / 100;
}

/**
 * Valida um valor em euros. Devolve a mensagem de erro, ou `undefined`.
 *
 * `vazioVale` para os campos onde não ter valor é uma resposta legítima — o
 * `projetos.valor` por combinar, por exemplo. `null` na base quer dizer "ainda
 * não se combinou", que não é a mesma coisa que zero.
 */
export function validarValor(
  texto: string,
  { vazioVale = false, minimo = 0.01 } = {},
): string | undefined {
  if (!texto.trim()) {
    return vazioVale ? undefined : "Escreve o valor.";
  }

  const valor = lerValor(texto);
  if (valor === null) return "Escreve o valor em euros, por exemplo 1500,50.";
  if (valor < 0) return "O valor não pode ser negativo.";
  if (valor < minimo) return `O valor tem de ser pelo menos ${minimo}.`;
  if (valor > VALOR_MAXIMO) return "Esse valor parece ter um zero a mais.";

  return undefined;
}

/**
 * A regra do valor combinado de um projeto, num sítio só.
 *
 * Vazio é uma resposta legítima e não um erro: um projeto existe muito antes de
 * haver preço, e `null` na base quer dizer "ainda não se combinou" — que não é
 * zero. Existe como função com nome próprio, e não como `validarValor(…, {
 * vazioVale: true })` escrito à mão em cada sítio, porque o formulário da
 * secção Dinheiro e a ação que grava têm de correr exatamente a mesma regra.
 */
export function validarValorCombinado(texto: string): string | undefined {
  return validarValor(texto, { vazioVale: true });
}

export function ePeriodicidade(valor: string): valor is Periodicidade {
  return (PERIODICIDADES as readonly string[]).includes(valor);
}

export type ErrosGasto = Partial<
  Record<"valor" | "data" | "descricao" | "periodicidade", string>
>;

export function validarGasto(dados: {
  valor: string;
  data: string;
  descricao: string;
  periodicidade: string;
}): ErrosGasto {
  const erros: ErrosGasto = {};

  if (!ePeriodicidade(dados.periodicidade))
    erros.periodicidade = "Escolhe de quanto em quanto tempo se paga.";

  const valor = validarValor(dados.valor);
  if (valor) erros.valor = valor;

  if (!dados.data.trim()) erros.data = "Escolhe a data no calendário.";
  else if (!DATA.test(dados.data)) erros.data = "Escolhe a data no calendário.";

  if (!dados.descricao.trim())
    erros.descricao = "Diz do que é o gasto, nem que seja numa palavra.";
  else if (dados.descricao.length > LIMITES.nome)
    erros.descricao = `A descrição não pode passar dos ${LIMITES.nome} caracteres.`;

  return erros;
}

export type ErrosPagamento = Partial<Record<"valor" | "data", string>>;

export function validarPagamento(dados: {
  valor: string;
  data: string;
}): ErrosPagamento {
  const erros: ErrosPagamento = {};

  const valor = validarValor(dados.valor);
  if (valor) erros.valor = valor;

  if (!dados.data.trim() || !DATA.test(dados.data))
    erros.data = "Escolhe a data em que o dinheiro entrou.";

  return erros;
}

export type ErrosReceita = Partial<
  Record<"valor" | "tipo" | "periodicidade" | "desde" | "ate", string>
>;

export function eTipoReceita(valor: string): valor is TipoReceita {
  return (TIPOS_RECEITA as readonly string[]).includes(valor);
}

/**
 * O alojamento e o domínio de um site.
 *
 * O mínimo é zero e não um cêntimo: uma receita a zero é uma coisa que
 * acontece — um cliente em cortesia durante uns meses — e é diferente de não
 * ter receita nenhuma.
 */
export function validarReceita(dados: {
  valor: string;
  tipo: string;
  periodicidade: string;
  desde: string;
  ate: string;
}): ErrosReceita {
  const erros: ErrosReceita = {};

  const valor = validarValor(dados.valor, { minimo: 0 });
  if (valor) erros.valor = valor;

  if (!eTipoReceita(dados.tipo)) erros.tipo = "Escolhe do que é a receita.";

  if (!ePeriodicidade(dados.periodicidade))
    erros.periodicidade = "Escolhe de quanto em quanto tempo é paga.";

  if (!dados.desde.trim() || !DATA.test(dados.desde))
    erros.desde = "Escolhe desde quando é que conta.";

  if (dados.ate.trim()) {
    if (!DATA.test(dados.ate)) erros.ate = "Escolhe a data no calendário.";
    else if (!erros.desde && dados.ate < dados.desde)
      erros.ate = "A data de fim é antes do início — troca as datas.";
  }

  return erros;
}

/* ------------------------------------------------------------------------
   Objetivos
   ------------------------------------------------------------------------ */

export type ErrosObjetivo = Partial<
  Record<"titulo" | "metrica" | "alvo" | "prazo" | "desde", string>
>;

export function eMetrica(valor: string): valor is Metrica {
  return (METRICAS as readonly string[]).includes(valor);
}

export function validarObjetivo(dados: {
  titulo: string;
  metrica: string;
  alvo: string;
  prazo: string;
  desde: string;
}): ErrosObjetivo {
  const erros: ErrosObjetivo = {};

  if (!dados.titulo.trim()) erros.titulo = "Escreve o que queres alcançar.";
  else if (dados.titulo.length > LIMITES.nome)
    erros.titulo = `O objetivo não pode passar dos ${LIMITES.nome} caracteres.`;

  if (!eMetrica(dados.metrica)) erros.metrica = "Escolhe o que se vai contar.";

  /* O mínimo é 1: um objetivo de zero já está cumprido antes de se escrever, e
     dividir por ele para a barra dava infinito. */
  const alvo = validarValor(dados.alvo, { minimo: 1 });
  if (alvo) erros.alvo = alvo === "Escreve o valor." ? "Escreve o alvo." : alvo;

  if (dados.prazo.trim() && !DATA.test(dados.prazo))
    erros.prazo = "Escolhe o prazo no calendário.";

  if (dados.desde.trim()) {
    if (!DATA.test(dados.desde))
      erros.desde = "Escolhe a data no calendário.";
    else if (!erros.prazo && dados.prazo.trim() && dados.prazo < dados.desde)
      erros.prazo = "O prazo é antes do início — troca as datas.";
  }

  return erros;
}

/* ------------------------------------------------------------------------
   A divisão
   ------------------------------------------------------------------------ */

/**
 * Lê uma percentagem escrita por uma pessoa: `15`, `42,5`, `33,33 %`. Pelo
 * `lerValor()`, para a vírgula valer aqui como vale nos euros.
 */
export function lerPercentagem(texto: string): number | null {
  return lerValor(texto.replace(/%/g, ""));
}

/** Quanto as partes podem fugir de 100 por causa dos arredondamentos — três
 *  vezes 33,33 dá 99,99, e isso é "partes iguais", não um erro. */
const FOLGA_DAS_PARTES = 0.05;

export type ErrosDivisao = Partial<Record<"comissao" | "partes", string>>;

export function validarDivisao(dados: {
  comissaoSocio: string;
  comissaoPct: string;
  aMedida: boolean;
  partes: string[];
}): ErrosDivisao {
  const erros: ErrosDivisao = {};

  if (dados.comissaoSocio) {
    const pct = lerPercentagem(dados.comissaoPct);
    if (pct === null || pct <= 0 || pct >= 100)
      erros.comissao = "Escreve a comissão em percentagem, entre 0 e 100 — por exemplo 15.";
  } else if (dados.comissaoPct.trim()) {
    erros.comissao = "Escolhe quem fica com a comissão, ou apaga a percentagem.";
  }

  if (dados.aMedida) {
    const valores = dados.partes.map((p) => (p.trim() ? lerPercentagem(p) : 0));
    if (valores.some((v) => v === null || v < 0 || v > 100))
      erros.partes = "Cada parte é uma percentagem entre 0 e 100.";
    else {
      const soma = valores.reduce<number>((a, b) => a + (b ?? 0), 0);
      if (Math.abs(soma - 100) > FOLGA_DAS_PARTES)
        erros.partes = `As partes têm de somar 100 %. Estão a somar ${String(
          Math.round(soma * 100) / 100,
        ).replace(".", ",")} %.`;
    }
  }

  return erros;
}

export type ErrosLevantamento = Partial<Record<"socio" | "valor" | "data", string>>;

export function validarLevantamento(dados: {
  socio: string;
  valor: string;
  data: string;
}): ErrosLevantamento {
  const erros: ErrosLevantamento = { ...validarPagamento(dados) };
  if (!dados.socio) erros.socio = "Escolhe a quem se pagou.";
  if (erros.data) erros.data = "Escolhe a data em que se pagou.";
  return erros;
}

export type ErrosSaldoDoBanco = Partial<Record<"valor" | "data", string>>;

/**
 * O saldo que se lê no banco. Ao contrário de todos os outros valores do
 * Estúdio, **pode ser zero ou negativo** — uma conta a descoberto existe, e
 * recusá-la obrigava a escrever um número que não é o do banco. E não pode ser
 * de amanhã: é o que se viu, não o que se espera.
 */
export function validarSaldoDoBanco(dados: {
  valor: string;
  data: string;
}): ErrosSaldoDoBanco {
  const erros: ErrosSaldoDoBanco = {};

  const valor = lerValor(dados.valor);
  if (!dados.valor.trim()) erros.valor = "Escreve o saldo que o banco mostra.";
  else if (valor === null)
    erros.valor = "Escreve o valor em euros, por exemplo 1500,50.";
  else if (Math.abs(valor) > VALOR_MAXIMO)
    erros.valor = "Esse valor parece ter um zero a mais.";

  if (!DATA.test(dados.data)) erros.data = "Escolhe o dia em que viste o saldo.";
  else if (dados.data > hojeEmLisboa())
    erros.data = "Tem de ser hoje ou um dia que já passou.";

  return erros;
}

export function validarSocio(nome: string): string | undefined {
  if (!nome.trim()) return "Escreve o nome.";
  if (nome.length > LIMITES.nome)
    return `O nome não pode passar dos ${LIMITES.nome} caracteres.`;
  return undefined;
}

/* --------------------------------------------------------------------------
   As notificações
   -------------------------------------------------------------------------- */

/** O que se guarda de uma subscrição de push. */
export type SubscricaoValida = { endpoint: string; p256dh: string; auth: string };

const BASE64URL = /^[A-Za-z0-9_-]+={0,2}$/;

/**
 * A subscrição que o browser manda ao carregar em "Ativar" (o `toJSON()` de um
 * `PushSubscription`). Vem do cliente, por isso não se confia na forma: o
 * `endpoint` tem de ser `https://` e as chaves só base64url, com tetos de
 * tamanho que nenhum serviço de push real se aproxima.
 */
export function validarSubscricao(valor: unknown): SubscricaoValida | null {
  if (typeof valor !== "object" || valor === null) return null;
  const { endpoint, keys } = valor as { endpoint?: unknown; keys?: unknown };
  if (typeof endpoint !== "string" || endpoint.length > 1000) return null;

  try {
    if (new URL(endpoint).protocol !== "https:") return null;
  } catch {
    return null;
  }

  if (typeof keys !== "object" || keys === null) return null;
  const { p256dh, auth } = keys as { p256dh?: unknown; auth?: unknown };
  for (const chave of [p256dh, auth]) {
    if (typeof chave !== "string" || chave.length > 200 || !BASE64URL.test(chave)) {
      return null;
    }
  }

  return { endpoint, p256dh: p256dh as string, auth: auth as string };
}
