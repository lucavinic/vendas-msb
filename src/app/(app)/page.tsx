import { CakeSlice, Plus } from "lucide-react";
import Link from "next/link";
import { Cabecalho } from "@/components/cabecalho";
import { ListaReceitas } from "@/components/lista-receitas";
import { calcular } from "@/lib/custos";
import { listarReceitas, usuarioAtual } from "@/lib/dal";

export default async function Inicio() {
  const usuario = await usuarioAtual();
  const receitas = await listarReceitas(usuario.id);

  const resumos = receitas.map((r) => ({
    id: r.id,
    nome: r.nome,
    rendimento: r.rendimento,
    precoVenda: r.precoVenda,
    ...calcular(r.itens, r.rendimento, r.precoVenda),
  }));

  return (
    <>
      <Cabecalho titulo="Receitas" subtitulo="O que você gastou em cada uma e quanto sai cada unidade">
        <Link href="/receitas/nova" className="botao-primario">
          <Plus size={18} /> Nova receita
        </Link>
      </Cabecalho>

      {resumos.length ? (
        <ListaReceitas receitas={resumos} />
      ) : (
        <div className="cartao flex flex-col items-center px-6 py-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-marca/10 text-marca">
            <CakeSlice size={28} />
          </span>
          <h2 className="mt-4 text-lg font-semibold">Nenhuma receita ainda</h2>
          <p className="mt-1 max-w-sm text-sm text-stone-500">
            Cadastre a primeira: diga o que comprou, quanto pagou e quantas unidades rendeu. A conta do custo de cada
            unidade sai na hora.
          </p>
          <Link href="/receitas/nova" className="botao-primario mt-6">
            <Plus size={18} /> Cadastrar receita
          </Link>
        </div>
      )}
    </>
  );
}
