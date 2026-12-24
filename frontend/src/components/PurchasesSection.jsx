import { useCallback, useEffect, useState } from "react";
import { deletePurchase, fetchPurchases } from "../services/purchases";
import { formatDay } from "../utils/purchases";
import PurchaseForm from "./PurchaseForm";
import PurchaseList from "./PurchaseList";

function PurchasesSection({ onChange }) {
  const [purchases, setPurchases] = useState(null);
  const [error, setError] = useState("");

  const loadPurchases = useCallback(
    () =>
      fetchPurchases()
        .then((results) => {
          setPurchases(results);
          setError("");
        })
        .catch((loadError) => setError(loadError.message)),
    [],
  );

  useEffect(() => {
    loadPurchases();
  }, [loadPurchases]);

  function refresh() {
    onChange();
    return loadPurchases();
  }

  async function handleDelete(purchase) {
    const day = formatDay(purchase.purchased_on);
    if (!window.confirm(`Apagar a compra de ${day} em ${purchase.market}?`)) return;

    try {
      await deletePurchase(purchase.id);
      await refresh();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <section id="compras" className="mx-auto max-w-7xl px-5 py-14">
      <div className="border-b border-white/10 pb-6">
        <p className="font-['DM_Mono'] text-xs uppercase tracking-[0.18em] text-[#b8f22d]">
          // suas compras
        </p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Minhas compras</h2>
      </div>

      <div className="mt-5 grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
        <PurchaseForm onSaved={refresh} />

        <div className="min-w-0">
          <h3 className="mb-4 text-lg font-bold">Compras registradas</h3>
          {error && <p role="alert" className="mb-4 text-sm text-red-400">{error}</p>}
          {!purchases && !error && (
            <p className="text-sm text-slate-400">Carregando compras...</p>
          )}
          {purchases && <PurchaseList purchases={purchases} onDelete={handleDelete} />}
        </div>
      </div>
    </section>
  );
}

export default PurchasesSection;
