import { Cabecalho } from "@/components/cabecalho";
import { usuarioAtual } from "@/lib/dal";
import { FormNome, FormSenha } from "./forms";

export default async function Conta() {
  const usuario = await usuarioAtual();

  return (
    <>
      <Cabecalho titulo="Minha conta" subtitulo={`Você entra com o usuário ${usuario.login}`} />
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <section className="cartao">
          <h2 className="mb-4 font-semibold">Seu nome</h2>
          <FormNome nome={usuario.nome} />
        </section>
        <section className="cartao">
          <h2 className="mb-4 font-semibold">Trocar senha</h2>
          <FormSenha />
        </section>
      </div>
    </>
  );
}
