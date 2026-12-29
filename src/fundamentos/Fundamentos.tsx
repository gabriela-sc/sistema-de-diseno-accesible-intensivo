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
  return `${((claro + 0.05) / (oscuro + 0.05)).toFixed(2).replace('.', ',')}:1`
}

/* [nombre en Figma, alias de paleta, uso] */
type Rol = [string, string, string?]

const roles: Record<string, Rol[]> = {
  Fondos: [
    ['color/background/page', 'surface/canvas', 'Fondo general de pantallas.'],
    ['color/background/surface', 'surface/white', 'Superficies y tarjetas.'],
    ['color/background/info', 'brand/sky', 'Fondo informativo.'],
    ['color/background/disabled', 'surface/disabled', 'Superficie de control deshabilitado.'],
  ],
  Texto: [
    ['color/text/primary', 'text/primary', 'Texto principal sobre blanco: 15,31:1.'],
    ['color/text/secondary', 'text/secondary', 'Texto secundario sobre blanco: 5,44:1.'],
    ['color/text/disabled', 'text/disabled', 'Sobre fondo deshabilitado: 5,01:1.'],
  ],
  'Acción y marca': [
    ['color/action', 'brand/blue', 'Acciones y enlaces sobre blanco: 5,77:1.'],
    ['color/on-action', 'surface/white', 'Texto sobre acción: 5,77:1.'],
    ['color/brand', 'brand/navy', 'Identidad y títulos de marca.'],
    ['color/focus', 'brand/blue', 'Indicador de foco; mantenerlo visible.'],
  ],
  Bordes: [
    ['color/border/subtle', 'border/default', 'Separadores decorativos; 1,38:1 sobre blanco.'],
    ['color/border/control', 'text/secondary', 'Límite de controles; 5,44:1 sobre blanco.'],
  ],
  Estados: [
    ['color/success', 'status/success', 'Texto de éxito sobre su fondo: 4,76:1.'],
    ['color/background/success', 'surface/success', 'Fondo para mensajes de éxito.'],
    ['color/error', 'status/error', 'Texto de error sobre su fondo: 5,79:1.'],
    ['color/background/error', 'surface/error', 'Fondo para mensajes de error.'],
    ['color/warning', 'status/warning-text', 'Texto e icono de aviso: 6,74:1 sobre su fondo.'],
    ['color/background/warning', 'surface/warning', 'Fondo para mensajes de advertencia.'],
  ],
  'Colores de interacción': [
    ['color/action-hover', 'interaction/blue-hover'],
    ['color/action-pressed', 'interaction/blue-pressed'],
    ['color/background-action-pressed', 'interaction/blue-soft-pressed'],
    ['color/background-danger-pressed', 'interaction/red-soft-pressed'],
  ],
}

const paleta = [
  'brand/navy', 'brand/blue', 'brand/sky', 'brand/gold',
  'surface/white', 'surface/canvas', 'surface/disabled',
  'surface/success', 'surface/error', 'surface/warning',
  'text/primary', 'text/secondary', 'text/disabled', 'border/default',
  'status/success', 'status/error', 'status/warning', 'status/warning-text',
  'interaction/blue-hover', 'interaction/blue-pressed',
  'interaction/blue-soft-pressed', 'interaction/red-soft-pressed',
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

function Muestra({ figma, detalle, uso }: { figma: string; detalle?: string; uso?: string }) {
  const token = aToken(figma)
  return (
    <li className="ta-fund__muestra">
      <div className="ta-fund__color" style={{ background: `var(${token})` }} />
      <div className="ta-fund__datos">
        <strong>{figma}</strong>
        <span>{leer(token).toUpperCase()} · var({token})</span>
        {detalle && <span>Alias de {detalle}</span>}
        {uso && <p>{uso}</p>}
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
        intro="Usá roles semánticos para definir la función de cada color. Los roles se vinculan a la paleta existente de Trenes Argentinos y tienen un nombre para código."
      >
        {Object.entries(roles).map(([grupo, lista]) => (
          <div key={grupo}>
            <h3>{grupo}</h3>
            {grupo === 'Colores de interacción' && (
              <p>Roles para distinguir hover y presión. El indicador de foco permanece visible y separado de estos estados.</p>
            )}
            <ul className="ta-fund__grilla">
              {lista.map(([figma, alias, uso]) => (
                <Muestra key={figma} figma={figma} detalle={alias} uso={uso} />
              ))}
            </ul>
          </div>
        ))}
        <h3>Criterios de uso</h3>
        <ul>
          <li>El borde sutil no identifica por sí solo un control. Usá el borde de control cuando el límite sea necesario para reconocerlo.</li>
          <li>Los colores de estado se acompañan con texto o iconos.</li>
          <li>El dorado de marca queda fuera de esta paleta de interfaz: no aparece en los componentes actuales.</li>
          <li>La advertencia usa un único color oscuro para texto e icono. Las variables antiguas se conservan mientras existan referencias.</li>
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
