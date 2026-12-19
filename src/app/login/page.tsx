import Link from "next/link";
import { Marca } from "@/components/marca";
import { FormEntrar } from "./form-entrar";

export default function Login() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Marca grande />
        <div className="cartao p-6">
          <FormEntrar />
        </div>
        <p className="mt-5 text-center text-sm text-stone-600">
          Ainda não tem conta?{" "}
          <Link href="/cadastro" className="font-semibold text-marca hover:underline">
            Criar conta
          </Link>
        </p>
      </div>
    </main>
  );
}
