import assert from "node:assert/strict";
import { test } from "node:test";
import { PERIODS, axisPriceFormatter, buildChart, buildRows, storeColor } from "./priceHistory.js";

test("mercados diferentes têm cores diferentes, e a cor não muda", () => {
  // "ab" e "ba" somam as mesmas letras: antes recebiam a mesma cor.
  const markets = ["ab", "ba", "Mercado 1", "Mercado 2", "Mercado 3", "Mercado 4", "Mercado 5", "Mercado 6"];
  const colors = markets.map(storeColor);

  assert.equal(new Set(colors).size, markets.length);
  assert.deepEqual(markets.map(storeColor), colors);
});

test("produto comprado só hoje mostra o dia no eixo, sem inventar horário", () => {
  const noon = new Date(2026, 11, 23, 12).getTime();
  const stores = [{ store: "ab", points: [{ time: noon, price: 20 }] }];

  const chart = buildChart(buildRows(stores), stores, noon + 3 * 60 * 60 * 1000, PERIODS[1]);

  assert.deepEqual([...chart.timeTicks.values()], ["23/12"]);
});

test("produto barato não repete valores no eixo de preço", () => {
  const stores = [{ store: "ab", points: [{ time: 0, price: 5.49 }] }];
  const chart = buildChart(buildRows(stores), stores, 1000, PERIODS[1]);
  const labels = chart.priceTicks.map((tick) => axisPriceFormatter.format(tick));

  assert.equal(new Set(labels).size, labels.length);
  assert.equal(axisPriceFormatter.format(380), "380");
});
