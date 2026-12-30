# Accesibilidad

## Fuentes, en orden

1. El patrón de la [APG](https://www.w3.org/WAI/ARIA/apg/patterns/). Si existe,
   se cumple.
2. HTML nativo y la especificación WAI-ARIA.
3. WCAG 2.2 AA.
4. La documentación de React Aria del componente.
5. La ficha de Figma (nombre accesible, teclado, estados).

WCAG 2.2 AA y `AGENTS.md` valen siempre, haya o no patrón.

Primera regla de la APG: [mejor sin ARIA que con ARIA mal
puesto](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/). Un `role` es
una promesa de teclado y estados que hay que cumplir.

## Mapa de patrones

| Figma | Patrón APG (ruta bajo `/patterns/`) |
| --- | --- |
| Botón | `button` |
| Diálogo de confirmación | `alertdialog` y `dialog-modal` |
| Checkbox | `checkbox` |
| Radio button, Toggle | `radio` |
| Selector de destino | `combobox` |
| Selector de fecha | `dialog-modal`, `grid` y el ejemplo de selector de fecha |
| Counter | `spinbutton` |
| Breadcrumb, Enlace | `breadcrumb`, `link` |
| Selector de asientos | `grid` |
| Campo de texto | Sin patrón |
| Toast | Sin patrón; el más cercano es `alert` |

Para otro componente, buscá en el índice por comportamiento, no por nombre.

## Cómo llenar el contrato

Un requisito por fila, concreto y observable. Cubrí:

- **T, teclado:** cada tecla del patrón, orden de tabulación (que coincida con
  el visual), foco inicial y a dónde vuelve.
- **R, roles y estados:** rol, nombre accesible, descripción, estados ARIA y
  qué cambia en cada uno.
- **V, visual:** foco visible, área de 44 × 44 px, contraste, que el estado no
  dependa solo del color, zoom y reflujo, movimiento reducido si hay animación.
- **L, lector de pantalla:** qué se oye en cada momento. Ver
  `lector-de-pantalla.md`. Al menos una fila `prueba` y una `a mano` (NVDA).
- **M, a mano:** lo demás que solo puede juzgar una persona.

Comprobación: `prueba`, `a mano` o `excepción`. Todo lo que se pueda observar
en el DOM, con el teclado o midiendo es `prueba`.

## Cómo probar

Consultá por rol y nombre (`getByRole`): si la consulta no encuentra el
elemento, el lector tampoco.

```ts
await step('[T1] Escape cierra y devuelve el foco', async () => {
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
  await expect(disparador).toHaveFocus()
})
```

Lo que se abre fuera de la historia (diálogos, listas) se busca con `screen`.

Límites que hay que decir en el informe:

- `userEvent` **simula** el teclado; no reemplaza recorrerlo en el navegador.
- axe detecta solo una parte de los problemas (Storybook cita hasta un 57 % de
  WCAG) y no evalúa estados que ninguna historia muestre.
- Que un atributo esté bien no prueba qué anuncia cada lector.

## Diferencias conocidas

- React Aria no pone `aria-modal="true"` en sus diálogos; aísla el resto de la
  página con `inert`. La APG pide el atributo. Tratalo como conflicto.
- Una región viva tiene que existir **antes** de que cambie su contenido; si se
  monta junto con el mensaje, puede no anunciarse.
