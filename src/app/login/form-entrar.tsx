"use client";

import { entrar } from "@/app/acoes/auth";
import { Aviso } from "@/components/campos";
import { useFormAcao } from "@/components/use-form-acao";

export function FormEntrar() {
  const { estado, onSubmit, enviando } = useFormAcao(entrar);

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block">
        <span className="rotulo">Usuário</span>
        <input name="login" autoComplete="username" autoCapitalize="none" required className="campo" />
      </label>
      <label className="block">
        <span className="rotulo">Senha</span>
        <input name="senha" type="password" autoComplete="current-password" required className="campo" />
      </label>
      {estado?.erro && <Aviso>{estado.erro}</Aviso>}
      <button type="submit" disabled={enviando} className="botao-primario w-full py-3">
        {enviando ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
