import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { dataDirectory, identity, initialSite, publish, readPublication, setPassword } from "./storage.mjs";
import { createStats, VISIT_DEVICES, VISIT_SOURCES } from "./stats.mjs";
import { normalizeSite, validateSite } from "../shared/validate.mjs";

const hashPassword = promisify(scrypt);
const lifetime = 2 * 60 * 60 * 1000;
const fail = (status, message) => Object.assign(new Error(message), { status });

async function readBody(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 256 * 1024) throw fail(413, "El contenido supera el tamaño permitido.");
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { throw fail(400, "No se pudo leer la solicitud."); }
}

export function createApi() {
  const sessions = new Map();
  const attempts = new Map();
  const beats = new Map();
  const stats = createStats(dataDirectory);
  return async function api(req, res, next) {
    const route = (req.url || "").split("?")[0];
    if (!route.startsWith("/api/")) return next();
    const now = Date.now();
    const json = (status, data) => {
      res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
      res.end(JSON.stringify(data));
    };
    const token = (req.headers.cookie || "").split(/;\s*/).find((v) => v.startsWith("huertita_session="))?.slice("huertita_session=".length) || "";
    const secure = process.env.NODE_ENV === "production" || req.socket.encrypted || req.headers["x-forwarded-proto"] === "https";
    const cookie = (value, age) => res.setHeader("Set-Cookie", `huertita_session=${value}; Path=/api/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure ? "; Secure" : ""}`);
    try {
      for (const [key, value] of sessions) if (value.until <= now) sessions.delete(key);
      for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
      for (const [key, value] of beats) if (value.until <= now) beats.delete(key);
      if (req.method === "GET" && route === "/api/content") return json(200, readPublication());
      const owner = identity();
      const session = sessions.get(token);
      const authenticated = !!owner && !!session && session.identity === owner.hash;
      if (req.method === "GET" && route === "/api/admin/session") return json(200, { authenticated, configured: !!owner });
      if (req.method === "GET" && route === "/api/stats") { if (!authenticated) throw fail(401, "Inicia sesión para ver las estadísticas."); return json(200, stats.summary()); }

      // Only same-origin JavaScript can send this header; there is no cross-origin CORS grant.
      if (!["POST", "PUT"].includes(req.method)) throw fail(405, "Método no permitido.");
      if (req.headers["x-huertita-editor"] !== "1" || req.headers["sec-fetch-site"] === "cross-site" || !req.headers["content-type"]?.startsWith("application/json")) throw fail(403, "Solicitud no permitida.");
      if (route === "/api/admin/login" && req.method === "POST") {
        if (!owner) throw fail(503, "Activa tu contraseña en el servidor con npm run admin:clave.");
        const ip = req.socket.remoteAddress || "local";
        const entry = attempts.get(ip) || { count: 0, until: now + 15 * 60 * 1000 };
        if (entry.count >= 8) throw fail(429, "Demasiados intentos. Vuelve a probar en 15 minutos.");
        entry.count += 1;
        attempts.set(ip, entry);
        const body = await readBody(req);
        if (typeof body?.password !== "string" || body.password.length > 128) throw fail(400, "Escribe una contraseña válida.");
        const candidate = await hashPassword(body.password, owner.salt, 64);
        if (!timingSafeEqual(candidate, Buffer.from(owner.hash, "hex"))) throw fail(401, "La contraseña no es correcta.");
        attempts.delete(ip);
        sessions.delete(token);
        const newToken = randomBytes(32).toString("hex");
        sessions.set(newToken, { until: now + lifetime, identity: owner.hash });
        cookie(newToken, lifetime / 1000);
        return json(200, { authenticated: true });
      }
      if (route === "/api/admin/logout" && req.method === "POST") {
        sessions.delete(token);
        cookie("", 0);
        return json(200, { authenticated: false });
      }
      if (route === "/api/stats/beat" && req.method === "POST") {
        const ip = req.socket.remoteAddress || "local";
        const bucket = beats.get(ip) || { count: 0, until: now + 60 * 1000 };
        if (bucket.until <= now) { bucket.count = 0; bucket.until = now + 60 * 1000; }
        bucket.count += 1; beats.set(ip, bucket);
        if (bucket.count > 150) throw fail(429, "Demasiados avisos de visita.");
        const body = await readBody(req);
        if (typeof body?.id !== "string" || !/^[A-Za-z0-9_-]{16,64}$/.test(body.id)) throw fail(400, "Identificador de visita no válido.");
        stats.beat({ id: body.id, source: VISIT_SOURCES.includes(body.source) ? body.source : "Directo", device: VISIT_DEVICES.includes(body.device) ? body.device : "Computadora", resume: body.resume === true });
        return json(200, { ok: true });
      }
      if (!authenticated) throw fail(401, "Inicia sesión para publicar. Tu borrador sigue guardado.");
      if (route === "/api/admin/password" && req.method === "POST") {
        const body = await readBody(req);
        if (typeof body?.current !== "string" || body.current.length > 128 || typeof body.next !== "string" || body.next.length < 12 || body.next.length > 128 || body.next === body.current) throw fail(422, "Elige una contraseña nueva y diferente, de entre 12 y 128 caracteres.");
        const key = "password:" + token;
        const entry = attempts.get(key) || { count: 0, until: now + 15 * 60 * 1000 };
        if (entry.count >= 5) throw fail(429, "Espera 15 minutos antes de volver a intentarlo.");
        entry.count += 1; attempts.set(key, entry);
        const hash = await hashPassword(body.current, owner.salt, 64);
        if (!timingSafeEqual(hash, Buffer.from(owner.hash, "hex"))) throw fail(403, "La contraseña actual no es correcta.");
        setPassword(body.next); sessions.clear(); attempts.delete(key); cookie("", 0);
        return json(200, { changed: true });
      }
      if (route === "/api/content" && req.method === "PUT") {
        const body = await readBody(req);
        const site = normalizeSite(body?.site, initialSite());
        const error = validateSite(site);
        if (error) throw fail(422, error);
        const saved = publish(site, body.revision);
        if (!saved) throw fail(409, "Hay una publicación más reciente. Carga la versión publicada antes de volver a editar.");
        return json(200, saved);
      }
      throw fail(404, "No se encontró ese recurso.");
    } catch (error) {
      if (!error.status) console.error("[Mi Huertita Feliz]", error.message);
      if (!res.headersSent) json(error.status || 500, { error: error.status ? error.message : "No se pudo guardar o leer el contenido. Tu borrador no se ha perdido." });
    }
  };
}