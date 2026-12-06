/** docs: docs/07-estudio.md */
import { consulta, consultaUma } from "@/lib/estudio/db";
import { listarAparelhosComAvisos } from "@/lib/estudio/dados";
import {
  avisoDeHoje,
  enviarAviso,
  notificacoesConfiguradas,
} from "@/lib/estudio/notificacoes";
import { iguaisEmTempoConstante } from "@/lib/estudio/sessao";
import { hojeEmLisboa } from "@/lib/estudio/tipos";

/**
 * A notificação da manhã. Quem chama isto é a tarefa agendada da Vercel
 * (`crons` em `vercel.json`), uma vez por dia. Ver "As notificações" no
 * docs/07.
 *
 * **Só com o `CRON_SECRET`.** A Vercel manda-o em `Authorization: Bearer …`.
 * Sem segredo configurado, recusa sempre — como o `ESTUDIO_LOGINS` vazio, uma
 * variável esquecida não pode deixar a rota aberta a quem quiser disparar
 * notificações.
 *
 * **Uma vez por dia, mesmo que a chamem duas.** O dia marca-se em
 * `notificacoes_envios` antes de enviar; a segunda chamada encontra-o e sai.
 * Um dia sem nada para tratar não se marca, e não se envia nada.
 */
export async function GET(pedido: Request) {
  const segredo = process.env.CRON_SECRET;
  const recebido = pedido.headers.get("authorization") ?? "";
  if (!segredo || !iguaisEmTempoConstante(recebido, `Bearer ${segredo}`)) {
    return Response.json({ erro: "não autorizado" }, { status: 401 });
  }

  if (!notificacoesConfiguradas()) {
    console.error("[estudio] notificações: faltam as chaves VAPID no ambiente.");
    return Response.json({ erro: "faltam as chaves VAPID" }, { status: 503 });
  }

  const hoje = hojeEmLisboa();
  const aviso = await avisoDeHoje(hoje);
  if (!aviso) {
    return Response.json({ enviado: false, motivo: "nada para hoje" });
  }

  /* Sem ninguém a quem enviar, o dia não se marca: quem ativar mais logo
     recebe a de amanhã, e a rota não fica a dizer que enviou para zero. */
  const aparelhos = await listarAparelhosComAvisos();
  if (aparelhos.length === 0) {
    return Response.json({ enviado: false, motivo: "nenhum aparelho ligado" });
  }

  const marcado = await consultaUma<{ dia: string }>(
    `insert into notificacoes_envios (dia) values ($1)
     on conflict (dia) do nothing
     returning dia`,
    [hoje],
  );
  if (!marcado) {
    return Response.json({ enviado: false, motivo: "já enviado hoje" });
  }

  const { enviadas, mortos } = await enviarAviso(aparelhos, aviso);

  if (mortos.length > 0) {
    await consulta(
      `delete from notificacoes_aparelhos where endpoint = any($1::text[])`,
      [mortos],
    );
  }
  await consulta(`update notificacoes_envios set quantas = $2 where dia = $1`, [
    hoje,
    enviadas,
  ]);

  return Response.json({ enviado: true, enviadas, apagados: mortos.length });
}
