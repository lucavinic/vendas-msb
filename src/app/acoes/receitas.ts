"use server";

import { and, count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { itens, receitas } from "@/db/schema";
import { MEDIDAS, type DadosItem, type DadosReceita } from "@/lib/custos";
import { usuarioAtual } from "@/lib/dal";
import { uuidValido, type EstadoForm } from "@/lib/form";

const MAX_RECEITAS = 500;
const MAX_ITENS = 60;
const MAX_CENTAVOS = 100_000_000;

function inteiroEntre(valor: unknown, minimo: number, maximo: number): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor >= minimo && valor <= maximo;
}

function quantidade(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isFinite(valor) && valor > 0 && valor <= 1_000_000;
}

// o que chega do navegador não é confiável, então confere tipo e limite de cada campo
function validar(dados: DadosReceita): string | null {
  if (!dados || typeof dados.nome !== "string" || typeof dados.observacao !== "string" || !Array.isArray(dados.itens)) {
    return "Não deu pra ler a receita. Recarrega a página e tenta de novo.";
  }
  const nome = dados.nome.trim();
  if (!nome) return "Dê um nome pra receita.";
  if (nome.length > 80) return "O nome da receita ficou grande demais.";
  if (!inteiroEntre(dados.rendimento, 1, 100_000)) return "Informe quantas unidades a receita rende.";
  if (dados.precoVenda !== null && !inteiroEntre(dados.precoVenda, 1, MAX_CENTAVOS)) {
    return "O preço de venda não é válido.";
  }
  if (dados.observacao.length > 1000) return "A observação ficou grande demais.";
  if (!dados.itens.length) return "Adicione pelo menos um item que foi comprado.";
  if (dados.itens.length > MAX_ITENS) return `Cada receita aceita até ${MAX_ITENS} itens.`;

  for (const item of dados.itens) {
    if (!item || typeof item.nome !== "string" || !item.nome.trim()) return "Todo item precisa de um nome.";
    const rotulo = item.nome.trim();
    if (rotulo.length > 80) return "Tem item com o nome grande demais.";
    if (!inteiroEntre(item.valor, 1, MAX_CENTAVOS)) return `Informe quanto pagou em "${rotulo}".`;

    const usouParte = item.comprado !== null || item.usado !== null;
    if (usouParte && (!quantidade(item.comprado) || !quantidade(item.usado))) {
      return `Em "${rotulo}", preencha quanto comprou e quanto usou.`;
    }
    if (item.medida !== null && !MEDIDAS.includes(item.medida)) return `A medida de "${rotulo}" não é válida.`;
  }
  return null;
}

function linhaDoItem(receitaId: string, item: DadosItem, ordem: number) {
  const usouParte = item.comprado !== null && item.usado !== null;
  return {
    receitaId,
    nome: item.nome.trim(),
    valor: item.valor,
    comprado: usouParte ? item.comprado : null,
    usado: usouParte ? item.usado : null,
    medida: usouParte ? item.medida : null,
    ordem,
  };
}

export async function salvarReceita(id: string | null, dados: DadosReceita): Promise<EstadoForm> {
  const usuario = await usuarioAtual();
  const erro = validar(dados);
  if (erro) return { erro };
  if (id !== null && (typeof id !== "string" || !uuidValido(id))) return { erro: "Receita não encontrada." };

  const campos = {
    nome: dados.nome.trim(),
    rendimento: dados.rendimento,
    precoVenda: dados.precoVenda,
    observacao: dados.observacao.trim() || null,
  };

  const resultado = await db.transaction(async (tx) => {
    let receitaId = id;
    if (receitaId) {
      const [atualizada] = await tx
        .update(receitas)
        .set({ ...campos, atualizadoEm: new Date() })
        .where(and(eq(receitas.id, receitaId), eq(receitas.usuarioId, usuario.id)))
        .returning({ id: receitas.id });
      if (!atualizada) return "Receita não encontrada.";
      await tx.delete(itens).where(eq(itens.receitaId, receitaId));
    } else {
      const [{ total }] = await tx.select({ total: count() }).from(receitas).where(eq(receitas.usuarioId, usuario.id));
      if (total >= MAX_RECEITAS) return `Cada conta guarda até ${MAX_RECEITAS} receitas.`;
      const [nova] = await tx
        .insert(receitas)
        .values({ ...campos, usuarioId: usuario.id })
        .returning({ id: receitas.id });
      receitaId = nova.id;
    }

    const destino = receitaId;
    await tx.insert(itens).values(dados.itens.map((item, ordem) => linhaDoItem(destino, item, ordem)));
    return null;
  });
  if (resultado) return { erro: resultado };

  revalidatePath("/");
  redirect("/");
}

export async function excluirReceita(id: string): Promise<EstadoForm> {
  const usuario = await usuarioAtual();
  if (typeof id !== "string" || !uuidValido(id)) return { erro: "Receita não encontrada." };

  await db.delete(receitas).where(and(eq(receitas.id, id), eq(receitas.usuarioId, usuario.id)));
  revalidatePath("/");
  redirect("/");
}
