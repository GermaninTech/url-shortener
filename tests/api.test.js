const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { createStore } = require("../src/db");
const { createApp } = require("../src/app");

let server;
let store;
let base;

before(async () => {
  store = createStore(":memory:");
  const app = createApp(store);
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve); // puerto 0 = cualquiera libre
  });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
  server.closeAllConnections?.();
  store.close();
});

function createLink(url) {
  return fetch(`${base}/api/links`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
}

test("POST /api/links crea un enlace corto", async () => {
  const res = await createLink("https://github.com");
  const body = await res.json();

  assert.equal(res.status, 201);
  assert.equal(body.url, "https://github.com");
  assert.equal(body.code.length, 7);
  assert.ok(body.short_url.endsWith(`/${body.code}`));
});

test("POST /api/links rechaza URLs no válidas", async () => {
  for (const bad of ["esto no es una url", "javascript:alert(1)", "ftp://x.com", ""]) {
    const res = await createLink(bad);
    assert.equal(res.status, 400, `debería rechazar: ${bad}`);
  }
});

test("POST /api/links rechaza una petición sin url", async () => {
  const res = await fetch(`${base}/api/links`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });

  assert.equal(res.status, 400);
});

test("GET /:code redirige al destino y cuenta el clic", async () => {
  const { code } = await (await createLink("https://github.com")).json();

  const res = await fetch(`${base}/${code}`, { redirect: "manual" });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("location"), "https://github.com/");

  await fetch(`${base}/${code}`, { redirect: "manual" });
  const stats = await (await fetch(`${base}/api/links/${code}/stats`)).json();
  assert.equal(stats.clicks, 2);
});

test("GET /:code devuelve 404 si el enlace no existe", async () => {
  const res = await fetch(`${base}/noexiste`, { redirect: "manual" });
  assert.equal(res.status, 404);
});

test("GET /api/links/:code/stats devuelve 404 si no existe", async () => {
  const res = await fetch(`${base}/api/links/noexiste/stats`);
  assert.equal(res.status, 404);
});