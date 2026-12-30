# Historias

Formato [CSF 4](https://storybook.js.org/docs/writing-stories/csf):
`preview.meta()` y `meta.story()`, importando `#.storybook/preview`. Ante una
duda de API, consultá la documentación de Storybook 11; no la supongas.

## Qué historias

- Una `Predeterminada`, con controles.
- Una por cada valor de cada propiedad de variante de Figma y por cada estado
  importante (deshabilitado, error, abierto, seleccionado…), con los nombres de
  Figma. No todas las combinaciones.
- `TodasLasVariantes`: juntas, para revisar de un vistazo y para que axe las
  mida.
- Una o varias de interacción (`Teclado`, `Foco`), con `play` y un `step` por
  requisito.
- Una `Lector`, con los requisitos `L` (ver `lector-de-pantalla.md`).
- Los estados que solo aparecen al interactuar necesitan su historia: axe no
  revisa lo que no se ve.

Cada historia va en la tabla «Historias» del contrato.

## Buenas prácticas

- Una idea por historia, con un comentario `/** … */` que diga cuándo usar eso.
  Va a la documentación y a los manifiestos que leen los agentes.
- Contenido real del producto, en voseo. Nada de «Lorem» ni «Botón 1».
- Las acciones con `fn()`; comprobá que se llamen.
- `args` en vez de JSX a medida; `render` solo si hace falta composición.
- `await` en cada `userEvent` y `expect`.
- `argTypes` para que cada variante tenga su control, con `description`.
- Sin `autodocs`: la documentación es el `.mdx`, y no pueden convivir.
- Sin excepciones de a11y por historia, salvo una aprobada en el contrato y
  comentada en la línea de arriba.
