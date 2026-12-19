import { notFound } from "next/navigation";
import { Cabecalho } from "@/components/cabecalho";
import { FormReceita } from "@/components/form-receita";
import { buscarReceita, usuarioAtual } from "@/lib/dal";
import { uuidValido } from "@/lib/form";

export default async function EditarReceita({ params }: PageProps<"/receitas/[id]">) {
  const { id } = await params;
  const usuario = await usuarioAtual();
  const receita = uuidValido(id) ? await buscarReceita(usuario.id, id) : null;
  if (!receita) notFound();

  return (
    <>
      <Cabecalho titulo={receita.nome} subtitulo="Mude o que precisar e salve; a conta refaz sozinha" />
      <FormReceita
        inicial={{
          id: receita.id,
          nome: receita.nome,
          rendimento: receita.rendimento,
          precoVenda: receita.precoVenda,
          observacao: receita.observacao,
          itens: receita.itens.map(({ nome, valor, comprado, usado, medida }) => ({ nome, valor, comprado, usado, medida })),
        }}
      />
    </>
  );
}
