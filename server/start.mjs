import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path"; 
import { fileURLToPath } from "node:url";
import { createApi } from "./api.mjs";
import { identity, setPassword } from "./storage.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
if (!existsSync(path.join(root, "index.html"))) process.exit(1);

const types = { ".html": "text/html; charset=utf-8", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".js": "text/javascript", ".css": "text/css" };

const envPassword = process.env.HUERTITA_ADMIN_PASSWORD;
if (envPassword && !identity()) {
  if (envPassword.length < 12 || envPassword.length > 128) console.error("HUERTITA_ADMIN_PASSWORD debe tener entre 12 y 128 caracteres.");
  else setPassword(envPassword);
}

const api = createApi();

createServer((req, res) => api(req, res, () => serve(req, res)).catch((err) => { try { res.writeHead(500); res.end(); } catch {} console.error(err); }))
.listen(Number(process.env.PORT || 3000), process.env.HOST || "0.0.0.0", () => console.log(`Mi Huertita Feliz en el puerto ${process.env.PORT || 3000}`));

function serve(req, res) {
  try {
    if (!["GET", "HEAD"].includes(req.method)) { res.writeHead(405); return res.end(); }
    let pathname;
    try { pathname = new URL(req.url, "http://localhost").pathname; }
    catch { res.writeHead(400); return res.end(); }
    const target = path.resolve(root, "." + (["/", "/admin", "/admin/"].includes(pathname) ? "/index.html" : pathname));
    if (!target.startsWith(root) || !existsSync(target) || !statSync(target).isFile()) { res.writeHead(404); return res.end("No encontrado"); }
    res.writeHead(200, { "Content-Type": types[path.extname(target)] || "application/octet-stream", "X-Content-Type-Options": "nosniff", "Cache-Control": path.extname(target) === ".html" ? "no-cache" : "public, max-age=86400" });
    if (req.method === "HEAD") return res.end();
    createReadStream(target).on("error", () => res.destroy()).pipe(res);
  } catch (err) {
    try { res.writeHead(500); return res.end(err.message); } catch (e) {}
  }
}
