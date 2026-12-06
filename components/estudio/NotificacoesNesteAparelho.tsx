/** docs: docs/07-estudio.md */
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  ativarNotificacoes,
  desativarNotificacoes,
  enviarNotificacaoDeTeste,
} from "@/lib/estudio/acoes";

/**
 * Ligar e desligar as notificações da manhã **neste** aparelho. Ver "As
 * notificações" no docs/07.
 *
 * O estado só se descobre no browser — se há service worker, se a permissão
 * foi dada, se já há subscrição —, por isso começa em "a ver" e decide no
 * `useEffect`. Cada estado diz o passo seguinte (regra 2 do docs/07): o pior
 * que este cartão podia fazer era mostrar um "Ativar" que não faz nada.
 */

type Estado =
  | "a-ver"
  | "por-configurar"
  | "iphone-fora-da-app"
  | "sem-suporte"
  | "bloqueadas"
  | "desligadas"
  | "ligadas";

/** O endereço do service worker e o âmbito. Vive na raiz para poder ter o
 *  âmbito `/estudio` — ver `public/estudio-sw.js`. */
const SERVICE_WORKER = "/estudio-sw.js";
const AMBITO = "/estudio";

/* A chave pública VAPID vem em base64url; o `subscribe()` quer os bytes. */
function paraBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const base64 = (base64url + "=".repeat((4 - (base64url.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const texto = atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(texto.length));
  for (let i = 0; i < texto.length; i++) bytes[i] = texto.charCodeAt(i);
  return bytes;
}

async function registo() {
  return navigator.serviceWorker.register(SERVICE_WORKER, {
    scope: AMBITO,
    updateViaCache: "none",
  });
}

export function NotificacoesNesteAparelho({
  chavePublica,
}: {
  chavePublica: string | null;
}) {
  const [estado, setEstado] = useState<Estado>("a-ver");
  const [ocupado, setOcupado] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;

    async function ver(): Promise<Estado> {
      if (!chavePublica) return "por-configurar";

      const suporta =
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window;
      if (!suporta) {
        const iphone = /iPhone|iPad/.test(navigator.userAgent);
        const instalada = window.matchMedia("(display-mode: standalone)").matches;
        return iphone && !instalada ? "iphone-fora-da-app" : "sem-suporte";
      }

      if (Notification.permission === "denied") return "bloqueadas";

      const subscricao = await (await registo()).pushManager.getSubscription();
      if (!subscricao) return "desligadas";

      /* O browser lembra-se da subscrição, mas a base pode tê-la esquecido —
         a sessão deste aparelho foi terminada, ou o serviço de push disse que
         ela tinha morrido. Sem isto, o cartão dizia "Ligadas" e a manhã não
         trazia nada. Voltar a gravá-la é seguro: só passa com sessão aberta. */
      const resposta = await ativarNotificacoes(subscricao.toJSON());
      return resposta.ok ? "ligadas" : "desligadas";
    }

    ver()
      .then((e) => {
        if (!cancelado) setEstado(e);
      })
      .catch((erro: unknown) => {
        console.error("[estudio] notificações:", erro);
        if (!cancelado) setEstado("sem-suporte");
      });

    return () => {
      cancelado = true;
    };
  }, [chavePublica]);

  /* A permissão pede-se aqui dentro, no clique: o iPhone recusa um pedido que
     não venha de um toque. */
  async function ativar() {
    if (!chavePublica) return;
    setOcupado(true);
    setMensagem(null);
    try {
      const permissao = await Notification.requestPermission();
      if (permissao !== "granted") {
        setEstado(permissao === "denied" ? "bloqueadas" : "desligadas");
        return;
      }
      const subscricao = await (await registo()).pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: paraBytes(chavePublica),
      });
      const resposta = await ativarNotificacoes(subscricao.toJSON());
      if (resposta.ok) {
        setEstado("ligadas");
      } else {
        await subscricao.unsubscribe();
        setMensagem(resposta.erro ?? "Não deu para ativar.");
      }
    } catch (erro) {
      console.error("[estudio] notificações:", erro);
      setMensagem("Não deu para ativar neste aparelho. Tenta outra vez daqui a pouco.");
    } finally {
      setOcupado(false);
    }
  }

  async function desativar() {
    setOcupado(true);
    setMensagem(null);
    try {
      const subscricao = await (await registo()).pushManager.getSubscription();
      if (subscricao) {
        await desativarNotificacoes(subscricao.endpoint);
        await subscricao.unsubscribe();
      }
      setEstado("desligadas");
    } catch (erro) {
      console.error("[estudio] notificações:", erro);
      setMensagem("Não deu para desativar. Tenta outra vez daqui a pouco.");
    } finally {
      setOcupado(false);
    }
  }

  async function testar() {
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await enviarNotificacaoDeTeste();
      setMensagem(
        resposta.ok
          ? "Enviada. Deve chegar daqui a uns segundos."
          : (resposta.erro ?? "Não deu para enviar."),
      );
    } finally {
      setOcupado(false);
    }
  }

  const frase: Record<Exclude<Estado, "desligadas" | "ligadas">, string> = {
    "a-ver": "A ver se este aparelho recebe notificações…",
    "por-configurar":
      "As notificações ainda não estão configuradas. Faltam as chaves no ambiente da Vercel.",
    "iphone-fora-da-app":
      "No iPhone, as notificações só funcionam com o Estúdio no ecrã principal: no Safari, carrega em Partilhar › Adicionar ao ecrã principal, e abre-o a partir daí.",
    "sem-suporte": "Este browser não deixa receber notificações.",
    bloqueadas:
      "Bloqueaste as notificações neste aparelho. Volta a ligá-las nas definições do telemóvel (no iPhone: Definições › Notificações › Estúdio) e recarrega esta página.",
  };

  return (
    <div className="space-y-3">
      {estado === "desligadas" ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-muted">Desligadas neste aparelho.</p>
          <Button type="button" onClick={ativar} disabled={ocupado}>
            {ocupado ? "A ativar…" : "Ativar"}
          </Button>
        </div>
      ) : estado === "ligadas" ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm">Ligadas neste aparelho.</p>
          <Button type="button" variant="outline" onClick={testar} disabled={ocupado}>
            Enviar uma de teste
          </Button>
          <Button type="button" variant="ghost" onClick={desativar} disabled={ocupado}>
            Desativar
          </Button>
        </div>
      ) : (
        <p className="text-sm text-muted">{frase[estado]}</p>
      )}
      {mensagem ? (
        <p role="status" className="text-sm text-muted">
          {mensagem}
        </p>
      ) : null}
    </div>
  );
}
