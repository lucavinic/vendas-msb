"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { usuarios } from "@/db/schema";
import { loginValido, texto, type EstadoForm } from "@/lib/form";
import { criarSessao, encerrarSessao } from "@/lib/sessao";
import { bloqueado, ipDaRequisicao, limparTentativas, MSG_BLOQUEIO, registrarTentativa } from "@/lib/tentativas";

// hash de uma senha aleatória descartada: quando o usuário não existe, o bcrypt roda igual
// e o tempo de resposta não entrega quais usuários estão cadastrados
const HASH_FALSO = "$2b$10$hhF0GDsn6E6pTILLq8Bfk.o0xdCYuCIfWsiDhqhRCwq5gY7hbvHni";

export async function entrar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const login = texto(form, "login").toLowerCase().slice(0, 60);
  const senha = form.get("senha");
  if (!login || typeof senha !== "string" || !senha) return { erro: "Preencha usuário e senha." };

  // por conta: 10 erros em 15 min; por aparelho/rede: 30
  const chaveConta = `login:${login}`;
  const chaveIp = `ip:${await ipDaRequisicao()}`;
  if (
    await bloqueado([
      [chaveConta, 10],
      [chaveIp, 30],
    ])
  ) {
    return { erro: MSG_BLOQUEIO };
  }

  const [usuario] = await db.select().from(usuarios).where(eq(usuarios.login, login));
  const senhaCerta = await bcrypt.compare(senha.slice(0, 200), usuario?.senhaHash ?? HASH_FALSO);
  if (!usuario || !senhaCerta) {
    await registrarTentativa([chaveConta, chaveIp]);
    return { erro: "Usuário ou senha incorretos." };
  }

  await limparTentativas(chaveConta);
  await criarSessao(usuario);
  redirect("/");
}

export async function cadastrar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const nome = texto(form, "nome").slice(0, 60);
  const login = texto(form, "login").toLowerCase();
  const senha = String(form.get("senha") ?? "");
  const confirmar = String(form.get("confirmar") ?? "");

  if (!nome) return { erro: "Informe seu nome." };
  if (!loginValido(login)) {
    return { erro: "O usuário precisa ter de 3 a 60 caracteres, sem espaço nem acento (pode ser seu e-mail)." };
  }
  if (senha.length < 8 || senha.length > 200) return { erro: "A senha precisa de pelo menos 8 caracteres." };
  if (senha !== confirmar) return { erro: "A confirmação não bate com a senha." };

  // no máximo 5 contas novas (ou códigos errados) por aparelho/rede a cada 15 min
  const chaveIp = `cadastro:${await ipDaRequisicao()}`;
  if (await bloqueado([[chaveIp, 5]])) {
    return { erro: "Muitos cadastros seguidos por aqui. Espera 15 minutos e tenta de novo." };
  }

  const codigo = process.env.CODIGO_CADASTRO;
  if (codigo && texto(form, "codigo") !== codigo) {
    await registrarTentativa([chaveIp]);
    return { erro: "Código de convite incorreto." };
  }

  const senhaHash = await bcrypt.hash(senha, 10);
  const [novo] = await db
    .insert(usuarios)
    .values({ nome, login, senhaHash })
    .onConflictDoNothing()
    .returning({ id: usuarios.id });
  if (!novo) return { erro: "Esse usuário já está em uso. Escolhe outro." };

  await registrarTentativa([chaveIp]);
  await criarSessao({ id: novo.id, senhaHash });
  redirect("/");
}

export async function sair() {
  await encerrarSessao();
  redirect("/login");
}
