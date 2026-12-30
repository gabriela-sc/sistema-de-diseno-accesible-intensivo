// Pruebas con lector de pantalla SIMULADO. No reemplazan probar con NVDA.
import { virtual } from '@guidepup/virtual-screen-reader'
import { expect, waitFor } from 'storybook/test'

/**
 * Ejecuta la acción y comprueba que se oigan las frases, en ese orden. Puede
 * haber otras en medio: el simulador a veces repite anuncios.
 */
async function oir(accion: () => unknown, ...frases: string[]) {
  await virtual.clearSpokenPhraseLog()
  await accion()
  await waitFor(async () => {
    const log = await virtual.spokenPhraseLog()
    let encontradas = 0
    for (const frase of log) if (frase === frases[encontradas]) encontradas++
    await expect(encontradas, `Se oyó: ${JSON.stringify(log)}`).toBe(frases.length)
  })
}

/**
 * Recorre el documento con el cursor del lector y devuelve lo que se oyó. Pasa
 * dos veces por el final para asegurar una vuelta completa desde cualquier punto.
 */
async function leer() {
  await virtual.clearSpokenPhraseLog()
  for (let i = 0, finales = 0; i < 300 && finales < 2; i++) {
    await virtual.next()
    if ((await virtual.lastSpokenPhrase()) === 'end of document') finales++
  }
  return virtual.spokenPhraseLog()
}

/**
 * Enciende el lector sobre toda la página (los diálogos se abren fuera de la
 * historia) y lo apaga al terminar. Hay que encenderlo antes de la acción: una
 * región viva que aparece ya con su mensaje no se anuncia.
 */
export async function conLector(
  prueba: (lector: { oir: typeof oir; leer: typeof leer }) => Promise<void>,
) {
  // Sin el foco en la página no hay eventos de foco y no se oye nada: pasa al
  // elegir la historia desde el menú de Storybook.
  window.focus()
  await virtual.start({ container: document.body })
  try {
    await prueba({ oir, leer })
  } finally {
    await virtual.stop()
  }
}
