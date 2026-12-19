import { Topo } from "@/components/topo";
import { usuarioAtual } from "@/lib/dal";

export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  const usuario = await usuarioAtual();

  return (
    <div className="min-h-dvh">
      <Topo nome={usuario.nome} />
      <main className="mx-auto max-w-5xl px-4 py-6 pb-16 sm:py-8">{children}</main>
    </div>
  );
}
