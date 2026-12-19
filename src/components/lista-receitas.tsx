"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatarValor } from "@/lib/dinheiro";

type Resumo = {
  id: string;
  nome: string;
  rendimento: number;
  precoVenda: number | null;
  total: number;
  porUnidade: number | null;
  lucroPorUnidade: number | null;
};

function semAcento(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

export function ListaReceitas({ receitas }: { receitas: Resumo[] }) {
  const [busca, setBusca] = useState("");
  const termo = semAcento(busca.trim());
  const visiveis = termo ? receitas.filter((r) => semAcento(r.nome).includes(termo)) : receitas;

  return (
    <>
      {receitas.length > 6 && (
        <label className="relative mb-4 block">
          <Search size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Procurar receita"
            aria-label="Procurar receita"
            className="campo pl-10"
          />
        </label>
      )}

      {visiveis.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visiveis.map((r) => (
            <li key={r.id}>
              <Link
                href={`/receitas/${r.id}`}
                className="cartao flex h-full flex-col transition hover:border-marca/40 hover:shadow-md"
              >
                <h2 className="font-semibold break-words">{r.nome}</h2>
                <p className="mt-4 text-xs font-medium tracking-wide text-stone-500 uppercase">Custo por unidade</p>
                <p className="text-2xl font-bold tabular-nums">{formatarValor(r.porUnidade ?? 0)}</p>
                <p className="mt-1 text-sm text-stone-500">
                  Gastou {formatarValor(r.total)} · rende {r.rendimento} {r.rendimento === 1 ? "unidade" : "unidades"}
                </p>
                {r.precoVenda !== null && r.lucroPorUnidade !== null && (
                  <p className="mt-auto pt-4 text-sm">
                    <span className="block border-t border-stone-100 pt-3 text-stone-600">
                      Vende a {formatarValor(r.precoVenda)} ·{" "}
                      <span className={`font-semibold ${r.lucroPorUnidade >= 0 ? "text-positivo" : "text-negativo"}`}>
                        {r.lucroPorUnidade >= 0 ? "lucro" : "prejuízo"} de {formatarValor(Math.abs(r.lucroPorUnidade))}
                      </span>{" "}
                      por unidade
                    </span>
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="cartao text-center text-sm text-stone-500">Nenhuma receita com esse nome.</p>
      )}
    </>
  );
}
