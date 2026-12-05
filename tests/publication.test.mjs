import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const WHATSAPP = "https://chat.whatsapp.com/H1KUDQG3IrLIhgInrTy1QO?s=cl&p=a&iam=2";

test("Publicación privada y contenido compartido", async (t) => {
  const directory = mkdtempSync(join(tmpdir(), "huertita-test-"));
  process.env.HUERTITA_DATA_DIR = directory;
  const { createApi } = await import("../server/api.mjs");
  const { setPassword, readPublication } = await import("../server/storage.mjs");
  const password = randomBytes(20).toString("base64url");
  setPassword(password);
  const api = createApi();
  const server = createServer((req, res) => api(req, res, () => { res.writeHead(404); res.end(); }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(async () => { await new Promise((resolve) => server.close(resolve)); rmSync(directory, { recursive: true }); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const call = (route, method = "GET", data, cookie = "", headers = {}) => fetch(origin + route, { method, headers: { "Content-Type": "application/json", "X-Huertita-Editor": "1", cookie, ...headers }, body: data === undefined ? undefined : JSON.stringify(data) });
  const initial = await (await call("/api/content")).json();
  assert.equal(initial.site.links.hotmart, "https://go.hotmart.com/X108807664R");
  assert.equal(initial.site.links.whatsapp, WHATSAPP);
  assert.equal(initial.site.crops.length, 3);
  assert.equal(initial.site.tips.length, 7);
  assert.equal(Object.keys(initial.site.legal).length, 4);
  let cookie;
  await t.test("Los visitantes no pueden publicar", async () => {
    assert.equal((await call("/api/content", "PUT", initial)).status, 401);
    assert.deepEqual(readPublication(), initial);
  });
  await t.test("Solo una contraseña válida abre una sesión privada", async () => {
    assert.equal((await call("/api/admin/login", "POST", { password: "incorrecta" })).status, 401);
    const response = await call("/api/admin/login", "POST", { password });
    assert.equal(response.status, 200);
    const header = response.headers.get("set-cookie");
    assert.match(header, /HttpOnly/); assert.match(header, /SameSite=Strict/);
    cookie = header.split(";")[0];
    assert.equal((await (await call("/api/admin/session", "GET", undefined, cookie)).json()).authenticated, true);
  });
  await t.test("Se validan enlaces, fichas, consejos, correo y textos legales", async () => {
    const invalid = structuredClone(initial);
    invalid.site.links.whatsapp = "https://example.com/grupo";
    assert.equal((await call("/api/content", "PUT", invalid, cookie)).status, 422);
    invalid.site.links.whatsapp = WHATSAPP;
    invalid.site.crops[0].steps = [];
    assert.equal((await call("/api/content", "PUT", invalid, cookie)).status, 422);
    invalid.site.crops = structuredClone(initial.site.crops);
    invalid.site.tips[0].topic = "Otro";
    assert.equal((await call("/api/content", "PUT", invalid, cookie)).status, 422);
    invalid.site.tips = structuredClone(initial.site.tips);
    invalid.site.contactEmail = "no-es-un-correo";
    assert.equal((await call("/api/content", "PUT", invalid, cookie)).status, 422);
    invalid.site.contactEmail = initial.site.contactEmail;
    invalid.site.legal.cookies.sections[0].heading = "";
    assert.equal((await call("/api/content", "PUT", invalid, cookie)).status, 422);
    assert.equal((await call("/api/content", "PUT", initial, cookie, { "sec-fetch-site": "cross-site" })).status, 403);
    assert.deepEqual(readPublication(), initial);
  });
  await t.test("Los cambios se guardan en disco y se ven en otra sesión", async () => {
    const draft = structuredClone(initial);
    draft.site.title = "Un huerto en mi balcón";
    draft.site.tips.unshift({ id: "consejo-nuevo", title: "Consejo nuevo", topic: "Cosecha", body: "Recoge poco a poco.", image: "" });
    draft.site.legal.privacy.sections[0].body = "Texto legal editado desde el panel.";
    const response = await call("/api/content", "PUT", draft, cookie);
    assert.equal(response.status, 200);
    assert.equal(readPublication().revision, 1);
    const visitor = await (await call("/api/content")).json();
    assert.equal(visitor.site.title, draft.site.title);
    assert.deepEqual(visitor.site.tips, draft.site.tips);
    assert.equal(visitor.site.legal.privacy.sections[0].body, "Texto legal editado desde el panel.");
    assert.equal((await call("/api/content", "PUT", initial, cookie)).status, 409);
  });
  await t.test("Una publicación anterior sin consejos ni textos legales sigue siendo válida", async () => {
    const legacy = structuredClone(readPublication());
    delete legacy.site.tips; delete legacy.site.tipsIntro; delete legacy.site.legal; delete legacy.site.contactEmail;
    assert.equal((await call("/api/content", "PUT", legacy, cookie)).status, 200);
    const visitor = await (await call("/api/content")).json();
    assert.deepEqual(visitor.site.tips, []);
    assert.equal(visitor.site.legal.privacy.title, "Aviso de privacidad");
    assert.equal(visitor.site.contactEmail, initial.site.contactEmail);
  });
  await t.test("Conteo anónimo de visitas y estadísticas solo para el propietario", async () => {
    const beat = (body) => call("/api/stats/beat", "POST", body);
    assert.equal((await beat({ id: "corto" })).status, 400);
    assert.equal((await beat({ id: "visita-anonima-0001", source: "Facebook", device: "Celular" })).status, 200);
    assert.equal((await call("/api/stats")).status, 401);
    const stats = await (await call("/api/stats", "GET", undefined, cookie)).json();
    assert.ok(stats.all.visits >= 1);
    assert.equal(stats.sources.Facebook, 1);
    assert.equal(stats.devices.Celular, 1);
    assert.equal(stats.recent.length, 1);
    assert.equal(stats.recent[0].active, true);
    assert.equal(stats.days.length, 30);
  });
  await t.test("Cerrar sesión impide volver a publicar ni ver estadísticas", async () => {
    assert.equal((await call("/api/admin/logout", "POST", {}, cookie)).status, 200);
    assert.equal((await call("/api/content", "PUT", readPublication(), cookie)).status, 401);
    assert.equal((await call("/api/stats", "GET", undefined, cookie)).status, 401);
  });
  await t.test("Al restablecer la clave se invalidan las sesiones anteriores", async () => {
    const response = await call("/api/admin/login", "POST", { password });
    const old = response.headers.get("set-cookie").split(";")[0];
    const next = randomBytes(20).toString("base64url");
    assert.equal((await call("/api/admin/password", "POST", { current: "incorrecta", next }, old)).status, 403);
    assert.equal((await call("/api/admin/password", "POST", { current: password, next }, old)).status, 200);
    assert.equal((await call("/api/content", "PUT", readPublication(), old)).status, 401);
    assert.equal((await call("/api/admin/login", "POST", { password })).status, 401);
    assert.equal((await call("/api/admin/login", "POST", { password: next })).status, 200);
  });
});
