import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApi } from "./api.mjs";

const root = fileURLToPath(new URL("../dist/", import.meta.url));
if (!existsSync(path.join(root, "index.html"))) throw new Error("Primero ejecuta npm run build.");
const types = { ".html": "text/html; charset=utf-8", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".js": "text/javascript", ".css": "text/css" };
const api = createApi();
createServer((req, res) => api(req, res, () => {
  if (!["GET", "HEAD"].includes(req.method)) { res.writeHead(405); return res.end(); }
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
  catch { res.writeHead(400); return res.end(); }
  const target = path.resolve(root, "." + (["/", "/admin", "/admin/"].includes(pathname) ? "/index.html" : pathname));
  if (!target.startsWith(root) || !existsSync(target) || !statSync(target).isFile()) { res.writeHead(404); return res.end("No encontrado"); }
  res.writeHead(200, { "Content-Type": types[path.extname(target)] || "application/octet-stream", "X-Content-Type-Options": "nosniff", "Cache-Control": path.extname(target) === ".html" ? "no-cache" : "public, max-age=86400" });
  if (req.method === "HEAD") return res.end();
  createReadStream(target).on("error", () => res.destroy()).pipe(res);
})).listen(Number(process.env.PORT || 3000), process.env.HOST || "0.0.0.0", () => console.log(`Mi Huertita Feliz en el puerto ${process.env.PORT || 3000}`));