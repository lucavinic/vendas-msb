"use client";

import { useRef } from "react";
import { alterarNome, trocarSenha } from "@/app/acoes/conta";
import { Aviso } from "@/components/campos";
import { useFormAcao } from "@/components/use-form-acao";

export function FormNome({ nome }: { nome: string }) {
  const { estado, onSubmit, enviando } = useFormAcao(alterarNome);

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block">
        <span className="rotulo">Nome</span>
        <input name="nome" defaultValue={nome} autoComplete="name" maxLength={60} required className="campo" />
      </label>
      {estado?.erro && <Aviso>{estado.erro}</Aviso>}
      {estado?.ok && <Aviso tipo="ok">{estado.mensagem}</Aviso>}
      <button type="submit" disabled={enviando} className="botao-primario">
        {enviando ? "Salvando..." : "Salvar nome"}
      </button>
    </form>
  );
}

export function FormSenha() {
  const form = useRef<HTMLFormElement>(null);
  const { estado, onSubmit, enviando } = useFormAcao(trocarSenha, () => form.current?.reset());

  return (
    <form ref={form} onSubmit={onSubmit} className="space-y-4">
      <label className="block">
        <span className="rotulo">Senha atual</span>
        <input name="atual" type="password" autoComplete="current-password" required className="campo" />
      </label>
      <label className="block">
        <span className="rotulo">Senha nova</span>
        <input name="nova" type="password" autoComplete="new-password" minLength={8} required className="campo" />
      </label>
      <label className="block">
        <span className="rotulo">Repita a senha nova</span>
        <input name="confirmar" type="password" autoComplete="new-password" required className="campo" />
      </label>
      {estado?.erro && <Aviso>{estado.erro}</Aviso>}
      {estado?.ok && <Aviso tipo="ok">{estado.mensagem}</Aviso>}
      <button type="submit" disabled={enviando} className="botao-primario">
        {enviando ? "Trocando..." : "Trocar senha"}
      </button>
    </form>
  );
}
