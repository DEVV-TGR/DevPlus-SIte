"use client";
/** docs: docs/04-componentes-e-padroes.md */

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/motion";

/**
 * **O scroll é do browser.** Não há Lenis nem outra biblioteca de scroll suave,
 * e isso é a decisão, não uma lacuna.
 *
 * O site usou o Lenis até dezembro de 2026. Para fazer o seu deslizar, o Lenis
 * põe um ouvinte de `wheel` que **não é passivo** e cancela o scroll do
 * browser: a partir daí cada evento da roda tem de esperar pela thread
 * principal, e a página só anda quando o JavaScript lhe escreve a posição, um
 * frame de cada vez. Num trackpad isso troca a inércia do sistema por uma
 * curva artificial — o "scroll forçado" que se notava, sobretudo nos
 * capítulos pinados, onde o GSAP já ocupa essa mesma thread a cada frame.
 *
 * Sem Lenis, a página rola no **compositor**: a roda e o trackpad movem-na
 * mesmo com a thread principal ocupada. É o que a Preguiça e a Damira
 * (`docs/ROLAGEM-NATIVA.md` de cada uma) concluíram pelo mesmo caminho.
 * A suavidade das animações continua a vir do `scrub` de cada ScrollTrigger,
 * que interpola a animação e não a página — ver docs/04.
 */
export default function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  /*
    As posições de arranque do ScrollTrigger são medidas antes de as imagens
    terem altura. Sem este `refresh`, tudo o que está por baixo de uma imagem
    dispara na posição errada — normalmente cedo de mais, com o bloco a entrar
    fora do ecrã. `load` chega depois de as imagens assentarem.

    **Não ponhas aqui um `ResizeObserver` sobre o `<body>`.** Parece o passo
    seguinte óbvio — apanhar as imagens `lazy` que chegam depois — e congela o
    separador: o `refresh()` mexe no layout, o que volta a disparar o observer,
    que chama `refresh()` outra vez. Medido: o renderer deixa de responder e as
    animações ficam paradas a meio, com valores intermédios escritos no `style`.
    O ScrollTrigger já ouve o `resize` da janela sozinho; para as imagens, o
    `load` chega.
  */
  /*
    **E a ordem conta.** O ScrollTrigger remede os triggers pela ordem em que
    foram criados, e cada pin empurra tudo o que está por baixo dele. Ao cruzar
    768px, 1024px ou 1280px, o `gsap.matchMedia` do processo e do acordeão da
    `/servicos` recria os pins deles — e passam para o fim da
    lista, depois dos serviços, que não são recriados. Os serviços mediam-se
    então sem o pin de cima e ficavam com um início antigo: a 874px, depois de
    vir de 1366px, o capítulo inteiro era um ecrã vazio. O `sort()` repõe a ordem da página antes de medir; as duas
    frames deixam assentar todos os `matchMedia` primeiro.
  */
  useEffect(() => {
    const refrescar = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    let frame = 0;
    const media = [
      window.matchMedia("(min-width: 768px)"),
      window.matchMedia("(min-width: 1024px)"),
      window.matchMedia("(min-width: 1280px)"),
    ];
    const afterLayout = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(refrescar);
      });
    };
    if (document.readyState === "complete") afterLayout();
    else window.addEventListener("load", afterLayout, { once: true });
    media.forEach((query) => query.addEventListener("change", afterLayout));
    return () => {
      window.removeEventListener("load", afterLayout);
      media.forEach((query) =>
        query.removeEventListener("change", afterLayout),
      );
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return <>{children}</>;
}
