import assert from "node:assert/strict";
import { test } from "node:test";
import { errorText, formatDay, itemTotal, parseDecimal, purchaseTotal } from "./purchases.js";

test("entende preço com vírgula, ponto e milhar", () => {
  assert.equal(parseDecimal("25,90"), "25.90");
  assert.equal(parseDecimal(" 25.90 "), "25.90");
  assert.equal(parseDecimal("1.234,56"), "1234.56");
});

test("calcula o total e ignora item ainda incompleto", () => {
  const rice = { quantity: "2", unitPrice: "25,90" };
  const cheese = { quantity: "0,485", unitPrice: "49,90" };

  assert.equal(itemTotal(cheese), 24.2);
  assert.equal(itemTotal({ quantity: "1", unitPrice: "" }), 0);
  assert.equal(itemTotal({ quantity: "abc", unitPrice: "5" }), 0);
  assert.equal(purchaseTotal([rice, cheese]), 76);
});

test("mostra a data no formato brasileiro", () => {
  assert.equal(formatDay("2026-12-23"), "23/12/2026");
});

test("diz qual item o Django recusou", () => {
  const text = errorText({
    purchased_on: ["Data no futuro."],
    items: [{}, { unit_price: ["Valor inválido."] }],
  });

  assert.equal(text, "Data: Data no futuro.\nItem 2, Preço: Valor inválido.");
});
