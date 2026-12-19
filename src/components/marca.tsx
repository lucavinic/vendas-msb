import { CakeSlice } from "lucide-react";

export function Marca({ grande }: { grande?: boolean }) {
  if (grande) {
    return (
      <div className="mb-8 flex flex-col items-center text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-marca text-white shadow-lg shadow-marca/25">
          <CakeSlice size={28} />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">Vendas MSB</h1>
        <p className="mt-1 text-sm text-stone-500">Quanto custa cada unidade do que você faz</p>
      </div>
    );
  }

  return (
    <span className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-marca text-white">
        <CakeSlice size={19} />
      </span>
      <span className="text-[17px] font-bold tracking-tight">Vendas MSB</span>
    </span>
  );
}
