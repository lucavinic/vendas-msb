import { Cabecalho } from "@/components/cabecalho";
import { FormReceita } from "@/components/form-receita";

export default function NovaReceita() {
  return (
    <>
      <Cabecalho titulo="Nova receita" subtitulo="Diga o que comprou e quantas unidades rendeu" />
      <FormReceita />
    </>
  );
}
