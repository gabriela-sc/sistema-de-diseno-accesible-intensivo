# Lector de pantalla

Cada componente tiene requisitos `L` (qué se oye) con sus pruebas. Se usa el
lector simulado [Guidepup](https://github.com/guidepup/virtual-screen-reader) a
través de `src/pruebas/lector.ts`, y después se contrasta a mano con NVDA.

## De dónde sale lo que se espera oír

La APG no dicta frases: define **roles, nombres, estados, descripciones y
foco**. Lo esperado se deduce de ahí, antes de programar:

1. La página del patrón en la APG: «WAI-ARIA Roles, States, and Properties» y
   «Keyboard Interaction».
2. WCAG 2.2: 1.3.1 (relaciones), 3.3.1 (errores), 4.1.2 (nombre, rol, valor) y
   4.1.3 (mensajes de estado).
3. [ARIA-AT](https://aria-at.w3.org/), si cubre el patrón: qué hacen los
   lectores reales.
4. La ficha de Figma, para los textos.

## Momentos que se revisan

| Momento | Qué tiene que oírse |
| --- | --- |
| Llegar con el foco | Rol, nombre, estado y descripción |
| Cambiar de estado | El estado nuevo (marcado, expandido, seleccionado, valor) |
| Error | Que no es válido y el mensaje |
| Deshabilitado | Que está deshabilitado |
| Abrir | Rol, título, descripción y el elemento enfocado |
| Cerrar | El elemento al que vuelve el foco |
| Mensaje que aparece solo | El mensaje, sin mover el foco |
| Lectura con el cursor | Orden lógico, sin decorativos ni contenido oculto |

Se omiten los momentos que el componente no tiene, diciéndolo en el contrato.

Por patrón, además de lo anterior (confirmalo en la página, que manda):

| Patrón | No olvidar |
| --- | --- |
| `alertdialog`, `dialog-modal` | Título y descripción al abrir; el fondo no se lee |
| `alert`, mensajes de estado | La región existe antes del mensaje |
| `checkbox`, `radio`, `switch` | Marcado y no marcado; nombre del grupo |
| `combobox` | Expandido, opción activa, cantidad de resultados |
| `spinbutton` | Valor, mínimo y máximo |
| `grid` | Fila, columna y seleccionado |
| `breadcrumb` | Nombre de la navegación y página actual |

## Cómo escribir la prueba

```ts
await conLector(async ({ oir }) => {
  await step('[L1] Al llegar se oye el rol y el nombre', async () => {
    await oir(() => userEvent.tab(), 'button, Comprar pasaje')
  })
})
```

Las historias aíslan el componente; lo que se abre se busca igual, porque el
lector escucha toda la página. Para comprobar que algo **no** se lee, usá
`leer()` y mirá el resultado.

## Reglas

- La frase esperada sale del contrato. Si el simulador dice otra cosa, es un
  hallazgo: no copies su salida para que la prueba pase.
- Las palabras de rol y estado salen en inglés («button», «not checked»,
  «polite: …»); los textos del producto, en español.
- Un mensaje que aparece solo se prueba **haciéndolo aparecer** con el lector
  encendido. Una historia que ya lo muestra no prueba nada.
- Dentro de un `alertdialog` el simulador repite el título con cada cambio. No
  escribas pruebas que dependan de eso.
- El simulador no ve que una casilla o un radio nativo **cambie** de estado:
  sigue diciendo «not checked». Probá el estado con una historia que ya nazca
  marcada y dejá el cambio en la fila de NVDA.
- `leer()` recorre toda la página. Antes de afirmar que algo no se oye,
  comprobá en el mismo resultado algo que sí debe oírse.
- Sin fotos de la transcripción completa: se rompen con cualquier texto.
- Que pase no prueba lo que dicen NVDA, VoiceOver o TalkBack. Cada componente
  deja una fila `a mano` para NVDA, y no se marca hecha sin que alguien lo haga.
