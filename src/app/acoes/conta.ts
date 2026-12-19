"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { usuarios } from "@/db/schema";
import { usuarioAtual } from "@/lib/dal";
import { texto, type EstadoForm } from "@/lib/form";
import { criarSessao } from "@/lib/sessao";
import { bloqueado, limparTentativas, MSG_BLOQUEIO, registrarTentativa } from "@/lib/tentativas";

export async function alterarNome(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const usuario = await usuarioAtual();
  const nome = texto(form, "nome").slice(0, 60);
  if (!nome) return { erro: "Informe seu nome." };

  await db.update(usuarios).set({ nome }).where(eq(usuarios.id, usuario.id));
  revalidatePath("/", "layout");
  return { ok: true, mensagem: "Nome atualizado." };
}

export async function trocarSenha(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const usuario = await usuarioAtual();
  const atual = String(form.get("atual") ?? "");
  const nova = String(form.get("nova") ?? "");
  const confirmar = String(form.get("confirmar") ?? "");

  if (!atual) return { erro: "Informe a senha atual." };
  if (nova.length < 8 || nova.length > 200) return { erro: "A senha nova precisa de pelo menos 8 caracteres." };
  if (nova !== confirmar) return { erro: "A confirmação não bate com a senha nova." };

  const chave = `senha:${usuario.id}`;
  if (await bloqueado([[chave, 10]])) return { erro: MSG_BLOQUEIO };

  const [conta] = await db.select({ senhaHash: usuarios.senhaHash }).from(usuarios).where(eq(usuarios.id, usuario.id));
  if (!(await bcrypt.compare(atual.slice(0, 200), conta.senhaHash))) {
    await registrarTentativa([chave]);
    return { erro: "A senha atual está incorreta." };
  }

  const senhaHash = await bcrypt.hash(nova, 10);
  await db.update(usuarios).set({ senhaHash }).where(eq(usuarios.id, usuario.id));
  await limparTentativas(chave);
  // a troca derruba as sessões antigas; este aparelho continua logado com uma nova
  await criarSessao({ id: usuario.id, senhaHash });
  return { ok: true, mensagem: "Senha trocada. Os outros aparelhos vão precisar entrar de novo." };
}
