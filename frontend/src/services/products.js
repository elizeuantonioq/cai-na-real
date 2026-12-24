const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

export async function fetchProducts() {
  const response = await fetch(`${API_URL}/api/products/`);
  if (!response.ok) throw new Error("Não foi possível carregar os produtos.");
  return response.json();
}

/** `resource` é "products" (suas compras) ou "offers" (ofertas de exemplo). */
export async function fetchPriceHistory(resource, productId) {
  const response = await fetch(`${API_URL}/api/${resource}/${productId}/history/`);

  if (!response.ok) {
    throw new Error("Não foi possível buscar o histórico de preços.");
  }

  const data = await response.json();

  return (data.stores ?? []).map((store) => ({
    store: store.store,
    points: store.history
      .map((entry) => ({
        time: new Date(entry.recorded_at).getTime(),
        price: entry.price,
      }))
      .sort((first, second) => first.time - second.time),
  }));
}
