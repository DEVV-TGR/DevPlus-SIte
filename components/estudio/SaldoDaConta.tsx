/** docs: docs/07-estudio.md */
import { Bloco, Numero, TopoDoBloco } from "@/components/estudio/Bloco";
import { FormularioSaldoDoBanco } from "@/components/estudio/FormularioSaldoDoBanco";
import { registarSaldoDoBanco } from "@/lib/estudio/acoes";
import { saldoDaConta, ultimoSaldoDoBanco } from "@/lib/estudio/dados";
import {
  compararComOBanco,
  formatarData,
  formatarEuros,
  hojeEmLisboa,
} from "@/lib/estudio/tipos";
import { cn } from "@/lib/utils";

/**
 * "Na conta agora": quanto deve estar na conta do estúdio, e de quem é.
 *
 * Pedido do Tomás a 2026-12-06 — só o Gonçalo tem acesso ao banco, e toda a
 * gente devia ver o que lá está. O número é **calculado** a partir do que está
 * registado; o saldo que o Gonçalo escreve põe-se ao lado, na data em que ele o
 * viu, e a diferença diz o que falta registar. Um número escrito à mão sozinho
 * ficava desatualizado no dia seguinte e não explicava nada.
 *
 * Vive na cabeça das Finanças, por cima dos números do mês, porque é a primeira
 * pergunta: os do mês dizem como está a correr, este diz o que temos.
 */
export async function SaldoDaConta() {
  const hoje = hojeEmLisboa();
  const [agora, banco] = await Promise.all([
    saldoDaConta(hoje),
    ultimoSaldoDoBanco(),
  ]);

  /* Os registos no dia do banco, e não os de hoje: o que se registou depois de
     o Gonçalo olhar para a conta não estava lá quando ele olhou. */
  const nesseDia =
    banco === null
      ? null
      : banco.data === hoje
        ? agora
        : await saldoDaConta(banco.data);
  const comparacao =
    banco && nesseDia ? compararComOBanco(nesseDia.naConta, banco.valor) : null;

  return (
    <Bloco aria-labelledby="na-conta" className="mt-6">
      <TopoDoBloco
        id="na-conta"
        icone="financas"
        titulo="Na conta agora"
        sub="Tudo o que entrou, menos tudo o que saiu e o que já se pagou a cada um. Pelo que está registado no Estúdio."
      />

      <div className="grid gap-5 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <Numero
          grande
          rotulo="Deve estar na conta"
          valor={formatarEuros(agora.naConta)}
          tom={agora.naConta < 0 ? "mau" : undefined}
        />
        <Numero
          rotulo="Por dividir"
          valor={formatarEuros(agora.porDividir)}
          nota="Dos projetos, ainda por pagar a cada um. Divide-se quando o projeto é entregue."
        />
        <Numero
          rotulo="Fundo das mensalidades"
          valor={formatarEuros(agora.fundo)}
          tom={agora.fundo < 0 ? "mau" : undefined}
          nota="Alojamentos e domínios, menos os custos do estúdio. É daqui que se paga a Vercel."
        />
      </div>

      {banco && comparacao && nesseDia ? (
        <div className="rounded-lg bg-surface-2/60 px-4 py-3 text-sm">
          <p>
            No banco a {formatarData(banco.data)}:{" "}
            <span className="font-medium tabular-nums">
              {formatarEuros(banco.valor)}
            </span>
            <span className="text-muted">
              {" "}
              · pelos registos nesse dia{" "}
              <span className="tabular-nums">
                {formatarEuros(nesseDia.naConta)}
              </span>
              {banco.porQuem ? ` · escrito por ${banco.porQuem}` : ""}
            </span>
          </p>
          <p
            className={cn(
              "mt-1 font-medium",
              comparacao.bate ? "text-accent" : "text-primary",
            )}
          >
            {comparacao.bate
              ? "Bate certo com o banco."
              : comparacao.diferenca > 0
                ? `O banco tem mais ${formatarEuros(comparacao.diferenca)} do que os registos: falta registar uma entrada, ou um gasto que não saiu desta conta.`
                : `O banco tem menos ${formatarEuros(-comparacao.diferenca)} do que os registos: falta registar uma saída.`}
          </p>
          {banco.notas ? (
            <p className="mt-1 text-xs text-muted">{banco.notas}</p>
          ) : null}
        </div>
      ) : null}

      {/* Um `details` nativo, como o apagar das fichas: escrever o saldo do
          banco é coisa de uma pessoa, de vez em quando, e não tem de ocupar a
          cabeça de três páginas para toda a gente. */}
      <details className="group text-sm">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-muted underline-offset-4 hover:text-ink hover:underline [&::-webkit-details-marker]:hidden">
          {banco ? "Atualizar com o banco" : "Acertar com o banco"}
          <span
            aria-hidden
            className="inline-block transition-transform group-open:rotate-90"
          >
            ›
          </span>
        </summary>
        <div className="mt-4">
          <p className="mb-4 max-w-2xl text-muted">
            Escreve o saldo que o banco mostra, e o dia em que o viste. O Estúdio
            põe-no ao lado do que está registado nesse dia e diz se falta alguma
            coisa.
          </p>
          <FormularioSaldoDoBanco acao={registarSaldoDoBanco} />
        </div>
      </details>
    </Bloco>
  );
}
