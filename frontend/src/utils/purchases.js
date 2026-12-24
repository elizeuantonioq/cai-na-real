const FIELD_LABELS = {
  market: "Mercado",
  purchased_on: "Data",
  product: "Produto",
  quantity: "Quantidade",
  unit_price: "Preço",
};

/** "1.234,56" vira "1234.56", o formato que a API entende. */
export function parseDecimal(text) {
  const value = text.trim();
  return value.includes(",") ? value.replaceAll(".", "").replace(",", ".") : value;
}

// shortcut: em empates de meio centavo o Django pode arredondar diferente;
// é só uma prévia, o total que vale é o que a API devolve.
export function itemTotal(item) {
  const cents = Math.round(Number(parseDecimal(item.unitPrice)) * 100);
  const thousandths = Math.round(Number(parseDecimal(item.quantity)) * 1000);
  return Math.round((cents * thousandths) / 1000) / 100 || 0;
}

export function purchaseTotal(items) {
  return items.reduce((sum, item) => sum + itemTotal(item), 0);
}

/** Data local no formato do <input type="date">: toISOString usaria o fuso UTC. */
export function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** "2026-12-23" vira "23/12/2026" sem passar por Date, que mostraria o dia anterior. */
export function formatDay(isoDate) {
  return isoDate.split("-").reverse().join("/");
}

function fieldLines(errors, prefix = "") {
  return Object.entries(errors).map(
    ([field, messages]) =>
      `${prefix}${FIELD_LABELS[field] ?? "Erro"}: ${[messages].flat().join(" ")}`,
  );
}

/** Transforma os erros de validação do Django em uma linha por campo. */
export function errorText({ items = [], ...fields }) {
  const itemLines = Object.entries(items).flatMap(([index, errors]) =>
    fieldLines(errors, `Item ${Number(index) + 1}, `),
  );
  return [...fieldLines(fields), ...itemLines].join("\n");
}
