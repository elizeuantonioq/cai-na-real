import { priceFormatter } from "../utils/priceHistory";
import { formatDay } from "../utils/purchases";

function PurchaseList({ purchases, onDelete }) {
  if (purchases.length === 0) {
    return (
      <p className="border border-white/10 p-10 text-center font-['DM_Mono'] text-sm text-slate-500">
        NENHUMA COMPRA REGISTRADA AINDA.
      </p>
    );
  }

  return (
    <ul className="border border-white/10">
      {purchases.map((purchase) => (
        <li key={purchase.id} className="border-b border-white/10 last:border-b-0">
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 transition hover:bg-white/10 [&::-webkit-details-marker]:hidden">
              <div className="min-w-0 flex-1">
                <p className="break-words font-bold">{purchase.market}</p>
                <p className="mt-1 font-['DM_Mono'] text-xs text-slate-400">
                  {formatDay(purchase.purchased_on)} · {purchase.items.length}{" "}
                  {purchase.items.length === 1 ? "item" : "itens"}
                </p>
              </div>
              <p className="font-bold text-[#b8f22d]">{priceFormatter.format(purchase.total)}</p>
              <span aria-hidden="true" className="text-slate-400 transition group-open:rotate-180">
                ▾
              </span>
            </summary>

            <div className="border-t border-white/10 bg-[#0d1117] px-5 py-4">
              <ul className="grid gap-3">
                {purchase.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4 text-sm">
                    <div className="min-w-0">
                      <p className="break-words">{item.product}</p>
                      <p className="mt-1 font-['DM_Mono'] text-xs text-slate-400">
                        {item.quantity.toLocaleString("pt-BR")} × {priceFormatter.format(item.unit_price)}
                      </p>
                    </div>
                    <p className="font-bold">{priceFormatter.format(item.total)}</p>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onDelete(purchase)}
                className="mt-4 py-2 text-xs font-bold uppercase tracking-wider text-red-400 transition hover:text-white"
              >
                Apagar compra
              </button>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}

export default PurchaseList;
