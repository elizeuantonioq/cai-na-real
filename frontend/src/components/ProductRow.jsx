import { ACCENT, PRICE_UP, priceFormatter } from "../utils/priceHistory";
import { formatDay } from "../utils/purchases";
import PriceHistoryChart from "./PriceHistoryChart";

const percentFormatter = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  maximumFractionDigits: 1,
  signDisplay: "always",
});

function PriceChange({ product }) {
  const change = product.change_percentage;

  if (change === 0) {
    return (
      <p className="text-xs text-slate-400">
        {product.times_bought === 1 ? "Só 1 compra" : "Mesmo preço"}
      </p>
    );
  }

  return (
    <p className="font-bold tabular-nums" style={{ color: change < 0 ? ACCENT : PRICE_UP }}>
      <span aria-hidden="true">{change < 0 ? "▼" : "▲"}</span>{" "}
      {percentFormatter.format(change / 100)}
    </p>
  );
}

function ProductRow({ product, version, isExpanded, onToggle }) {
  return (
    <li className="border-b border-white/10 last:border-b-0">
      <button
        type="button"
        onClick={() => onToggle(product.id)}
        aria-expanded={isExpanded}
        className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-5 py-4 text-left transition hover:bg-white/10 sm:grid-cols-[1fr_13rem_7rem_1rem]"
      >
        <div className="col-span-2 min-w-0 sm:col-span-1">
          <p className="break-words font-bold">{product.name}</p>
          <p className="mt-1 break-words font-['DM_Mono'] text-xs text-slate-400">
            Última compra: {formatDay(product.last_purchased_on)} · {product.last_market}
          </p>
        </div>
        <p className="text-sm tabular-nums text-slate-400">
          {product.times_bought > 1 && (
            <>
              {priceFormatter.format(product.first_price)}
              <span aria-hidden="true" className="mx-2">→</span>
              <span className="sr-only"> para </span>
            </>
          )}
          <strong className="text-slate-100">{priceFormatter.format(product.last_price)}</strong>
        </p>
        <PriceChange product={product} />
        <span
          aria-hidden="true"
          className={`hidden text-slate-400 transition sm:block ${isExpanded ? "rotate-180" : ""}`}
        >
          ▾
        </span>
      </button>

      {isExpanded && (
        <div className="px-2 pb-4 sm:px-5">
          {/* A key recarrega o gráfico quando uma compra é salva ou apagada. */}
          <PriceHistoryChart key={version} resource="products" productId={product.id} />
        </div>
      )}
    </li>
  );
}

export default ProductRow;
