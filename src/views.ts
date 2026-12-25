//Prikaz stranica i XSS zaštita
import { readFileSync } from "node:fs";

const chars: Record<string, string> = { 
    "&": "&amp;", 
    "<": "&lt;", ">": 
    "&gt;", '"': 
    "&quot;", "'": "&#39;" 
};

// Enkodiranje: uneti tekst se prikazuje kao tekst, a ne izvršava kao HTML (XSS)
export const escape = (s: string) => s.replace(/[&<>"']/g, (c) => chars[c]);

export function render(name: string, data: Record<string, string> = {}) {
  return readFileSync(`views/${name}.html`, "utf8").replace(/{{(\w+)}}/g, (_, key) => escape(data[key] ?? ""));
}
