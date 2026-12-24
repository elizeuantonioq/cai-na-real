import { errorText } from "../utils/purchases";

const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

async function request(path, options) {
  let response;
  try {
    response = await fetch(`${API_URL}/api/purchases/${path}`, options);
  } catch {
    throw new Error("Não foi possível conectar ao servidor Django.");
  }

  if (response.status === 400) throw new Error(errorText(await response.json()));
  return response;
}

export async function fetchPurchases() {
  const response = await request("");
  if (!response.ok) throw new Error("Não foi possível carregar as compras.");
  return response.json();
}

export async function createPurchase(purchase) {
  const response = await request("", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(purchase),
  });
  if (!response.ok) throw new Error("Não foi possível salvar a compra.");
}

export async function deletePurchase(id) {
  const response = await request(`${id}/`, { method: "DELETE" });
  // 404: a compra já tinha sido apagada em outra aba, então o resultado é o mesmo.
  if (!response.ok && response.status !== 404) {
    throw new Error("Não foi possível apagar a compra.");
  }
}
