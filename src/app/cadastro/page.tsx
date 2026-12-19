import Link from "next/link";
import { connection } from "next/server";
import { Marca } from "@/components/marca";
import { FormCadastro } from "./form-cadastro";

export default async function Cadastro() {
  await connection();

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Marca grande />
        <div className="cartao p-6">
          <FormCadastro pedeCodigo={Boolean(process.env.CODIGO_CADASTRO)} />
        </div>
        <p className="mt-5 text-center text-sm text-stone-600">
          Já tem conta?{" "}
          <Link href="/login" className="font-semibold text-marca hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </main>
  );
}
