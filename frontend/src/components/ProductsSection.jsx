import { useEffect, useState } from "react";
import { fetchProducts } from "../services/products";
import ProductRow from "./ProductRow";

// `version` muda a cada compra salva ou apagada, e a lista é buscada de novo.
function ProductsSection({ version }) {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    let active = true;

    fetchProducts()
      .then((results) => {
        if (!active) return;
        setProducts(results);
        setError("");
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar os produtos.");
      });

    return () => {
      active = false;
    };
  }, [version]);

  return (
    <section id="produtos" className="mx-auto max-w-7xl px-5 pb-14">
      <div className="border-b border-white/10 pb-6">
        <p className="font-['DM_Mono'] text-xs uppercase tracking-[0.18em] text-[#b8f22d]">
          // quanto subiu
        </p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Meus produtos</h2>
        <p className="mt-2 text-sm text-slate-400">
          Do primeiro ao último preço que você pagou. Clique em um produto para ver o histórico.
        </p>
      </div>

      {error && <p role="alert" className="mt-5 text-sm text-red-400">{error}</p>}
      {!products && !error && (
        <p className="mt-5 text-sm text-slate-400">Carregando produtos...</p>
      )}
      {products?.length === 0 && (
        <p className="mt-5 border border-white/10 p-10 text-center font-['DM_Mono'] text-sm text-slate-500">
          REGISTRE UMA COMPRA PARA VER SEUS PRODUTOS AQUI.
        </p>
      )}
      {products?.length > 0 && (
        <ul className="mt-5 border border-white/10">
          {products.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              version={version}
              isExpanded={expandedId === product.id}
              onToggle={(id) => setExpandedId((current) => (current === id ? null : id))}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

export default ProductsSection;
