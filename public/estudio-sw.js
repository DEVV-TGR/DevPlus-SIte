// docs: docs/07-estudio.md
//
// O service worker do Estúdio. Faz duas coisas e nada mais: mostra a
// notificação da manhã quando ela chega, e ao tocar-lhe abre o Estúdio.
//
// Sem cache e sem modo offline, de propósito: o Estúdio mostra dinheiro, e uma
// página guardada de ontem a dizer o que falta cobrar era pior do que página
// nenhuma. Vive na raiz para poder ter o âmbito `/estudio`; quem o regista é o
// `components/estudio/NotificacoesNesteAparelho.tsx`.
//
// O que chega no push é o que a `lib/estudio/notificacoes.ts` manda:
// `{ titulo, corpo, url, tag }`.

self.addEventListener("push", (event) => {
  if (!event.data) return;

  let aviso;
  try {
    aviso = event.data.json();
  } catch {
    return;
  }

  event.waitUntil(
    self.registration.showNotification(aviso.titulo, {
      body: aviso.corpo,
      icon: "/estudio/icone-192.png",
      badge: "/estudio/icone-192.png",
      // A de amanhã substitui a de hoje, em vez de se acumularem.
      tag: aviso.tag,
      renotify: true,
      data: { url: aviso.url || "/estudio" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/estudio";

  event.waitUntil(
    (async () => {
      const janelas = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      const aberta = janelas.find((j) => new URL(j.url).pathname.startsWith("/estudio"));
      if (aberta) {
        await aberta.focus();
        // O `navigate()` recusa numa janela que este service worker não
        // controla; nesse caso fica a janela focada, que já é o Estúdio.
        try {
          await aberta.navigate(url);
        } catch {}
        return;
      }
      await self.clients.openWindow(url);
    })(),
  );
});
