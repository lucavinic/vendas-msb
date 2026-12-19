import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL não definida");
  process.exit(1);
}

const sql = postgres(url, { max: 1, onnotice: () => {} });

await migrate(drizzle(sql), { migrationsFolder: "drizzle" });
console.log("migrations ok");

await sql.end();
