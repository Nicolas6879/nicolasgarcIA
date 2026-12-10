// Matemática compartida por el scroll y la escena.
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lin = (a: number, b: number, v: number) => clamp((v - a) / (b - a))
/** Interpolación suave (smoothstep) de v entre a y b. */
export const suave = (a: number, b: number, v: number) => {
  const t = lin(a, b, v)
  return t * t * (3 - 2 * t)
}
