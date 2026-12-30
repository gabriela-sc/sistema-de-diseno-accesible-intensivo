# Documentación

Un `Componente.mdx` junto al componente, adjunto a sus historias con
`<Meta of={…} />`. Apartados, en este orden y con estos títulos:

1. Cuándo usarlo
2. Ejemplo
3. Variantes y estados
4. Anatomía
5. Especificación
6. Hacé y evitá
7. Accesibilidad
8. Código

Los textos salen de la ficha de Figma y del contrato; si se contradicen,
preguntá. Voseo y frases cortas.

## Cuidado visual

- Usá `Tabla` y `HaceEvita` de `src/documentacion/Documentacion.tsx`. Las
  tablas en Markdown no se ven: el MDX de este proyecto no las interpreta.
- Para una pieza nueva de documentación, sumala ahí, solo con tokens.
- Los ejemplos son historias (`<Canvas of={…} />`), no copias dibujadas: así no
  se desactualizan.
- Revisá la página en el navegador, también en ventana angosta: sin desbordes,
  con títulos en orden.

## Especificación y accesibilidad

- **Especificación:** `<Controls />` y una tabla de partes con sus tokens.
- **Accesibilidad:** patrón con enlace y fecha, tabla de teclado, roles,
  tabla «Momento / Qué se oye» (aclarando que es un lector simulado), excepciones con motivo y lo que se prueba a mano. Sin afirmar que
  cumple algo que no se probó.
