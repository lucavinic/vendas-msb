import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { itens, receitas, usuarios, type Item, type Receita } from "@/db/schema";
import { COOKIE_SESSAO, lerToken, versaoDaSenha } from "./sessao";

export type UsuarioLogado = { id: string; nome: string; login: string };
export type ReceitaCompleta = Receita & { itens: Item[] };

export const usuarioAtual = cache(async (): Promise<UsuarioLogado> => {
  const sessao = await lerToken((await cookies()).get(COOKIE_SESSAO)?.value);
  if (!sessao) redirect("/login");

  const [usuario] = await db
    .select({ id: usuarios.id, nome: usuarios.nome, login: usuarios.login, senhaHash: usuarios.senhaHash })
    .from(usuarios)
    .where(eq(usuarios.id, sessao.uid));

  // conta que não existe mais, ou senha trocada depois do login: a sessão não vale mais
  if (!usuario || sessao.versao !== (await versaoDaSenha(usuario.senhaHash))) redirect("/sair");
  return { id: usuario.id, nome: usuario.nome, login: usuario.login };
});

export async function listarReceitas(usuarioId: string): Promise<ReceitaCompleta[]> {
  const lista = await db.select().from(receitas).where(eq(receitas.usuarioId, usuarioId));
  if (!lista.length) return [];

  const todos = await db
    .select()
    .from(itens)
    .where(
      inArray(
        itens.receitaId,
        lista.map((r) => r.id),
      ),
    )
    .orderBy(asc(itens.ordem));

  return lista
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
    .map((r) => ({ ...r, itens: todos.filter((i) => i.receitaId === r.id) }));
}

export async function buscarReceita(usuarioId: string, id: string): Promise<ReceitaCompleta | null> {
  const [receita] = await db
    .select()
    .from(receitas)
    .where(and(eq(receitas.id, id), eq(receitas.usuarioId, usuarioId)));
  if (!receita) return null;

  const lista = await db.select().from(itens).where(eq(itens.receitaId, id)).orderBy(asc(itens.ordem));
  return { ...receita, itens: lista };
}
