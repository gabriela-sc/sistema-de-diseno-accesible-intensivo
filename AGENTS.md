# Sistema de diseño TrenesArg

Librería de componentes accesibles para la compra de pasajes de tren de
TrenesArg, construida con React, TypeScript y Storybook.

## Reglas del diseño

- El diseño es la fuente de verdad y está en Figma:
  https://www.figma.com/design/MTB38dteh7XcW91BChXloj/Sistema-de-Dise%C3%B1o
- Usamos siempre los mismos nombres que en Figma, tanto en los tokens como en
  los componentes y en sus propiedades.
- Solo se usan tokens: nada de valores en crudo ni medidas escritas a mano.
- Si el código y Figma no coinciden, pregunta antes de cambiar nada.

## Cómo trabajamos

- Las variables de Figma son la fuente de los tokens y sus componentes, la
  referencia del aspecto.
- Antes de crear o cambiar un componente, lee su ficha en Figma (la página
  marcada con ↳) y la página «Documentacion».
- React con Vite. Los componentes viven en `src/components/<Nombre>/`, con su
  `.tsx`, su `.css` y sus stories. Se exportan desde `src/index.ts`.
- Cada componente tiene sus stories en Storybook, una por estado importante.
- Trabaja siempre en una rama; nunca hagas commit en la rama principal.
- Los textos de la interfaz usan voseo, como en Figma («Elegí», «Revisá»).

## Tokens

- Viven en `src/styles/tokens.css`.
- El nombre en CSS sale del de Figma: la barra pasa a guion y se agregan dos
  guiones delante. `color/action` es `--color-action`; `space/4` es `--space-4`.
- La paleta es «TrenesArg · Color» (`azul-600` es `--azul-600`). Los
  componentes no la usan: usan los roles de «TrenesArg · Color semántico».
- Medidas y radios salen de «TrenesArg · Medidas».
- Tipografía: Inter, un token por estilo de texto de Figma
  (`TrenesArg / Botón` es `--trenesarg-boton`, sin tildes).
- `tokens.css` es el único archivo con valores en crudo.
- La documentación visual está en `src/fundamentos/` (página «Fundamentos»).

## regla-tokens

`scripts/regla-tokens.mjs` impide escribir colores, medidas y tipografías a
mano. Se ejecuta antes de cada edición y al terminar (hooks de Claude Code), en
cada commit (`.githooks/`, se activa con `npm install`) y en GitHub.

- Si rechaza un cambio, usá el token que corresponde. Si no existe, preguntá:
  no lo inventes en `tokens.css`.
- No la esquives escribiendo archivos desde la terminal, con `--no-verify` ni
  cambiando la regla o sus excepciones sin que te lo pidan.
- Revisar a mano: `npm run tokens`. Sus pruebas: `npm run test:reglas`.

## Componentes

Para los componentes publicados valen los nombres de «Qué se publica»; esta
tabla es la propuesta original de Figma. La base es la
biblioteca React Aria (`react-aria-components`).

| Figma | Código | Base de React Aria |
| --- | --- | --- |
| Botón y Botón de peligro | `Boton` | `Button` |
| Campo de texto | `CampoTexto` | `TextField` |
| Toast | `Aviso` | Región viva con `role="status"` |
| Toggle | `GrupoOpciones` | `RadioGroup` + `RadioField` |
| Counter | `CampoCantidad` | `NumberField` |
| Checkbox | `Casilla` | `Checkbox` |
| Radio button | `GrupoRadio` | `RadioGroup` + `RadioField` |
| Selector de destino | `SelectorDestino` | `ComboBox` |
| Selector de fecha | `SelectorFecha` | `DatePicker` + `Calendar` |
| Breadcrumb | `RutaNavegacion` | `Breadcrumbs` + `Breadcrumb` |
| Diálogo de confirmación | `Dialogo`, `DisparadorDialogo` | `Dialog` + `Modal`, con `role="alertdialog"` |
| Enlace | `Enlace` | `Link` |
| Selector de asientos | `SelectorAsientos` | `GridList` con `layout="grid"` |
| Asiento | `Asiento` | `GridListItem` |

## Qué se publica en Storybook

Además de «Fundamentos», estos componentes. Uno nuevo se publica solo si lo
piden, y se suma a esta tabla.

| Componente | En Figma | Estado |
| --- | --- | --- |
| Botón | Botón | Hecho |
| Campo de texto | Campo de texto | Hecho: `CampoDeTexto` |
| Tostada | Toast (página «Notificacion Tostada») | Hecho: `Tostada` |
| Checkbox | Checkbox | Hecho: `Checkbox` |
| Radio button | Radio button | Hecho: `RadioButton` y `GrupoRadioButton` |
| Diálogo | Diálogo de confirmación | Hecho: `Dialogo` |

## Estado actual

- Hechos: los tokens, «Fundamentos» y los seis componentes publicados.
- Propiedades como en Figma: `Style`, `Type`, `Status`, `MostrarCierre`,
  `Etiqueta`, `Descripción`, `Título` y `Texto`.
- Lo que en Figma es `State`, `Estado` o `Selección` se expresa con las
  propiedades de React Aria (`isDisabled`, `isInvalid`, `isSelected`) o sale de
  la interacción. `Valor` es `value`. «Mostrar descripción» y «Mostrar error»
  no existen: se muestran si se pasa el texto (`Descripción`, `Error`).
- Pendiente: las medidas `--pendiente-*` de `tokens.css` no son variables en
  Figma.
- Pendiente: el título del Diálogo no tiene estilo de texto en Figma (20 px,
  Semi Bold); usa `--trenesarg-subtitulo`.
- `Tostada` anuncia su mensaje al aparecer: confirmado a mano con NVDA el
  29 de diciembre de 2026. El resto de las frases de las historias «Lector»
  todavía no se comparó con NVDA.
- La fuente Inter se declara pero no se carga: si el equipo no la tiene
  instalada, se ve la del sistema.
- Figma ubica los componentes en `./ui`; este proyecto usa `src/components/`.

## Reglas de accesibilidad

- HTML semántico antes que ARIA: un botón es un `<button>`, un enlace es un `<a>`.
- Todo control tiene un nombre accesible, el que indica su ficha en Figma.
- Todo funciona con teclado y el foco siempre se ve (`--color-focus`,
  `--focus-width`).
- Solo se usan los roles de color, nunca la paleta directamente.
- Contraste: 4,5:1 en texto normal, 3:1 en texto grande y en bordes de controles.
  `--color-border-subtle` es decorativo; para delimitar un control usa
  `--color-border-control`.
- Los colores de estado van acompañados de texto o icono.
- Áreas de pulsación de al menos 44 × 44 px (`--size-target-min`).
- Cada componente con estado lo anuncia al lector de pantalla.
- Lo que no se pueda probar de forma automática, dilo y déjalo en una lista de
  comprobaciones con teclado.

## Componentes nuevos

Para crear o cambiar un componente en código se usa la skill
`skill-componente-storybook` (`.claude/skills/`). Antes de programar exige un
contrato de accesibilidad aprobado, basado en la
[APG](https://www.w3.org/WAI/ARIA/apg/patterns/). Incluye qué dice el lector de
pantalla, probado con un simulador (`src/pruebas/lector.ts`) y a mano con NVDA.

- No apagues reglas de accesibilidad ni aflojes pruebas para que pasen.
- GitHub ejecuta compilación, lint, pruebas y auditoría en cada pull request.

## Qué no se toca

- No instales dependencias nuevas sin preguntar.
- No leas ni crees archivos `.env` ni pegues claves en el código.
- No modifiques el archivo de Figma sin que te lo pidan.

## Storybook

Está publicado en https://sistema-de-diseno-accesible-intensi-indol.vercel.app
y Vercel lo actualiza con cada cambio que llega a `main` (`vercel.json`).

Para cada cambio visible (componente, story, estilo o token):

1. Antes de editar, mira qué componentes hay para reutilizar:
   `npx storybook tools docs list`.
2. Crea o actualiza las stories del componente.
3. Comprueba los tipos, el código y las pruebas: `npm run build`,
   `npm run lint` y `npm test`.
4. Revisa el resultado en Storybook (`npm run storybook`,
   http://localhost:6006), incluida la pestaña «Accessibility».

`npm test` ejecuta cada story como prueba en Chromium, con la comprobación de
accesibilidad de axe. La primera vez hay que instalar el navegador:
`npx playwright install chromium`.
