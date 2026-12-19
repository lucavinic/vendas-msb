export const MEDIDAS = ["g", "kg", "ml", "L", "un"];

export type DadosItem = {
  nome: string;
  valor: number;
  comprado: number | null;
  usado: number | null;
  medida: string | null;
};

export type DadosReceita = {
  nome: string;
  rendimento: number;
  precoVenda: number | null;
  observacao: string;
  itens: DadosItem[];
};

type ItemCusto = Pick<DadosItem, "valor" | "comprado" | "usado">;

// quando sobrou parte da embalagem, só entra na conta a proporção que foi usada
export function custoDoItem(item: ItemCusto) {
  if (!item.comprado || !item.usado) return item.valor;
  return (item.valor * item.usado) / item.comprado;
}

export function calcular(itens: ItemCusto[], rendimento: number, precoVenda: number | null) {
  const total = itens.reduce((soma, item) => soma + custoDoItem(item), 0);
  const porUnidade = rendimento > 0 ? total / rendimento : null;
  const lucroPorUnidade = porUnidade !== null && precoVenda ? precoVenda - porUnidade : null;

  return {
    total,
    porUnidade,
    lucroPorUnidade,
    lucroTotal: lucroPorUnidade !== null ? lucroPorUnidade * rendimento : null,
    margem: lucroPorUnidade !== null && precoVenda ? lucroPorUnidade / precoVenda : null,
  };
}
