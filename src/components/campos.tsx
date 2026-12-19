"use client";

import { formatarValor } from "@/lib/dinheiro";

export function CampoValor({
  rotulo,
  valor,
  aoMudar,
}: {
  rotulo: string;
  valor: number;
  aoMudar: (centavos: number) => void;
}) {
  return (
    <label className="block">
      <span className="rotulo">{rotulo}</span>
      <input
        inputMode="numeric"
        placeholder="R$ 0,00"
        value={valor ? formatarValor(valor) : ""}
        onChange={(e) => aoMudar(Number(e.target.value.replace(/\D/g, "").slice(0, 9) || 0))}
        className="campo tabular-nums"
      />
    </label>
  );
}

export function Aviso({ tipo = "erro", children }: { tipo?: "erro" | "ok"; children: React.ReactNode }) {
  return (
    <p
      role={tipo === "erro" ? "alert" : "status"}
      className={`rounded-xl px-3 py-2 text-sm ${
        tipo === "erro" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"
      }`}
    >
      {children}
    </p>
  );
}
