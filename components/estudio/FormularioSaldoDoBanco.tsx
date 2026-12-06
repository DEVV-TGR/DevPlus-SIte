/** docs: docs/07-estudio.md */
"use client";

import { useActionState, useEffect, useRef } from "react";
import { BotaoGuardar } from "@/components/estudio/BotaoGuardar";
import { CAMPO, ETIQUETA } from "@/components/estudio/estilos";
import type { EstadoDinheiro } from "@/lib/estudio/acoes";
import { hojeEmLisboa } from "@/lib/estudio/tipos";

type Acao = (anterior: EstadoDinheiro, form: FormData) => Promise<EstadoDinheiro>;

/**
 * Escrever o saldo que o banco mostra. Limpa depois de gravar, como os
 * formulários da divisão: o valor novo aparece logo por cima, no cartão.
 */
export function FormularioSaldoDoBanco({ acao }: { acao: Acao }) {
  const [estado, submeter] = useActionState<EstadoDinheiro, FormData>(acao, {});
  const form = useRef<HTMLFormElement>(null);
  const erros = estado.erros ?? {};

  useEffect(() => {
    if (estado.ok) form.current?.reset();
  }, [estado.ok]);

  return (
    <form ref={form} action={submeter} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <label htmlFor="banco-valor" className={ETIQUETA}>
            Saldo no banco
          </label>
          <input
            id="banco-valor"
            name="valor"
            inputMode="decimal"
            placeholder="899,67"
            className={`${CAMPO} tabular-nums`}
            aria-invalid={erros.valor ? true : undefined}
          />
          {erros.valor ? (
            <p role="alert" className="mt-1.5 text-sm text-danger">
              {erros.valor}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="banco-data" className={ETIQUETA}>
            Visto a
          </label>
          <input
            id="banco-data"
            name="data"
            type="date"
            defaultValue={hojeEmLisboa()}
            max={hojeEmLisboa()}
            className={CAMPO}
            aria-invalid={erros.data ? true : undefined}
          />
          {erros.data ? (
            <p role="alert" className="mt-1.5 text-sm text-danger">
              {erros.data}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="banco-notas" className={ETIQUETA}>
            Nota <span className="text-muted">(opcional)</span>
          </label>
          <input
            id="banco-notas"
            name="notas"
            placeholder="já com a transferência da Damira…"
            className={CAMPO}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <BotaoGuardar aGuardar="A guardar…">Guardar</BotaoGuardar>
        {estado.ok ? (
          <p role="status" className="text-sm text-accent">
            Guardado
          </p>
        ) : null}
        {estado.erro ? (
          <p role="alert" className="text-sm text-danger">
            {estado.erro}
          </p>
        ) : null}
      </div>
    </form>
  );
}
