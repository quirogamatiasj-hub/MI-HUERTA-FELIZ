import { randomBytes } from "node:crypto";
import { setPassword } from "./storage.mjs";

const password = process.env.HUERTITA_ADMIN_PASSWORD || randomBytes(15).toString("base64url");
if (password.length < 12 || password.length > 128) throw new Error("La contraseña debe tener entre 12 y 128 caracteres.");
setPassword(password);
console.log("Acceso del propietario configurado. Las sesiones anteriores ya no son válidas.");
if (!process.env.HUERTITA_ADMIN_PASSWORD) console.log(`Contraseña privada: ${password}`);
console.log("Abre Administrar en la web y selecciona Acceder. Guarda tu contraseña en un lugar seguro.");