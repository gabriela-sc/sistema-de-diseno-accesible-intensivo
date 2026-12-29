# Propuesta: que no se puedan escribir colores ni medidas a mano

Implementada como `regla-tokens` (`scripts/regla-tokens.mjs`).

## 1. Punto de partida

Revisé `src/`: fuera de `tokens.css` **no hay** colores ni medidas con `px`,
`rem` o `em`. La regla puede ser estricta desde el primer día, sin limpiar
antes. Sí hay tres cosas que una regla ingenua no vería:

- `tokens.css` tiene medidas `--pendiente-*` (no son variables en Figma), usadas
  13 veces. Un agente podría «cumplir» inventando otro token ahí.
- El icono de cerrar del `Dialogo` tiene `width="24"` y `height="24"`: medidas a
  mano, sin unidad.
- En React, `style={{ padding: 12 }}` son 12 px sin escribir `px`.

## 2. Un solo comprobador, en cuatro momentos

Un script propio, `scripts/comprobar-tokens.mjs`, sin dependencias. No busca
valores prohibidos: **exige** que cada propiedad controlada use `var(--token)` o
un valor de una lista corta. Así también frena `red`, `white`, `calc(8px * 2)` o
`var(--x, #fff)`.

| Momento | Qué hace | A quién alcanza | Se puede saltar |
| --- | --- | --- | --- |
| [Hook `PreToolUse`](https://code.claude.com/docs/en/hooks) en `Edit` y `Write` | Rechaza el cambio **antes** de que se escriba y le explica al agente qué token usar | Claude Code | Sí: escribiendo con la terminal |
| Hook `Stop` | Al terminar, revisa todo el proyecto y no deja cerrar si hay faltas | Claude Code | Sí, tras varios intentos o desactivando hooks |
| `git` `pre-commit` | Impide el commit | Personas y cualquier agente | Sí, con `--no-verify` |
| GitHub: control en la pull request y fusión bloqueada | Impide que llegue a `main` | Todos | Solo cambiando los ajustes del repositorio |

Ninguna comprobación en tu equipo es infalible. Las tres primeras corrigen
pronto; **la garantía real es la cuarta**.

Los hooks van en `.claude/settings.json`, dentro del repositorio, así que los
recibe todo el equipo al confiar en la carpeta.

Además, para que no se pueda «arreglar» la regla en vez del código:

- Editar `tokens.css` pide tu confirmación.
- Editar el comprobador, los hooks o `settings.json` pide tu confirmación.
- No existen comentarios para desactivar la regla.

## 3. Qué se controla

### Lo que pediste

| Regla | Ejemplo que se rechaza |
| --- | --- |
| Colores: solo roles `--color-*` | `#1769aa`, `rgb(…)`, `white`, `var(--azul-600)` |
| Espacios: solo `--space-*` | `padding: 12px`, `gap: 1rem`, `margin: 0.5em` |
| También fuera del CSS | `style={{ padding: 12 }}`, `width="24"` |

Valores que sí se permiten: `0`, `auto`, `none`, `100%`, `50%`, `inherit`,
`transparent` y `currentColor`.

### Extras que recomiendo

| Regla | Por qué |
| --- | --- |
| Tipografía solo con `--trenesarg-*` | Es donde más se improvisa (`font-size`, `font-weight`) |
| Radios, bordes, contorno de foco y tamaños con token | Son medidas igual que los espacios |
| El token existe y es del tipo correcto | Un nombre mal escrito no da error: el estilo desaparece. Y `gap: var(--radius-small)` no tiene sentido |
| No definir variables CSS fuera de `tokens.css` | Evita esconder un valor en `--mi-espacio: 13px` |
| No crear `--pendiente-*` nuevos | Los actuales quedan en una lista cerrada |
| Sombras, `z-index`, opacidad y duraciones: prohibidos hasta que haya token | Hoy no existen en Figma |
| Sin `!important` | Tapa los tokens y rompe las variantes |
| `outline: none` solo si hay otro indicador de foco | Accesibilidad. `CampoDeTexto` ya usa `outline: 0`: hay que comprobarlo |
| Animaciones solo con `prefers-reduced-motion` | Accesibilidad |

## 4. Alternativa: Stylelint

[Stylelint](https://stylelint.io/) es el estándar para revisar CSS y, con un
complemento, puede exigir variables. No lo recomiendo aquí: añade dependencias y
no revisa los estilos escritos en `.tsx`. El script propio tiene a cambio que
mantenerse, y por eso llevaría sus pruebas.

## 5. Riesgos

- **Que el hook no se ejecute y nadie se entere.** Si no encuentra `node`, el
  cambio pasa igual. En este equipo ya hubo terminales sin `node` en la ruta. La
  instalación termina con una falta puesta a propósito, para ver que la rechaza.
- **Falsos positivos.** Las `@media` no admiten `var()`: si algún día hay puntos
  de corte, habrá que decidirlo.
- **No compara con Figma.** Comprueba que se usen tokens, no que sean los
  correctos ni que `tokens.css` esté al día.

## 6. Decisiones

| # | Decisión | Recomendación |
| --- | --- | --- |
| 1 | ¿Rechazar antes de escribir o avisar después? | Rechazar antes |
| 2 | ¿Qué hacer con `tokens.css`? | Que pida confirmación, sin prohibirlo: hay que sincronizarlo con Figma |
| 3 | ¿Y los `--pendiente-*`? | Lista cerrada hasta que sean variables en Figma |
| 4 | El icono de 24 px del `Dialogo` | Crear en Figma una medida de icono; mientras, excepción anotada |
| 5 | ¿Qué extras entran? | Todos |

El control de GitHub depende de publicar `.github/workflows/pruebas.yml`, que
sigue sin publicar junto con `skill-componente-storybook`.
