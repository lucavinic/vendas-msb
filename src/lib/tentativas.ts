import "server-only";
import { and, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { tentativas } from "@/db/schema";

const JANELA_MS = 15 * 60 * 1000;
const UM_DIA_MS = 24 * 60 * 60 * 1000;

export const MSG_BLOQUEIO = "Muitas tentativas erradas. Espera 15 minutos e tenta de novo.";

// na Vercel esses cabeçalhos são preenchidos por ela, o cliente não consegue forjar
export async function ipDaRequisicao() {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "sem-ip";
}

// cada par é [chave, máximo de registros nos últimos 15 minutos]
export async function bloqueado(limites: [string, number][]) {
  const desde = new Date(Date.now() - JANELA_MS);
  const contagens = await db
    .select({ chave: tentativas.chave, total: sql<number>`count(*)::int` })
    .from(tentativas)
    .where(
      and(
        inArray(
          tentativas.chave,
          limites.map(([chave]) => chave),
        ),
        gte(tentativas.criadoEm, desde),
      ),
    )
    .groupBy(tentativas.chave);
  return limites.some(([chave, maximo]) => (contagens.find((c) => c.chave === chave)?.total ?? 0) >= maximo);
}

export async function registrarTentativa(chaves: string[]) {
  await db.insert(tentativas).values(chaves.map((chave) => ({ chave })));
  await db.delete(tentativas).where(lt(tentativas.criadoEm, new Date(Date.now() - UM_DIA_MS)));
}

export async function limparTentativas(chave: string) {
  await db.delete(tentativas).where(eq(tentativas.chave, chave));
}
