// Utilidades de las plantillas de HTML (se ejecutan en el build, dentro del plugin de Vite).
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

/** Escapa texto para HTML y atributos. */
export const e = (s: string | number): string => String(s).replace(/[&<>"']/g, (c) => ESC[c])

/** Escapa y convierte *palabra* en <em>palabra</em>. */
export const conEm = (s: string): string => e(s).replace(/\*([^*]+)\*/g, '<em>$1</em>')

/** Rellena marcadores {x} (ya escapados). */
export const llenar = (s: string, v: Record<string, string>): string => s.replace(/\{(\w+)\}/g, (_m, k: string) => v[k] ?? '')
