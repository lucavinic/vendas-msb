"use client";

import { Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { excluirReceita, salvarReceita } from "@/app/acoes/receitas";
import { calcular, custoDoItem, MEDIDAS, type DadosItem } from "@/lib/custos";
import { formatarPorcento, formatarValor } from "@/lib/dinheiro";
import { Aviso, CampoValor } from "./campos";

type ItemForm = {
  chave: number;
  nome: string;
  valor: number;
  usouParte: boolean;
  comprado: string;
  usado: string;
  medida: string;
};

type Inicial = {
  id: string;
  nome: string;
  rendimento: number;
  precoVenda: number | null;
  observacao: string | null;
  itens: DadosItem[];
};

function numero(texto: string) {
  const limpo = texto.trim().replace(",", ".");
  const n = Number(limpo);
  return limpo && Number.isFinite(n) && n > 0 ? n : null;
}

function emTexto(n: number | null) {
  return n === null ? "" : String(n).replace(".", ",");
}

function itemVazio(chave: number): ItemForm {
  return { chave, nome: "", valor: 0, usouParte: false, comprado: "", usado: "", medida: "g" };
}

export function FormReceita({ inicial }: { inicial?: Inicial }) {
  const [nome, setNome] = useState(inicial?.nome ?? "");
  const [rendimento, setRendimento] = useState(inicial ? String(inicial.rendimento) : "");
  const [precoVenda, setPrecoVenda] = useState(inicial?.precoVenda ?? 0);
  const [observacao, setObservacao] = useState(inicial?.observacao ?? "");
  const [itens, setItens] = useState<ItemForm[]>(() =>
    inicial
      ? inicial.itens.map((item, chave) => ({
          chave,
          nome: item.nome,
          valor: item.valor,
          usouParte: item.comprado !== null && item.usado !== null,
          comprado: emTexto(item.comprado),
          usado: emTexto(item.usado),
          medida: item.medida ?? "g",
        }))
      : [itemVazio(0)],
  );
  const proximaChave = useRef(itens.length);
  const [erro, setErro] = useState("");
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [enviando, iniciar] = useTransition();

  const unidades = Number(rendimento) || 0;
  const paraConta = itens.map((item) => ({
    valor: item.valor,
    comprado: item.usouParte ? numero(item.comprado) : null,
    usado: item.usouParte ? numero(item.usado) : null,
  }));
  const resumo = calcular(paraConta, unidades, precoVenda || null);

  function mudarItem(chave: number, mudanca: Partial<ItemForm>) {
    setItens((lista) => lista.map((item) => (item.chave === chave ? { ...item, ...mudanca } : item)));
  }

  function adicionarItem() {
    const chave = proximaChave.current++;
    setItens((lista) => [...lista, itemVazio(chave)]);
  }

  function removerItem(chave: number) {
    setItens((lista) => (lista.length > 1 ? lista.filter((item) => item.chave !== chave) : [itemVazio(chave)]));
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro("");

    // linha em branco no fim da lista não conta como item
    const preenchidos = itens.filter((item) => item.nome.trim() || item.valor);
    const dados = {
      nome,
      rendimento: Number(rendimento),
      precoVenda: precoVenda || null,
      observacao,
      itens: preenchidos.map((item) => ({
        nome: item.nome,
        valor: item.valor,
        comprado: item.usouParte ? (numero(item.comprado) ?? 0) : null,
        usado: item.usouParte ? (numero(item.usado) ?? 0) : null,
        medida: item.usouParte ? item.medida : null,
      })),
    };

    iniciar(async () => {
      const resultado = await salvarReceita(inicial?.id ?? null, dados);
      if (resultado?.erro) setErro(resultado.erro);
    });
  }

  function excluir() {
    if (!inicial) return;
    iniciar(async () => {
      const resultado = await excluirReceita(inicial.id);
      if (resultado?.erro) setErro(resultado.erro);
    });
  }

  return (
    <form onSubmit={enviar} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <div className="space-y-6">
        <section className="cartao space-y-4">
          <label className="block">
            <span className="rotulo">Nome da receita</span>
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              maxLength={80}
              placeholder="Ex.: bolo de chocolate"
              required
              className="campo"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="rotulo">Rendeu quantas unidades?</span>
              <input
                value={rendimento}
                onChange={(e) => setRendimento(e.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                placeholder="Ex.: 12"
                required
                className="campo tabular-nums"
              />
            </label>
            <CampoValor rotulo="Vende cada unidade por (opcional)" valor={precoVenda} aoMudar={setPrecoVenda} />
          </div>
        </section>

        <section className="cartao">
          <h2 className="font-semibold">O que comprou</h2>
          <p className="mt-1 text-sm text-stone-500">Cada coisa comprada pra essa receita e quanto pagou.</p>

          <ul className="mt-4 space-y-3">
            {itens.map((item, indice) => (
              <li key={item.chave} className="rounded-xl border border-stone-200 p-3">
                <div className="flex flex-wrap items-end gap-2">
                  <label className="block min-w-0 basis-full sm:flex-1 sm:basis-0">
                    <span className="rotulo">Item {indice + 1}</span>
                    <input
                      value={item.nome}
                      onChange={(e) => mudarItem(item.chave, { nome: e.target.value })}
                      maxLength={80}
                      placeholder="Ex.: farinha de trigo"
                      className="campo"
                    />
                  </label>
                  <div className="min-w-0 flex-1 sm:w-36 sm:flex-none">
                    <CampoValor rotulo="Pagou" valor={item.valor} aoMudar={(valor) => mudarItem(item.chave, { valor })} />
                  </div>
                  <button
                    type="button"
                    onClick={() => removerItem(item.chave)}
                    aria-label={`Remover item ${indice + 1}`}
                    title="Remover item"
                    className="mb-1 rounded-lg p-2 text-stone-400 hover:bg-stone-100 hover:text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-stone-600">
                  <input
                    type="checkbox"
                    checked={item.usouParte}
                    onChange={(e) => mudarItem(item.chave, { usouParte: e.target.checked })}
                    className="h-4 w-4 accent-marca"
                  />
                  Não usei tudo nessa receita
                </label>

                {item.usouParte && (
                  <>
                    <div className="mt-3 grid grid-cols-[1fr_1fr_5.5rem] gap-2">
                      <label className="block">
                        <span className="rotulo">Comprei</span>
                        <input
                          value={item.comprado}
                          onChange={(e) => mudarItem(item.chave, { comprado: e.target.value })}
                          inputMode="decimal"
                          placeholder="1000"
                          className="campo tabular-nums"
                        />
                      </label>
                      <label className="block">
                        <span className="rotulo">Usei</span>
                        <input
                          value={item.usado}
                          onChange={(e) => mudarItem(item.chave, { usado: e.target.value })}
                          inputMode="decimal"
                          placeholder="300"
                          className="campo tabular-nums"
                        />
                      </label>
                      <label className="block">
                        <span className="rotulo">Medida</span>
                        <select
                          value={item.medida}
                          onChange={(e) => mudarItem(item.chave, { medida: e.target.value })}
                          className="campo px-2"
                        >
                          {MEDIDAS.map((medida) => (
                            <option key={medida}>{medida}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <p className="mt-2 text-sm text-stone-500">
                      Entra na conta:{" "}
                      <strong className="text-stone-800 tabular-nums">
                        {formatarValor(custoDoItem(paraConta[indice]))}
                      </strong>
                    </p>
                  </>
                )}
              </li>
            ))}
          </ul>

          <button type="button" onClick={adicionarItem} className="botao-secundario mt-4 w-full sm:w-auto">
            <Plus size={18} /> Adicionar item
          </button>
        </section>

        <section className="cartao">
          <label className="block">
            <span className="rotulo">Observação (opcional)</span>
            <textarea
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="Ex.: rende mais se usar a forma grande"
              className="campo resize-y"
            />
          </label>
        </section>
      </div>

      <aside className="cartao space-y-4 lg:sticky lg:top-20">
        <h2 className="font-semibold">Resumo</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-stone-500">Total gasto</dt>
            <dd className="font-medium tabular-nums">{formatarValor(resumo.total)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-stone-500">Rende</dt>
            <dd className="font-medium tabular-nums">
              {unidades ? `${unidades} ${unidades === 1 ? "unidade" : "unidades"}` : "—"}
            </dd>
          </div>
        </dl>

        <div className="rounded-xl bg-marca/8 p-4">
          <p className="text-xs font-medium tracking-wide text-marca uppercase">Custo de cada unidade</p>
          <p className="mt-1 text-3xl font-bold tabular-nums">
            {resumo.porUnidade === null ? "—" : formatarValor(resumo.porUnidade)}
          </p>
        </div>

        {resumo.lucroPorUnidade !== null && resumo.lucroTotal !== null && resumo.margem !== null && (
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-stone-500">{resumo.lucroPorUnidade >= 0 ? "Lucro" : "Prejuízo"} por unidade</dt>
              <dd className={`font-semibold tabular-nums ${resumo.lucroPorUnidade >= 0 ? "text-positivo" : "text-negativo"}`}>
                {formatarValor(Math.abs(resumo.lucroPorUnidade))}
              </dd>
            </div>
            {resumo.margem >= 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-stone-500">Fica pra você</dt>
                <dd className="font-medium tabular-nums">{formatarPorcento(resumo.margem)} do preço</dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-stone-500">Vendendo tudo</dt>
              <dd className={`font-semibold tabular-nums ${resumo.lucroTotal >= 0 ? "text-positivo" : "text-negativo"}`}>
                {resumo.lucroTotal < 0 && "−"}
                {formatarValor(Math.abs(resumo.lucroTotal))}
              </dd>
            </div>
          </dl>
        )}

        {erro && <Aviso>{erro}</Aviso>}

        <div className="space-y-2">
          <button type="submit" disabled={enviando} className="botao-primario w-full py-3">
            {enviando ? "Salvando..." : "Salvar receita"}
          </button>
          <Link href="/" className="botao-secundario w-full">
            Cancelar
          </Link>
        </div>

        {inicial &&
          (confirmandoExclusao ? (
            <div className="space-y-2 border-t border-stone-100 pt-4">
              <p className="text-sm text-stone-600">Excluir essa receita? Não dá pra desfazer.</p>
              <div className="flex gap-2">
                <button type="button" onClick={excluir} disabled={enviando} className="botao-perigo flex-1">
                  Sim, excluir
                </button>
                <button type="button" onClick={() => setConfirmandoExclusao(false)} className="botao-secundario flex-1">
                  Não
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmandoExclusao(true)}
              className="w-full border-t border-stone-100 pt-4 text-sm font-medium text-red-600 hover:underline"
            >
              Excluir receita
            </button>
          ))}
      </aside>
    </form>
  );
}
