import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="cartao w-full max-w-sm p-6 text-center">
        <h1 className="text-lg font-semibold">Página não encontrada</h1>
        <p className="mt-1 text-sm text-stone-500">Essa receita não existe ou não é da sua conta.</p>
        <Link href="/" className="botao-primario mt-5">
          Voltar pras receitas
        </Link>
      </div>
    </main>
  );
}
