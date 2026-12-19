import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

export const COOKIE_SESSAO = "sessao";
const TRINTA_DIAS = 30 * 24 * 60 * 60 * 1000;

// versao muda quando a senha muda, e aí as sessões antigas daquela conta caem
export type Sessao = { uid: string; versao: string };

// sem SESSION_SECRET, assina com a string de conexão do banco, que já é secreta
function chave() {
  const segredo = process.env.SESSION_SECRET || process.env.DATABASE_URL;
  if (!segredo) throw new Error("defina SESSION_SECRET ou DATABASE_URL");
  return new TextEncoder().encode(segredo);
}

export async function versaoDaSenha(senhaHash: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(senhaHash));
  return Buffer.from(digest).toString("base64url").slice(0, 16);
}

export async function lerToken(token: string | undefined): Promise<Sessao | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, chave(), { algorithms: ["HS256"] });
    if (typeof payload.uid !== "string" || typeof payload.versao !== "string") return null;
    return { uid: payload.uid, versao: payload.versao };
  } catch {
    return null;
  }
}

export async function criarSessao(usuario: { id: string; senhaHash: string }) {
  const expira = new Date(Date.now() + TRINTA_DIAS);
  const sessao: Sessao = { uid: usuario.id, versao: await versaoDaSenha(usuario.senhaHash) };
  const token = await new SignJWT(sessao)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expira)
    .sign(chave());

  const loja = await cookies();
  loja.set(COOKIE_SESSAO, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expira,
  });
}

export async function encerrarSessao() {
  (await cookies()).delete(COOKIE_SESSAO);
}
