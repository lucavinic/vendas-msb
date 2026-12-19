const formato = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const formatoPorcento = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 0 });

export function formatarValor(centavos: number) {
  return formato.format(centavos / 100);
}

export function formatarPorcento(fracao: number) {
  return formatoPorcento.format(fracao);
}
