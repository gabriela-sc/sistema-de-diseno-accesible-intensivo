import type { ReactNode } from 'react'
import { Boton } from '../components/Boton/Boton'
import './Fundamentos.css'

/* Los valores no se escriben acá: se leen de los tokens ya cargados. */
const leer = (token: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(token).trim()

const aToken = (figma: string) => `--${figma.replaceAll('/', '-')}`

function contraste(a: string, b: string) {
  const luz = (token: string) => {
    const hex = leer(token)
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [claro, oscuro] = [luz(a), luz(b)].sort((x, y) => y - x)
  /* Se trunca, como en Figma: nunca se redondea hacia arriba */
  return `${(Math.floor(((claro + 0.05) / (oscuro + 0.05)) * 100) / 100).toFixed(2).replace('.', ',')}:1`
}

/* [nombre en Figma, color de paleta, uso, contraste] */
type Rol = [string, string, string, string]

const roles: Record<string, Rol[]> = {
  'Fondos': [
    ['color/background/page', 'gris-50', 'Fondo general de pantallas.', 'Contraste con color/text/primary: 14,26:1 · cumple AA para texto'],
    ['color/background/surface', 'blanco', 'Superficies y tarjetas.', 'Contraste con color/text/primary: 15,31:1 · cumple AA para texto'],
    ['color/background/info', 'azul-50', 'Fondo informativo.', 'Contraste con color/text/primary: 13,63:1 · cumple AA para texto'],
    ['color/background/disabled', 'gris-100', 'Superficie de control deshabilitado.', 'Contraste con color/text/disabled: 5,01:1 · cumple AA para texto'],
    ['color/overlay', 'azul-950-60', 'Velo detrás de diálogos.', 'Opacidad 60 %. No lleva texto directo encima.'],
  ],
  'Texto': [
    ['color/text/primary', 'gris-900', 'Texto principal y títulos.', 'Contraste sobre color/background/surface: 15,31:1 · cumple AA para texto'],
    ['color/text/secondary', 'gris-600', 'Texto secundario y ayudas.', 'Contraste sobre color/background/surface: 5,43:1 · cumple AA para texto'],
    ['color/text/disabled', 'gris-700', 'Texto de controles deshabilitados.', 'Contraste sobre color/background/disabled: 5,01:1 · cumple AA para texto'],
  ],
  'Acción y marca': [
    ['color/action', 'azul-600', 'Botones principales y enlaces.', 'Contraste sobre color/background/surface: 5,77:1 · cumple AA para texto'],
    ['color/on-action', 'blanco', 'Texto e iconos sobre acción.', 'Contraste sobre color/action: 5,77:1 · cumple AA para texto'],
    ['color/brand', 'azul-900', 'Identidad y títulos de marca.', 'Contraste sobre color/background/surface: 12,19:1 · cumple AA para texto'],
    ['color/focus', 'azul-600', 'Indicador de foco sobre fondos claros.', 'Contraste sobre color/background/page: 5,37:1 · cumple 3:1 (no textual). No usar sobre color/brand: 2,11:1.'],
  ],
  'Interacción': [
    ['color/action-hover', 'azul-700', 'Acción principal en hover.', 'Contraste con color/on-action: 7,80:1 · cumple AA para texto'],
    ['color/action-pressed', 'azul-800', 'Acción principal presionada.', 'Contraste con color/on-action: 10,02:1 · cumple AA para texto'],
    ['color/background-action-pressed', 'azul-100', 'Fondo presionado de acción secundaria.', 'Contraste con color/action: 4,54:1 · cumple AA para texto'],
    ['color/background-danger-pressed', 'rojo-100', 'Fondo presionado de acción de peligro.', 'Contraste con color/error: 5,01:1 · cumple AA para texto'],
  ],
  'Bordes': [
    ['color/border/subtle', 'gris-200', 'Separadores decorativos.', 'Contraste sobre color/background/surface: 1,38:1 · solo decorativo'],
    ['color/border/control', 'gris-600', 'Límite de controles.', 'Contraste sobre color/background/surface: 5,43:1 · cumple 3:1 (no textual)'],
  ],
  'Estados': [
    ['color/success', 'verde-700', 'Texto e icono de éxito.', 'Contraste sobre color/background/success: 4,75:1 · cumple AA para texto'],
    ['color/background/success', 'verde-50', 'Fondo para mensajes de éxito.', 'Contraste con color/text/primary: 13,70:1 · cumple AA para texto'],
    ['color/error', 'rojo-700', 'Texto e icono de error.', 'Contraste sobre color/background/error: 5,79:1 · cumple AA para texto'],
    ['color/background/error', 'rojo-50', 'Fondo para mensajes de error.', 'Contraste con color/text/primary: 13,48:1 · cumple AA para texto'],
    ['color/warning', 'ambar-800', 'Texto e icono de advertencia.', 'Contraste sobre color/background/warning: 6,73:1 · cumple AA para texto'],
    ['color/background/warning', 'ambar-50', 'Fondo para mensajes de advertencia.', 'Contraste con color/text/primary: 14,26:1 · cumple AA para texto'],
  ],
}

const paleta = [
  'azul-900',
  'azul-600',
  'azul-50',
  'blanco',
  'gris-50',
  'gris-900',
  'gris-600',
  'gris-200',
  'verde-700',
  'rojo-700',
  'ambar-800',
  'gris-100',
  'gris-700',
  'verde-50',
  'rojo-50',
  'ambar-50',
  'azul-700',
  'azul-800',
  'azul-100',
  'rojo-100',
  'azul-950-60',
]

/* [estilo en Figma, token, peso y tamaño, ejemplo] */
const tipografia = [
  ['Título de página', 'titulo-de-pagina', 'Bold 36 px'],
  ['Título de sección', 'titulo-de-seccion', 'Bold 24 px'],
  ['Subtítulo', 'subtitulo', 'Bold 17 px'],
  ['Cuerpo', 'cuerpo', 'Regular 16 px'],
  ['Campo', 'campo', 'Regular 14 px'],
  ['Etiqueta', 'etiqueta', 'Medium 14 px'],
  ['Botón', 'boton', 'Bold 14 px'],
  ['Ayuda', 'ayuda', 'Regular 14 px'],
  ['Valor', 'valor', 'Medium 16 px', '1'],
]

const espacios = ['space/1', 'space/2', 'space/3', 'space/4', 'space/6', 'space/8']

const radios = [
  ['radius/small', 'Casillas y enlaces del breadcrumb.'],
  ['radius/control', 'Botones, campos y notificaciones.'],
  ['radius/medium', 'Contador, diálogo y asientos.'],
  ['radius/surface', 'Calendario desplegado e indicadores de foco.'],
]

/* [texto, fondo, mínimo exigido] */
const pares = [
  ['color/text/primary', 'color/background/surface', '4,5:1'],
  ['color/text/secondary', 'color/background/surface', '4,5:1'],
  ['color/text/disabled', 'color/background/disabled', '4,5:1'],
  ['color/action', 'color/background/surface', '4,5:1'],
  ['color/on-action', 'color/action', '4,5:1'],
  ['color/success', 'color/background/success', '4,5:1'],
  ['color/error', 'color/background/error', '4,5:1'],
  ['color/warning', 'color/background/warning', '4,5:1'],
  ['color/border/control', 'color/background/surface', '3:1'],
]

function Muestra({ figma, detalle, uso, nota }: { figma: string; detalle?: string; uso?: string; nota?: string }) {
  const token = aToken(figma)
  return (
    <li className="ta-fund__muestra">
      <div className="ta-fund__color" style={{ background: `var(${token})` }} />
      <div className="ta-fund__datos">
        <strong>{figma}</strong>
        <span>{leer(token).toUpperCase()} · var({token})</span>
        {detalle && <span>Paleta: {detalle}</span>}
        {uso && <p>{uso}</p>}
        {nota && <span>{nota}</span>}
      </div>
    </li>
  )
}

function Seccion({ titulo, intro, children }: { titulo: string; intro?: string; children: ReactNode }) {
  return (
    <section>
      <h2>{titulo}</h2>
      {intro && <p>{intro}</p>}
      {children}
    </section>
  )
}

export function Fundamentos() {
  return (
    <div className="ta-fund">
      <h1>Fundamentos</h1>

      <Seccion
        titulo="Cómo se usa"
        intro="El diseño es la fuente de verdad y está en Figma. El nombre de cada token sale del de Figma: la barra se cambia por un guion y se agregan dos guiones delante. color/action es --color-action."
      >
        <ul>
          <li><b>Usá roles, no paleta.</b> La paleta puede cambiar; el rol no.</li>
          <li><b>Usá los componentes, no los redibujes.</b> Si falta una variante, se agrega al componente.</li>
          <li><b>Todo control tiene nombre.</b> Cada botón, campo, enlace y casilla lleva un nombre accesible.</li>
        </ul>
      </Seccion>

      <Seccion
        titulo="Color"
        intro="Los componentes usan siempre un rol, nunca un color de la paleta. Cada rol apunta a un color de la paleta y llega al código como variable CSS."
      >
        {Object.entries(roles).map(([grupo, lista]) => (
          <div key={grupo}>
            <h3>{grupo}</h3>
            <ul className="ta-fund__grilla">
              {lista.map(([figma, alias, uso, nota]) => (
                <Muestra key={figma} figma={figma} detalle={alias} uso={uso} nota={nota} />
              ))}
            </ul>
          </div>
        ))}
        <h3>Criterios de uso</h3>
        <ul>
          <li>Los componentes usan siempre un rol, nunca un color de la paleta.</li>
          <li>El borde sutil no identifica por sí solo un control. Usá el borde de control cuando el límite sea necesario para reconocerlo.</li>
          <li>Los colores de estado se acompañan con texto o iconos.</li>
          <li>El indicador de foco permanece visible y separado de hover y presión.</li>
          <li>El logo y el fondo ilustrado usan colores propios de la pieza: no son roles ni se reutilizan en la interfaz.</li>
        </ul>
      </Seccion>

      <Seccion
        titulo="Paleta"
        intro="Colección TrenesArg · Color. Es la base de los roles: no se usa directamente en los componentes."
      >
        <ul className="ta-fund__grilla">
          {paleta.map((figma) => <Muestra key={figma} figma={figma} />)}
        </ul>
      </Seccion>

      <Seccion titulo="Tipografía" intro="Estilos compartidos en Inter para títulos, contenido y controles.">
        <table>
          <thead><tr><th>Estilo</th><th>Token</th><th>Ejemplo</th></tr></thead>
          <tbody>
            {tipografia.map(([nombre, token, detalle, ejemplo = 'Comprá tu pasaje']) => (
              <tr key={token}>
                <td>{nombre} · {detalle}</td>
                <td><code>--trenesarg-{token}</code></td>
                <td style={{ font: `var(--trenesarg-${token})` }}>{ejemplo}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>Aplicá los estilos compartidos en lugar de modificar tamaño y peso manualmente.</p>
      </Seccion>

      <Seccion
        titulo="Espacio y forma"
        intro="Los espacios salen de una escala corta con base de 4 px. Radios, foco y tamaño mínimo son variables de TrenesArg · Medidas."
      >
        <h3>Espacio</h3>
        <table>
          <tbody>
            {espacios.map((figma) => (
              <tr key={figma}>
                <td>{figma} · {leer(aToken(figma))}</td>
                <td><div className="ta-fund__espacio" style={{ width: `var(${aToken(figma)})` }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>Radio</h3>
        <table>
          <tbody>
            {radios.map(([figma, uso]) => (
              <tr key={figma}>
                <td><div className="ta-fund__radio" style={{ borderRadius: `var(${aToken(figma)})` }} /></td>
                <td>{figma} · {leer(aToken(figma))}</td>
                <td>{uso}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>Foco</h3>
        <div className="ta-fund__foco"><Boton>Continuar</Boton></div>
        <p>focus/width · {leer('--focus-width')}. El anillo usa color/focus y se separa 2 px del control. En el breadcrumb y en el cierre de la notificación se dibuja sobre el borde. Tiene que mantener un contraste suficiente.</p>
        <h3>Objetivo mínimo</h3>
        <div className="ta-fund__objetivo" />
        <p>size/target-min · {leer('--size-target-min')}. Los controles que se pueden pulsar miden al menos 44 × 44 px. Hoy no lo cumplen los enlaces (19 a 24 px de alto) ni los días del calendario (36 × 36 px).</p>
      </Seccion>

      <Seccion
        titulo="Accesibilidad"
        intro="Comprobá el contraste en cada estado, proporcioná foco visible, soporte de teclado y etiquetas claras."
      >
        <p>Contraste calculado a partir de los tokens. Si cambian fondos, opacidad o estados, se vuelve a verificar.</p>
        <table>
          <thead><tr><th>Texto o borde</th><th>Fondo</th><th>Contraste</th><th>Mínimo</th></tr></thead>
          <tbody>
            {pares.map(([frente, fondo, minimo]) => (
              <tr key={frente + fondo}>
                <td>{frente}</td>
                <td>{fondo}</td>
                <td>{contraste(aToken(frente), aToken(fondo))}</td>
                <td>{minimo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Seccion>
    </div>
  )
}
