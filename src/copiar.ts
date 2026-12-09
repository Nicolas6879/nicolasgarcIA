// Copia el correo al portapapeles (con reserva por selección) y avisa en el botón y en la región de estado.
export async function copiar(btn: HTMLButtonElement): Promise<void> {
  const aviso = document.getElementById('copiado')
  const valor = btn.dataset.valor ?? ''
  let ok = false
  try {
    await navigator.clipboard.writeText(valor)
    ok = true
  } catch {
    const mail = document.getElementById('correo')
    if (mail) {
      const r = document.createRange()
      r.selectNodeContents(mail)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(r)
      try {
        ok = document.execCommand('copy')
      } catch {
        ok = false
      }
    }
  }
  const prev = btn.textContent
  btn.textContent = (ok ? btn.dataset.ok : btn.dataset.fallo) ?? ''
  if (aviso) aviso.textContent = (ok ? btn.dataset.avisoOk : btn.dataset.avisoFallo) ?? ''
  setTimeout(() => {
    btn.textContent = prev
  }, 2000)
}
