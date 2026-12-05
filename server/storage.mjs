import { mkdirSync, existsSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import { randomBytes, scryptSync } from "node:crypto";
import { homedir } from "node:os";
import path from "node:path";

const directory = path.resolve(process.env.HUERTITA_DATA_DIR || path.join(homedir(), ".mi-huertita-feliz"));
export const dataDirectory = directory;
const project = path.resolve(process.cwd());
if (directory === project || directory.startsWith(project + path.sep)) {
  throw new Error("HUERTITA_DATA_DIR debe estar fuera del directorio público del proyecto.");
}
mkdirSync(directory, { recursive: true, mode: 0o700 });
const file = (name) => path.join(directory, name);

// The rename is atomic: visitors see either the previous publication or the new one.
function write(name, data) {
  const tmp = file(name + "." + randomBytes(8).toString("hex") + ".tmp");
  writeFileSync(tmp, JSON.stringify(data, null, 2), { mode: 0o600 });
  renameSync(tmp, file(name));
}

export function initialSite() {
  return JSON.parse(readFileSync(new URL("../src/data/huerta.json", import.meta.url), "utf8"));
}

export function readPublication() {
  if (existsSync(file("publicacion.json"))) return JSON.parse(readFileSync(file("publicacion.json"), "utf8"));
  return { revision: 0, site: initialSite() };
}

export function publish(site, revision) {
  const current = readPublication();
  if (current.revision !== revision) return null;
  const next = { revision: revision + 1, site };
  write("publicacion.json", next);
  return next;
}

export function setPassword(password) {
  const salt = randomBytes(16).toString("hex");
  write("propietario.json", { salt, hash: scryptSync(password, salt, 64).toString("hex") });
}

export function identity() {
  return existsSync(file("propietario.json")) ? JSON.parse(readFileSync(file("propietario.json"), "utf8")) : null;
}