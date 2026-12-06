/** docs: docs/07-estudio.md */
import { sendNotification, WebPushError } from "web-push";
import { cobrancasPorReceber, recorrentes } from "@/lib/estudio/dados";
import {
  aindaEsteMes,
  textoDoAviso,
  type AparelhoComAvisos,
  type Aviso,
} from "@/lib/estudio/tipos";
import { site } from "@/lib/site";

/**
 * O envio das notificações do Estúdio. Ver "As notificações" no docs/07.
 *
 * Só código de servidor importa isto — leva a chave privada VAPID, como o
 * `dados.ts` leva a ligação à base.
 */

/** A `tag` de todas as notificações da manhã: a de amanhã substitui a de hoje
 *  no telemóvel, em vez de se acumularem. */
const TAG = "estudio-pagamentos";

/** Sem as duas chaves não há envio. O cartão das Sessões e a rota da manhã
 *  perguntam isto antes de prometerem alguma coisa. */
export function notificacoesConfiguradas(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY,
  );
}

/**
 * Manda o aviso a cada aparelho. Um que falhe não impede os outros.
 *
 * Os que respondem **404 ou 410** deixaram de existir — a app foi apagada, ou
 * as notificações desligadas nas definições — e voltam em `mortos`, para quem
 * chama os apagar. Qualquer outro erro fica no registo da Vercel e o aparelho
 * fica: pode ser só o serviço de push em baixo nessa manhã.
 *
 * As chaves leem-se aqui e não no topo do módulo, para o build não precisar
 * delas.
 */
export async function enviarAviso(
  aparelhos: AparelhoComAvisos[],
  aviso: Aviso,
): Promise<{ enviadas: number; mortos: string[] }> {
  const vapidDetails = {
    subject: `mailto:${site.email}`,
    publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "",
    privateKey: process.env.VAPID_PRIVATE_KEY ?? "",
  };
  const conteudo = JSON.stringify({
    titulo: aviso.titulo,
    corpo: aviso.corpo,
    url: "/estudio",
    tag: TAG,
  });

  const resultados = await Promise.allSettled(
    aparelhos.map((a) =>
      sendNotification(
        { endpoint: a.endpoint, keys: { p256dh: a.p256dh, auth: a.auth } },
        conteudo,
        /* Um dia: uma notificação de pagamentos que chega amanhã já é a de
           ontem, e a de amanhã vem a caminho. */
        { vapidDetails, TTL: 60 * 60 * 24 },
      ),
    ),
  );

  let enviadas = 0;
  const mortos: string[] = [];

  resultados.forEach((r, i) => {
    if (r.status === "fulfilled") {
      enviadas += 1;
      return;
    }
    const erro = r.reason;
    if (erro instanceof WebPushError && (erro.statusCode === 404 || erro.statusCode === 410)) {
      mortos.push(aparelhos[i].endpoint);
      return;
    }
    console.error(
      `[estudio] não deu para enviar a notificação a ${aparelhos[i].aparelho ?? "um aparelho"}:`,
      erro,
    );
  });

  return { enviadas, mortos };
}

/**
 * O aviso desta manhã: o "ainda este mês" até hoje, a mesma lista que o resumo
 * mostra. `null` quando não há nada para tratar.
 */
export async function avisoDeHoje(hoje: string): Promise<Aviso | null> {
  const [repetem, cobrancas] = await Promise.all([
    recorrentes(),
    cobrancasPorReceber(hoje),
  ]);
  return textoDoAviso(aindaEsteMes(repetem, cobrancas, hoje), hoje);
}
