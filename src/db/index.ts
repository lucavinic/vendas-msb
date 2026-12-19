import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalParaDb = globalThis as unknown as { conexao?: postgres.Sql };

const conexao =
  globalParaDb.conexao ??
  postgres(process.env.DATABASE_URL ?? "", { prepare: false, max: Number(process.env.DB_MAX_CONEXOES) || 5 });

if (process.env.NODE_ENV !== "production") globalParaDb.conexao = conexao;

export const db = drizzle(conexao, { schema });
