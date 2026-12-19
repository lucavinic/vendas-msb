"use client";

import { useActionState, useTransition, type FormEvent } from "react";
import type { EstadoForm } from "@/lib/form";

type Acao = (estado: EstadoForm, form: FormData) => Promise<EstadoForm>;

// dispara a action manualmente pra o React não limpar o form quando volta com erro
export function useFormAcao(acao: Acao, aoConcluir?: () => void) {
  const [estado, despachar, enviando] = useActionState(async (anterior: EstadoForm, form: FormData) => {
    const resultado = await acao(anterior, form);
    if (resultado?.ok) aoConcluir?.();
    return resultado;
  }, undefined);
  const [, iniciar] = useTransition();

  function onSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    iniciar(() => despachar(dados));
  }

  return { estado, onSubmit, enviando };
}
