# Vendas MSB

Pra quem faz bolo, empada, biscoito e afins pra vender: cadastra a receita, o que comprou pra ela, quanto pagou e quantas unidades rendeu. O sistema mostra quanto custou cada unidade.

## O que dá pra fazer

- Cadastrar receitas com a lista do que foi comprado e o valor de cada item.
- Informar quantas unidades a receita rendeu e ver o **custo de cada unidade** na hora, enquanto digita.
- Marcar que um item não foi usado inteiro (comprou 1 kg de farinha, usou 300 g): só a parte usada entra na conta.
- Opcional: colocar por quanto vende cada unidade e ver o lucro por unidade e vendendo tudo.
- Editar e excluir receitas, procurar pelo nome.

## Acessos

Cada pessoa cria a própria conta (nome, usuário e senha) na tela de cadastro e só enxerga as receitas dela.

Se não quiser cadastro aberto pra qualquer um, defina a variável `CODIGO_CADASTRO`: a tela de cadastro passa a pedir esse código de convite.

Não tem "esqueci minha senha". Quem está logado troca a senha em **Minha conta**; quem esqueceu precisa que o hash seja trocado direto no banco.

## Segurança

- Toda ação confere no servidor quem está logado e se a receita é daquela conta.
- Login: 10 senhas erradas na mesma conta (ou 30 na mesma rede) bloqueiam por 15 minutos. Cadastro: no máximo 5 contas novas por rede a cada 15 minutos.
- Senha guardada com bcrypt, mínimo de 8 caracteres. Trocar a senha derruba as sessões abertas em outros aparelhos.
- Nenhum segredo fica no repositório: string do banco e chaves vêm de variáveis de ambiente (`.env` local, painel da Vercel em produção).

## Stack

Next.js 16 (App Router + Server Actions), Postgres com Drizzle, Tailwind 4. Sessão em cookie assinado (JWT) e senha com bcrypt.

## Rodando local

Precisa de Node 22+ e Docker.

```bash
docker run -d --name vendas-msb-db -e POSTGRES_USER=vendas -e POSTGRES_PASSWORD=vendas -e POSTGRES_DB=vendas -p 127.0.0.1:5435:5432 postgres:17-alpine
cp .env.example .env
npm install
npm run db:setup
npm run dev
```

O `db:setup` roda as migrations. Depois é só abrir o site e criar uma conta.

Mudou o schema (`src/db/schema.ts`)? Gera a migration com `npm run db:generate`.

## Deploy grátis (Vercel + Neon)

A Vercel hospeda o app e o Neon o Postgres, os dois no plano gratuito. O `vercel.json` já define o comando de build e a região das funções (São Paulo, `gru1`).

1. Em [vercel.com](https://vercel.com), entrar com o GitHub e importar o repositório `vendas-msb`. Se o primeiro deploy falhar por falta de banco, tudo bem.
2. No projeto: **Storage → Create Database → Neon**, região São Paulo, prefixo `DATABASE`, e conectar ao projeto. Isso cria `DATABASE_URL` e `DATABASE_URL_UNPOOLED`.
3. Opcional, em **Settings → Environment Variables**: `SESSION_SECRET` (texto longo e aleatório; sem ela a sessão é assinada com a `DATABASE_URL`) e `CODIGO_CADASTRO`.
4. **Deployments → Redeploy**. O build (`vercel-build`) roda as migrations.
5. Abrir o site e criar a primeira conta.
