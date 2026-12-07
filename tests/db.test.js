const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createStore } = require("../src/db");

test("createLink devuelve un enlace con código de 7 caracteres", () => {
  const store = createStore(":memory:");
  const link = store.createLink("https://github.com");

  assert.equal(link.url, "https://github.com");
  assert.equal(link.code.length, 7);
  assert.equal(link.clicks, 0);
  store.close();
});

test("cada enlace recibe un código distinto", () => {
  const store = createStore(":memory:");
  const codes = new Set();
  for (let i = 0; i < 50; i++) {
    codes.add(store.createLink("https://example.com").code);
  }

  assert.equal(codes.size, 50);
  store.close();
});

test("registerClick suma clics y los agrupa por día", () => {
  const store = createStore(":memory:");
  const link = store.createLink("https://github.com");

  store.registerClick(link);
  store.registerClick(link);
  const stats = store.getStats(link.code);

  assert.equal(stats.clicks, 2);
  assert.equal(stats.per_day.length, 1);
  assert.equal(stats.per_day[0].clicks, 2);
  store.close();
});

test("getStats y getLink devuelven nada si el código no existe", () => {
  const store = createStore(":memory:");

  assert.equal(store.getStats("noexiste"), null);
  assert.equal(store.getLink("noexiste"), undefined);
  store.close();
});