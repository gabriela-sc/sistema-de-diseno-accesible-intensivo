// regla-tokens: nada de colores, medidas ni tipografías escritas a mano.
// En lugar de buscar valores prohibidos, exige tokens en cada propiedad
// controlada. No hay comentarios para desactivarla.
//
//   node scripts/regla-tokens.mjs              revisa todo el proyecto
//   node scripts/regla-tokens.mjs --staged     revisa lo que entra en el commit
//   node scripts/regla-tokens.mjs --hook       hook PreToolUse (lee stdin)
//   node scripts/regla-tokens.mjs --stop       hook Stop (lee stdin)
//   node scripts/regla-tokens.mjs --instalar   activa el pre-commit de git

import { execFileSync } from 'node:child_process'
import { chmodSync, existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const RAIZ = resolve(import.meta.dirname, '..')
const TOKENS = 'src/styles/tokens.css'

/** Medidas que todavía no son variables en Figma. La lista no crece. */
const PENDIENTES = [
  'boton-ancho', 'boton-alto', 'borde', 'borde-marca', 'foco-separacion',
  'radio-punto', 'toast-alto', 'dialogo-ancho',
].map((n) => `--pendiente-${n}`)

/** Excepciones aprobadas, con su motivo. */
const EXCEPCIONES = [
  {
    archivo: 'src/components/Dialogo/Dialogo.tsx',
    texto: 'width="24" height="24" viewBox="0 0 24 24"',
    motivo: 'Icono de cerrar: falta en Figma una medida de icono.',
  },
]

/** Variables que React Aria define en tiempo de ejecución. */
const DE_REACT_ARIA = ['--trigger-width', '--visual-viewport-height']

const PALETA = /^--(azul|gris|verde|rojo|ambar|blanco)\b/
const NOMBRES_DE_COLOR = new Set((
  'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue ' +
  'blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk ' +
  'crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki ' +
  'darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen ' +
  'darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue ' +
  'dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite ' +
  'gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki ' +
  'lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan ' +
  'lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen ' +
  'lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen ' +
  'magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen ' +
  'mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream ' +
  'mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid ' +
  'palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum ' +
  'powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown ' +
  'seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen ' +
  'steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen'
).split(' '))

const UNIDADES = /(?<![\w-])-?(\d*\.)?\d+(px|rem|em|pt|pc|cm|mm|in|q|vh|vw|vmin|vmax|dvh|dvw|svh|lvh|ch|ex|lh|rlh|s|ms)\b/i
const FUNCION_DE_COLOR = /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/i
const HEX = /#[0-9a-f]{3,8}\b/i

const GLOBALES = ['inherit', 'initial', 'unset', 'revert']
const BORDE_CORTO = /^(border(-(top|right|bottom|left|block|inline)(-(start|end))?)?|outline)$/
const ESTILOS_DE_BORDE = ['solid', 'dashed', 'dotted', 'double', 'none', 'hidden']

/** Qué puede llevar cada tipo de propiedad. */
const TIPOS = [
  {
    nombre: 'color', usa: '--color-*',
    es: /^(color|background(-color|-image)?|.*-color|fill|stroke)$/,
    token: /^--color-/, palabras: ['transparent', 'currentcolor', 'none'],
  },
  {
    nombre: 'espacio', usa: '--space-*',
    es: /^((margin|padding|inset)(-.*)?|gap|row-gap|column-gap|top|right|bottom|left)$/,
    token: /^--(space-|size-target-min)/, palabras: ['0', 'auto'],
  },
  {
    nombre: 'radio', usa: '--radius-*',
    es: /^border(-.*)?-radius$/,
    token: /^--radius-/, palabras: ['0', '50%'],
  },
  {
    nombre: 'tamaño', usa: '--size-* o --space-*',
    es: /^((min|max)-)?(width|height|inline-size|block-size)$|^flex-basis$/,
    token: /^--(size-|space-|pendiente-)/,
    palabras: ['0', 'auto', 'none', '100%', '50%', 'min-content', 'max-content', 'fit-content'],
  },
  {
    nombre: 'grosor', usa: '--focus-width o --pendiente-borde',
    es: /^(border(-.*)?-width|outline-width|outline-offset)$/,
    token: /^--(focus-width|pendiente-(borde|foco))/, palabras: ['0'],
  },
  {
    nombre: 'tipografía', usa: 'font: var(--trenesarg-*)',
    es: /^font$/, token: /^--trenesarg-/, palabras: [],
  },
  {
    nombre: 'familia', usa: 'var(--font-family)',
    es: /^font-family$/, token: /^--font-family$/, palabras: [],
  },
  {
    nombre: 'tipografía', usa: 'font: var(--trenesarg-*)',
    es: /^(font-size|font-weight|line-height|letter-spacing|word-spacing)$/,
    token: null, palabras: ['normal'],
  },
  {
    nombre: 'efecto sin token', usa: 'nada: todavía no hay token en Figma',
    es: /^(box-shadow|text-shadow|z-index|(transition|animation)(-duration|-delay)?)$/,
    token: null, palabras: ['none', '0'],
  },
  { nombre: 'opacidad', usa: '0 o 1', es: /^opacity$/, token: null, palabras: ['0', '1'] },
]

export function leerTokens(css = readFileSync(join(RAIZ, TOKENS), 'utf8')) {
  return new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]))
}

/** Problemas de una declaración CSS. */
export function revisarDeclaracion(propiedad, valor, tokens) {
  const fallos = []
  if (propiedad.startsWith('--'))
    return [`no definas variables CSS fuera de ${TOKENS} (${propiedad})`]
  if (/!\s*important/i.test(valor)) fallos.push('no uses !important')

  const v = valor.replace(/!\s*important/i, '').trim()
  const sinTextos = v.replace(/(['"])(?:(?!\1).)*\1|url\([^)]*\)/g, ' ')
  const sinVars = sinTextos.replace(/var\([^()]*\)/g, ' ')

  if (HEX.test(sinVars) || FUNCION_DE_COLOR.test(sinVars) ||
      sinVars.toLowerCase().split(/[^a-z-]+/).some((p) => NOMBRES_DE_COLOR.has(p)) &&
      !/^(font-family|content|grid.*)$/.test(propiedad))
    fallos.push(`color escrito a mano en «${propiedad}: ${v}»: usá var(--color-*)`)
  const unidad = sinVars.match(UNIDADES)
  if (unidad) fallos.push(`medida escrita a mano (${unidad[0]}) en «${propiedad}: ${v}»: usá un token`)

  const usadas = [...sinTextos.matchAll(/var\(\s*(--[\w-]+)\s*(,)?/g)]
  for (const [, nombre, respaldo] of usadas) {
    if (DE_REACT_ARIA.includes(nombre)) continue
    if (respaldo) fallos.push(`sin valores de respaldo en var(${nombre}, …)`)
    if (!tokens.has(nombre)) fallos.push(`el token ${nombre} no existe en ${TOKENS}`)
    else if (PALETA.test(nombre)) fallos.push(`${nombre} es de la paleta: usá un rol --color-*`)
  }

  if (GLOBALES.includes(v.toLowerCase())) return fallos

  if (BORDE_CORTO.test(propiedad)) {
    for (const parte of v.split(/\s+(?![^(]*\))/)) {
      const nombre = parte.match(/^var\(\s*(--[\w-]+)/)?.[1]
      const vale = nombre
        ? /^--(color-|focus-width|pendiente-(borde|foco))/.test(nombre)
        : ['0', 'transparent', 'currentcolor', ...ESTILOS_DE_BORDE].includes(parte.toLowerCase())
      if (!vale) fallos.push(`«${parte}» no vale en «${propiedad}»: usá un token de grosor o de color`)
    }
    return fallos
  }

  const tipo = TIPOS.find((t) => t.es.test(propiedad))
  if (!tipo) return fallos

  for (const [, nombre] of usadas)
    if (!DE_REACT_ARIA.includes(nombre) && !tipo.token?.test(nombre))
      fallos.push(`${nombre} no sirve para ${tipo.nombre} («${propiedad}»): usá ${tipo.usa}`)

  // Lo que queda fuera de var() tiene que ser una palabra permitida o una operación.
  const resto = sinVars
    .replace(/\b(calc|min|max|clamp)\(/gi, ' ')
    .split(/[\s,()]+/)
    .filter(Boolean)
  for (const parte of resto) {
    const p = parte.toLowerCase()
    if (tipo.palabras.includes(p)) continue
    // Factores como «* 6» o «/ 2» solo junto a un token.
    if (usadas.length && /^([+\-*/]|\d+(\.\d+)?)$/.test(p)) continue
    fallos.push(`«${parte}» no vale en «${propiedad}»: usá ${tipo.usa}`)
  }
  return fallos
}

const linea = (texto, indice) => texto.slice(0, indice).split('\n').length
const sinComentarios = (texto) => texto.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '))

function revisarCss(contenido, tokens) {
  const css = sinComentarios(contenido)
  const fallos = []
  let inicio = 0
  let comilla = ''
  let parentesis = 0
  for (let i = 0; i <= css.length; i++) {
    const c = css[i]
    if (comilla) { if (c === comilla) comilla = ''; continue }
    if (c === '"' || c === "'") { comilla = c; continue }
    if (c === '(') parentesis++
    if (c === ')') parentesis--
    if (parentesis > 0 || (i < css.length && !'{};'.includes(c))) continue
    const trozo = css.slice(inicio, i).trim()
    const en = linea(css, inicio + css.slice(inicio, i).search(/\S|$/))
    inicio = i + 1
    if (c === '{') {
      if (trozo.startsWith('@') && UNIDADES.test(trozo))
        fallos.push([en, `medida escrita a mano en «${trozo}»`])
      continue
    }
    const m = trozo.match(/^([\w-]+)\s*:\s*([\s\S]*)$/)
    if (!m) continue
    const propiedad = m[1].startsWith('--') ? m[1] : m[1].toLowerCase()
    for (const f of revisarDeclaracion(propiedad, m[2], tokens)) fallos.push([en, f])
    if (propiedad === 'outline' && /^(0|none)$/.test(m[2].trim()) && !css.includes('var(--color-focus)'))
      fallos.push([en, 'quita el contorno de foco sin poner otro con var(--color-focus)'])
  }
  return fallos
}

const kebab = (nombre) => nombre.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`)

function revisarCodigo(contenido, tokens) {
  const codigo = sinComentarios(contenido).replace(/^\s*\/\/.*$/gm, '')
  const fallos = []
  const anotar = (indice, mensaje) => fallos.push([linea(codigo, indice), mensaje])

  // Textos que son, enteros, un color o una medida.
  for (const m of codigo.matchAll(/(['"`])((?:\\.|(?!\1)[^\\\n])*)\1/g)) {
    const texto = m[2].trim()
    if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(texto) || /^(rgba?|hsla?)\(.*\)$/i.test(texto))
      anotar(m.index, `color escrito a mano «${texto}»: usá var(--color-*)`)
    else if (/^(-?(\d*\.)?\d+(px|rem|em|pt)\s*)+$/i.test(texto) || /\}(px|rem|em)\b/.test(texto))
      anotar(m.index, `medida escrita a mano «${texto}»: usá un token`)
  }

  // Estilos en línea: style={{ … }}
  for (const bloque of codigo.matchAll(/style=\{\{([\s\S]*?)\}\}/g)) {
    const pares = bloque[1].split(/,(?![^(`'"]*[)`'"])/).map((p) => p.trim()).filter(Boolean)
    for (const par of pares) {
      const m = par.match(/^['"]?([\w-]+)['"]?\s*:\s*([\s\S]+)$/)
      if (!m) { anotar(bloque.index, `no se puede comprobar «${par}» en style`); continue }
      const propiedad = kebab(m[1])
      const texto = m[2].match(/^(['"`])([\s\S]*)\1$/)
      // Una plantilla con var(…) armada en el momento no se puede resolver.
      if (texto && texto[2].includes('${') && texto[2].includes('var(')) continue
      const controlada = BORDE_CORTO.test(propiedad) || TIPOS.some((t) => t.es.test(propiedad))
      if (texto) for (const f of revisarDeclaracion(propiedad, texto[2], tokens)) anotar(bloque.index, f)
      else if (controlada && m[2].trim() !== '0')
        anotar(bloque.index, `«${m[1]}: ${m[2]}» en style: usá var(--…) entre comillas`)
    }
  }

  // style="…" en HTML o MDX.
  for (const m of codigo.matchAll(/(?<![\w-])style="([^"]*)"/g))
    for (const par of m[1].split(';')) {
      const d = par.match(/^\s*([\w-]+)\s*:\s*(.+?)\s*$/)
      if (d) for (const f of revisarDeclaracion(d[1].toLowerCase(), d[2], tokens)) anotar(m.index, f)
    }

  // Objetos de estilo declarados aparte: { padding: 12 }.
  for (const m of codigo.matchAll(/\b((?:padding|margin)(?:Top|Right|Bottom|Left|Block|Inline)?|gap|rowGap|columnGap|fontSize|borderRadius)\s*:\s*(-?(?:\d*\.)?\d+)\b/g))
    if (Number(m[2]) !== 0) anotar(m.index, `«${m[1]}: ${m[2]}» escrito a mano: usá var(--…)`)

  // Atributos de SVG y HTML.
  for (const m of codigo.matchAll(/(?<![\w-])(width|height|fill|stroke|color|stopColor|bgcolor)=(?:"([^"]*)"|\{\s*(-?[\d.]+)\s*\})/g)) {
    const [, atributo, texto, numero] = m
    const valor = (texto ?? numero).trim()
    const esTamano = atributo === 'width' || atributo === 'height'
    const vale = esTamano
      ? valor === '100%' || valor === '0'
      : /^(none|currentColor|transparent|inherit|var\(--color-[\w-]+\)|url\(#[\w-]+\))$/.test(valor)
    if (!vale) anotar(m.index, `${atributo}="${valor}" escrito a mano: usá un token`)
  }

  for (const [, nombre] of codigo.matchAll(/var\(\s*(--[\w-]+)\s*[,)]/g))
    if (PALETA.test(nombre)) anotar(codigo.indexOf(nombre), `${nombre} es de la paleta: usá un rol --color-*`)

  return fallos
}

function revisarTokens(contenido) {
  return [...contenido.matchAll(/(--pendiente-[\w-]+)\s*:/g)]
    .filter((m) => !PENDIENTES.includes(m[1]))
    .map((m) => [linea(contenido, m.index),
      `${m[1]} es un token «pendiente» nuevo: creá la variable en Figma`])
}

export function enAlcance(ruta) {
  return /^(src|\.storybook|public)\/.*\.(css|scss|less|tsx|ts|jsx|js|mdx|html)$/.test(ruta) ||
    ruta === 'index.html'
}

/** Problemas de un archivo, como textos «ruta:línea mensaje». */
export function revisar(ruta, contenido, tokens = leerTokens()) {
  if (!enAlcance(ruta)) return []
  let texto = contenido.replace(/\r\n/g, '\n')
  for (const e of EXCEPCIONES) if (e.archivo === ruta) texto = texto.replace(e.texto, '')
  const fallos = ruta === TOKENS ? revisarTokens(texto)
    : /\.(css|scss|less)$/.test(ruta) ? revisarCss(texto, tokens)
    : revisarCodigo(texto, tokens)
  return [...new Set(fallos.map(([n, m]) => `${ruta}:${n} ${m}`))]
}

function archivos(carpeta) {
  if (!existsSync(join(RAIZ, carpeta))) return []
  return readdirSync(join(RAIZ, carpeta), { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile())
    .map((e) => relative(RAIZ, join(e.parentPath, e.name)).replaceAll('\\', '/'))
}

export function revisarProyecto() {
  const tokens = leerTokens()
  return ['src', '.storybook', 'public']
    .flatMap(archivos)
    .concat('index.html')
    .filter((r) => enAlcance(r) && existsSync(join(RAIZ, r)))
    .flatMap((r) => revisar(r, readFileSync(join(RAIZ, r), 'utf8'), tokens))
}

function revisarStaged() {
  const git = (...a) => execFileSync('git', a, { cwd: RAIZ, encoding: 'utf8' })
  const tokens = leerTokens(git('show', `:${TOKENS}`))
  return git('diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z')
    .split('\0')
    .filter((r) => r && enAlcance(r))
    .flatMap((r) => revisar(r, git('show', `:${r}`), tokens))
}

/** El archivo tal como quedaría si se aplica la herramienta. */
function propuesta({ tool_name, tool_input }) {
  const { file_path, content, old_string, new_string, replace_all } = tool_input
  const ruta = relative(RAIZ, resolve(RAIZ, file_path)).replaceAll('\\', '/')
  if (!enAlcance(ruta)) return null
  if (tool_name === 'Write') return { ruta, contenido: content }
  const actual = readFileSync(resolve(RAIZ, file_path), 'utf8').replace(/\r\n/g, '\n')
  const viejo = old_string.replace(/\r\n/g, '\n')
  const contenido = replace_all
    ? actual.split(viejo).join(new_string)
    : actual.replace(viejo, () => new_string)
  return { ruta, contenido }
}

function informar(fallos, encabezado) {
  if (!fallos.length) return 0
  console.error(`regla-tokens: ${encabezado}`)
  for (const f of fallos.slice(0, 40)) console.error(`- ${f}`)
  if (fallos.length > 40) console.error(`… y ${fallos.length - 40} más.`)
  console.error(`Los tokens están en ${TOKENS}. Si falta uno, preguntá: no lo inventes ni cambies la regla.`)
  return 2
}

function main(modo) {
  if (modo === '--instalar') {
    try {
      execFileSync('git', ['config', 'core.hooksPath', '.githooks'], { cwd: RAIZ })
      chmodSync(join(RAIZ, '.githooks/pre-commit'), 0o755)
    } catch {
      // Sin repositorio git (por ejemplo, al instalar desde un zip) no hay nada que activar.
    }
    return 0
  }
  if (modo === '--hook') {
    const cambio = propuesta(JSON.parse(readFileSync(0, 'utf8')))
    if (!cambio) return 0
    return informar(revisar(cambio.ruta, cambio.contenido), 'cambio rechazado, no se escribió nada.')
  }
  if (modo === '--stop') {
    // Si ya se le pidió corregir una vez, no se entra en un bucle: queda el commit y GitHub.
    if (JSON.parse(readFileSync(0, 'utf8')).stop_hook_active) return 0
    return informar(revisarProyecto(), 'quedan valores escritos a mano. Corregilos antes de terminar.')
  }
  const fallos = modo === '--staged' ? revisarStaged() : revisarProyecto()
  const codigo = informar(fallos, `${fallos.length} problema(s).`)
  if (!codigo) console.log('regla-tokens: sin problemas.')
  return codigo
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exitCode = main(process.argv[2])
  } catch (error) {
    // Ante un error propio se rechaza: es preferible a dejar pasar sin revisar.
    console.error(`regla-tokens no pudo revisar: ${error.message}`)
    process.exitCode = 2
  }
}
