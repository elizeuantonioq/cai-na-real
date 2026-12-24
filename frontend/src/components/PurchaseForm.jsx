import { useState } from "react";
import { createPurchase } from "../services/purchases";
import { priceFormatter } from "../utils/priceHistory";
import { itemTotal, parseDecimal, purchaseTotal, today } from "../utils/purchases";

const EMPTY_ITEM = { product: "", quantity: "1", unitPrice: "" };

const labelClass = "font-['DM_Mono'] text-[11px] uppercase tracking-wider text-slate-400";
const inputClass =
  "mt-2 w-full border border-white/15 bg-[#111722] px-3 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#b8f22d]";

function PurchaseForm({ onSaved }) {
  const [market, setMarket] = useState("");
  const [purchasedOn, setPurchasedOn] = useState(today);
  const [items, setItems] = useState([EMPTY_ITEM]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [wasSaved, setWasSaved] = useState(false);

  function changeItem(index, field, value) {
    setItems((current) =>
      current.map((item, position) =>
        position === index ? { ...item, [field]: value } : item,
      ),
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    setWasSaved(false);

    try {
      await createPurchase({
        market,
        purchased_on: purchasedOn,
        items: items.map((item) => ({
          product: item.product,
          quantity: parseDecimal(item.quantity),
          unit_price: parseDecimal(item.unitPrice),
        })),
      });
      setMarket("");
      setItems([EMPTY_ITEM]);
      setWasSaved(true);
      onSaved();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border border-white/10 bg-[#0d1117] p-5">
      <h3 className="text-lg font-bold">Registrar compra</h3>

      {/* Travado enquanto salva, para nada digitado nesse meio-tempo se perder. */}
      <fieldset disabled={isSaving} className="min-w-0">
        <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_12rem]">
          <label>
            <span className={labelClass}>Mercado</span>
            <input
              value={market}
              onChange={(event) => setMarket(event.target.value)}
              required
              maxLength={150}
              className={inputClass}
            />
          </label>
          <label>
            <span className={labelClass}>Data da compra</span>
            <input
              type="date"
              value={purchasedOn}
              onChange={(event) => setPurchasedOn(event.target.value)}
              required
              max={today()}
              className={`${inputClass} [color-scheme:dark]`}
            />
          </label>
        </div>

        <div className="mt-6 grid gap-4 border-t border-white/10 pt-5 sm:gap-2">
          {items.map((item, index) => {
            // No computador, o nome das colunas aparece só na primeira linha.
            const itemLabel = `${labelClass} ${index > 0 ? "sm:sr-only" : ""}`;

            return (
              <div
                key={index}
                role="group"
                aria-label={`Item ${index + 1}`}
                className="grid grid-cols-2 items-end gap-3 border-b border-white/10 pb-4 sm:grid-cols-[1fr_6rem_8rem_7rem_2.75rem] sm:border-0 sm:pb-0"
              >
                <label className="col-span-2 sm:col-span-1">
                  <span className={itemLabel}>Produto</span>
                  <input
                    value={item.product}
                    onChange={(event) => changeItem(index, "product", event.target.value)}
                    required
                    maxLength={200}
                    autoFocus={index > 0}
                    className={inputClass}
                  />
                </label>
                <label>
                  <span className={itemLabel}>Qtd. ou kg</span>
                  <input
                    value={item.quantity}
                    onChange={(event) => changeItem(index, "quantity", event.target.value)}
                    required
                    inputMode="decimal"
                    className={inputClass}
                  />
                </label>
                <label>
                  <span className={itemLabel}>Preço un./kg</span>
                  <input
                    value={item.unitPrice}
                    onChange={(event) => changeItem(index, "unitPrice", event.target.value)}
                    required
                    inputMode="decimal"
                    placeholder="0,00"
                    className={inputClass}
                  />
                </label>
                <p className="py-3 text-sm font-bold sm:text-right">
                  {priceFormatter.format(itemTotal(item))}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setItems((current) => current.filter((_, position) => position !== index))
                  }
                  disabled={items.length === 1}
                  aria-label={`Remover item ${index + 1}`}
                  className="h-11 w-11 justify-self-end text-slate-400 transition hover:text-white disabled:invisible"
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setItems((current) => [...current, EMPTY_ITEM])}
          className="mt-4 py-2 text-xs font-bold uppercase tracking-wider text-[#b8f22d] transition hover:text-white"
        >
          + Adicionar item
        </button>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <p className="text-sm text-slate-400">
            Total{" "}
            <strong className="ml-2 text-xl text-[#b8f22d]">
              {priceFormatter.format(purchaseTotal(items))}
            </strong>
          </p>
          <button
            type="submit"
            className="bg-[#b8f22d] px-5 py-4 text-xs font-extrabold uppercase tracking-wider text-[#0a0d12] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Salvando..." : "Salvar compra"}
          </button>
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="mt-4 whitespace-pre-line text-sm text-red-400">{error}</p>
      )}
      <p role="status" className="text-sm text-[#b8f22d]">
        {wasSaved && <span className="mt-4 block">Compra salva.</span>}
      </p>
    </form>
  );
}

export default PurchaseForm;
