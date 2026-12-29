---
name: crear-componente-figma
description: >
  Crea un componente nuevo del sistema de diseño TrenesArg en Figma, con sus
  variantes y su ficha de documentación. Usala siempre que pidan crear, agregar,
  sumar o diseñar un componente o una ficha en Figma, aunque no digan «skill»
  (por ejemplo, «necesitamos un selector de clase» o «armá la tarjeta de
  servicio en el sistema»). No sirve para programar componentes en React, para
  publicarlos en Storybook ni para diseñar pantallas completas.
---

# Crear un componente en Figma

Cada componente del sistema tiene dos partes: el componente en la página
«Componentes» y su ficha en una página «↳ Nombre». El trabajo termina cuando
existen las dos y pasan la revisión.

Archivo de Figma: clave `MTB38dteh7XcW91BChXloj`. Si piden probar en una copia,
usá la clave de la copia.

Antes de llamar a `use_figma`, cargá la skill `figma-use`, y
`figma-generate-library` antes de crear el componente. Explican la API; acá está
solo lo propio de este sistema.

## Reglas fijas

- **Solo se crea.** No modifiques ni borres nada que ya exista en el archivo: lo
  usa el equipo y el código depende de sus nombres.
- **No crees variables ni estilos.** Si falta uno, preguntá. Un token nuevo es
  una decisión de diseño.
- **No uses** la colección «Prototipo · Estado».
- **Leé Figma cada vez.** Los nombres de colores y variables cambian; no los
  tomes de memoria, de este archivo ni de `tokens.css`.
- La fila en «Documentacion» se agrega solo si la aprueban en el paso 3.
- El código y Storybook quedan fuera. Podés ofrecerlos al terminar.

## Flujo

### 1. Entender el pedido

Necesitás: nombre, para qué sirve, cuándo usar otra cosa, variantes, estados,
contenido editable y comportamiento con teclado. Deducí lo que puedas de
componentes parecidos y preguntá solo lo que cambie el resultado.

### 2. Inspeccionar (solo lectura)

- Que no exista ya un componente que resuelva lo mismo. Si existe, decilo antes
  de seguir.
- Qué componentes se pueden usar como instancia (un botón nunca se redibuja).
- Variables de «TrenesArg · Color semántico» y «TrenesArg · Medidas», y estilos
  de texto `TrenesArg / …`.
- Una ficha de un componente parecido, con captura, como referencia visual. La
  plantilla de `references/ficha.md` manda cuando la ficha difiera: las actuales
  tienen inconsistencias que no hay que copiar.

### 3. Proponer y esperar aprobación

Leé `references/componente.md` y mostrá en el chat:

- nombre, propiedades y valores, y cuántas variantes salen;
- anatomía (capas numeradas);
- componentes que se reutilizan y tokens principales;
- textos de la ficha: descripción, Hacé, Evitá y accesibilidad;
- si hace falta la fila en «Documentacion».

No escribas en Figma hasta que aprueben. Cambiar una tabla cuesta mucho menos
que rehacer un conjunto de variantes.

### 4. Construir el componente

En la página «Componentes», debajo del último elemento, siguiendo
`references/componente.md`.

### 5. Revisar el componente

Sacá una captura, comparala con la propuesta y mostrala. Si hay algo dudoso,
esperá respuesta antes de armar la ficha, porque la ficha usa sus instancias.

### 6. Construir la ficha

Usá `scripts/construir-ficha.js`: escribí los datos como `const DATA = {…};`,
pegá debajo el script completo y ejecutalo con `use_figma`. El formato de `DATA`
está al principio del script. Si necesita un apartado que el script no cubre,
agregalo en una llamada aparte, con el mismo estilo.

### 7. Auditar

Ejecutá `scripts/auditar.js` (solo lee) con
`const DATA = { componentId, fichaId };` delante. Corregí todos los `errores` en
lo que creaste, revisá cada uno de los `avisos` y volvé a ejecutar. Después mirá
una captura de la ficha completa: la auditoría no detecta textos cortados ni
superposiciones.

### 8. Informar

Qué se creó, con enlaces a los nodos; qué avisos quedan y por qué; qué hay que
probar a mano (lector de pantalla, teclado, que ningún estado dependa solo del
color).
