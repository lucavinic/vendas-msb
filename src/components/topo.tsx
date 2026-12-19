import { LogOut } from "lucide-react";
import Link from "next/link";
import { sair } from "@/app/acoes/auth";
import { Marca } from "./marca";

export function Topo({ nome }: { nome: string }) {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/">
          <Marca />
        </Link>
        <div className="flex items-center gap-1">
          <Link
            href="/conta"
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
            title="Minha conta"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-sm font-semibold">
              {nome.slice(0, 1).toUpperCase()}
            </span>
            <span className="hidden max-w-40 truncate sm:block">{nome}</span>
          </Link>
          <form action={sair}>
            <button className="rounded-lg p-2 text-stone-500 hover:bg-stone-100" aria-label="Sair" title="Sair">
              <LogOut size={18} />
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
