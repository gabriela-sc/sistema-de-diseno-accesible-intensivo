// Comprueba que un componente cumpla su contrato. Solo lee.
//   node .claude/skills/skill-componente-storybook/scripts/auditar.mjs <Nombre>
//   node .claude/skills/skill-componente-storybook/scripts/auditar.mjs --todos
// Con --todos revisa los componentes que tienen contrato.

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const raiz = 'src/components'
const arg = process.argv[2]
if (!arg) {
  console.error('Falta el nombre del componente, o --todos.')
  process.exit(2)
}

const contrato = (n) => join(raiz, n, `${n}.a11y.md`)
const nombres = arg === '--todos'
  ? readdirSync(raiz).filter((n) => existsSync(contrato(n)))
  : [arg]

/** Filas de la tabla que está bajo un título «## …», sin el encabezado. */
function tabla(texto, titulo) {
  const parte = texto.split(/^## /m).find((p) => p.startsWith(titulo)) ?? ''
  return parte
    .split('\n')
    .filter((l) => l.trim().startsWith('|'))
    .slice(2)
    .map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))
}

function auditar(nombre) {
  const errores = []
  const leer = (archivo) => {
    const ruta = join(raiz, nombre, archivo)
    if (!existsSync(ruta)) {
      errores.push(`Falta ${ruta}`)
      return ''
    }
    return readFileSync(ruta, 'utf8').replace(/\r\n/g, '\n')
  }

  const md = leer(`${nombre}.a11y.md`)
  const historias = leer(`${nombre}.stories.tsx`)
  const mdx = leer(`${nombre}.mdx`)
  const css = leer(`${nombre}.css`)
  leer(`${nombre}.tsx`)

  if (md) {
    if (!/^Patrón: (?!<)\S/m.test(md)) errores.push('El contrato no indica el patrón')
    if (!/^URL: https:\/\//m.test(md) && !/^Patrón: Sin patrón/m.test(md))
      errores.push('El contrato no tiene la URL del patrón')
    if (!/^Consultado: \d{4}-\d{2}-\d{2}/m.test(md)) errores.push('El contrato no tiene fecha de consulta')
    if (!/^Estado: aprobado\s*$/m.test(md)) errores.push('El contrato no está aprobado')

    const requisitos = tabla(md, 'Requisitos')
    if (!requisitos.some((f) => f[3] === 'prueba')) errores.push('Ningún requisito se comprueba con una prueba')
    const lector = requisitos.filter((f) => /^L\d+$/.test(f[0]))
    if (!lector.some((f) => f[3] === 'prueba' || f[3] === 'excepción'))
      errores.push('Falta la prueba de lector de pantalla (requisito L)')
    if (lector.some((f) => f[3] === 'prueba') && !historias.includes('conLector('))
      errores.push('Las historias no usan conLector para los requisitos L')
    for (const [id, requisito, , como, notas = ''] of requisitos) {
      if (!requisito) errores.push(`${id}: requisito vacío`)
      if (como === 'prueba' && !historias.includes(`[${id}]`))
        errores.push(`${id}: ninguna historia tiene la prueba [${id}]`)
      if (como === 'excepción' && !/aprobada/i.test(notas))
        errores.push(`${id}: excepción sin motivo aprobado en «Notas»`)
      if (!['prueba', 'a mano', 'excepción'].includes(como))
        errores.push(`${id}: comprobación desconocida «${como}»`)
    }
    for (const [historia] of tabla(md, 'Historias'))
      if (!new RegExp(`export const ${historia}\\b`).test(historias))
        errores.push(`Falta la historia ${historia}`)
  }

  if (historias) {
    if (!historias.includes('preview.meta(')) errores.push('Las historias no usan CSF 4')
    if (/test:\s*['"](off|todo)['"]/.test(historias)) errores.push('Se apagó la comprobación de accesibilidad')
    if (/autodocs/.test(historias)) errores.push('autodocs no convive con el .mdx')
    if (/\.(skip|only)\(|['"]!test['"]/.test(historias)) errores.push('Hay historias excluidas de las pruebas')
  }

  if (mdx) {
    for (const titulo of ['Cuándo usarlo', 'Ejemplo', 'Variantes y estados', 'Anatomía',
      'Especificación', 'Hacé y evitá', 'Accesibilidad', 'Código'])
      if (!new RegExp(`^## ${titulo}\\s*$`, 'm').test(mdx)) errores.push(`Falta el apartado «${titulo}»`)
  }

  const sinComentarios = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const [valor] of sinComentarios.matchAll(/#[0-9a-f]{3,8}\b|\b(rgb|hsl)a?\(|(?<![\w-])[1-9]\d*(\.\d+)?(px|rem)\b/gi))
    errores.push(`Valor en crudo en ${nombre}.css: ${valor}`)

  const indice = existsSync('src/index.ts') ? readFileSync('src/index.ts', 'utf8') : ''
  if (!indice.includes(`components/${nombre}/`)) errores.push('No se exporta desde src/index.ts')

  return errores
}

let total = 0
for (const nombre of nombres) {
  const errores = auditar(nombre)
  total += errores.length
  console.log(errores.length ? `✗ ${nombre}` : `✓ ${nombre}`)
  for (const e of errores) console.log(`  - ${e}`)
}
if (!nombres.length) console.log('Ningún componente tiene contrato todavía.')
process.exit(total ? 1 : 0)
