"use client";

import { cadastrar } from "@/app/acoes/auth";
import { Aviso } from "@/components/campos";
import { useFormAcao } from "@/components/use-form-acao";

export function FormCadastro({ pedeCodigo }: { pedeCodigo: boolean }) {
  const { estado, onSubmit, enviando } = useFormAcao(cadastrar);

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block">
        <span className="rotulo">Seu nome</span>
        <input name="nome" autoComplete="name" maxLength={60} required className="campo" />
      </label>
      <label className="block">
        <span className="rotulo">Usuário</span>
        <input name="login" autoComplete="username" autoCapitalize="none" maxLength={60} required className="campo" />
        <span className="mt-1.5 block text-xs text-stone-500">
          É o que você digita pra entrar. Sem espaço nem acento; pode ser seu e-mail.
        </span>
      </label>
      <label className="block">
        <span className="rotulo">Senha</span>
        <input name="senha" type="password" autoComplete="new-password" minLength={8} required className="campo" />
        <span className="mt-1.5 block text-xs text-stone-500">Pelo menos 8 caracteres.</span>
      </label>
      <label className="block">
        <span className="rotulo">Repita a senha</span>
        <input name="confirmar" type="password" autoComplete="new-password" required className="campo" />
      </label>
      {pedeCodigo && (
        <label className="block">
          <span className="rotulo">Código de convite</span>
          <input name="codigo" autoComplete="off" required className="campo" />
        </label>
      )}
      {estado?.erro && <Aviso>{estado.erro}</Aviso>}
      <button type="submit" disabled={enviando} className="botao-primario w-full py-3">
        {enviando ? "Criando..." : "Criar conta"}
      </button>
    </form>
  );
}
