import { doublePrecision, index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const usuarios = pgTable("usuarios", {
  id: uuid("id").primaryKey().defaultRandom(),
  nome: text("nome").notNull(),
  login: text("login").notNull().unique(),
  senhaHash: text("senha_hash").notNull(),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});

// dinheiro sempre em centavos; preco_venda é por unidade
export const receitas = pgTable(
  "receitas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    usuarioId: uuid("usuario_id")
      .notNull()
      .references(() => usuarios.id, { onDelete: "cascade" }),
    nome: text("nome").notNull(),
    rendimento: integer("rendimento").notNull(),
    precoVenda: integer("preco_venda"),
    observacao: text("observacao"),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("receitas_usuario_idx").on(t.usuarioId)],
);

// o que foi comprado pra receita; comprado/usado só são preenchidos quando sobrou parte da embalagem
export const itens = pgTable(
  "itens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    receitaId: uuid("receita_id")
      .notNull()
      .references(() => receitas.id, { onDelete: "cascade" }),
    nome: text("nome").notNull(),
    valor: integer("valor").notNull(),
    comprado: doublePrecision("comprado"),
    usado: doublePrecision("usado"),
    medida: text("medida"),
    ordem: integer("ordem").notNull(),
  },
  (t) => [index("itens_receita_idx").on(t.receitaId)],
);

// senhas erradas e cadastros recentes, pra barrar quem fica chutando ou criando conta em massa
export const tentativas = pgTable(
  "tentativas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    chave: text("chave").notNull(),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("tentativas_chave_idx").on(t.chave, t.criadoEm)],
);

export type Usuario = typeof usuarios.$inferSelect;
export type Receita = typeof receitas.$inferSelect;
export type Item = typeof itens.$inferSelect;
