import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("Estadísticas anónimas: visitas, tiempo, origen y dispositivo", async (t) => {
  const directory = mkdtempSync(join(tmpdir(), "huertita-stats-"));
  t.after(() => rmSync(directory, { recursive: true }));
  const { createStats } = await import("../server/stats.mjs");
  const stats = createStats(directory);
  const t0 = new Date(2026, 0, 10, 10, 0, 0).getTime();
  const phone = { id: "visita-anonima-aaaa", source: "Facebook", device: "Celular" };
  const desk = { id: "visita-anonima-bbbb", source: "Directo", device: "Computadora" };

  stats.beat(phone, t0);                                  // visita 1
  stats.beat(phone, t0 + 5000);                           // demasiado seguido: no suma
  stats.beat(phone, t0 + 25000);                          // +20 s
  stats.beat(desk, t0 + 30000);                           // visita 2
  stats.beat({ ...phone, resume: true }, t0 + 40000);     // la pestaña vuelve a verse: el rato oculto no cuenta
  stats.beat(phone, t0 + 60000);                          // +20 s

  const live = stats.summary(t0 + 61000);
  assert.equal(live.all.visits, 2);
  assert.equal(Math.round(live.all.seconds), 45);
  assert.equal(live.today.visits, 2);
  assert.equal(live.sources.Facebook, 1);
  assert.equal(live.devices.Computadora, 1);
  assert.deepEqual(live.recent.map((visit) => visit.active), [true, true]);
  assert.equal(live.recent[0].seconds, 45);

  stats.beat(desk, t0 + 32 * 60 * 1000);                  // tras 30 min sin actividad: visita nueva
  const later = stats.summary(t0 + 33 * 60 * 1000);
  assert.equal(later.all.visits, 3);
  assert.equal(later.recent.filter((visit) => visit.active).length, 1);
  assert.equal(later.recent.find((visit) => visit.source === "Facebook").seconds, 45);
  assert.equal(later.recent.find((visit) => visit.source === "Facebook").active, undefined);

  stats.flush();
  const saved = JSON.parse(readFileSync(join(directory, "estadisticas.json"), "utf8"));
  assert.equal(saved.days["2026-01-10"].visits, 3);
  assert.equal(Object.keys(saved).sort().join(), "days,recent,sessions,since");
  assert.ok(!JSON.stringify(saved).includes("127.0.0.1"));
  const reopened = createStats(directory).summary(t0 + 34 * 60 * 1000);
  assert.equal(reopened.all.visits, 3);
});
