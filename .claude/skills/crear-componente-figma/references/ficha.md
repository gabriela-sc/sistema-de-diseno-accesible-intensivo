# Plantilla de la ficha

Página `↳ Nombre`, después de la última página `↳`. Frame `Ficha · Nombre` de
1600 px de ancho, fondo `color/background/surface`, margen de 64 px.

| Apartado | Contenido | Estilo de texto | Color |
| --- | --- | --- | --- |
| Cabecera | «Componente» | `Etiqueta` | `color/action` |
| | Nombre | `Título de página` | `color/text/primary` |
| | Para qué sirve y cuándo usar otra cosa | `Cuerpo` | `color/text/secondary` |
| Variantes | Párrafo y matriz con **todas** las variantes visibles | `Título de sección`, `Cuerpo`, `Etiqueta` | |
| Anatomía | Lienzo de 720 px con marcadores numerados y la lista al lado, también numerada | `Cuerpo` | |
| Uso | Tarjetas «Hacé» y «Evitá», cada una con ejemplo y una frase | `Subtítulo`, `Cuerpo` | `color/action`, `color/error` |
| Accesibilidad y código | Nombre accesible, Teclado, Estados, En código | `Subtítulo`, `Cuerpo` | |
| Cierre | «Validá la implementación con teclado y tecnologías de asistencia.» | `Ayuda` | `color/text/secondary` |

Todos los estilos llevan el prefijo `TrenesArg / `. Si un componente necesita un
apartado propio (como «Estados del asiento»), va entre Variantes y Anatomía.

La matriz admite hasta cuatro columnas. Con más estados, poné los estados en
las filas y los tipos en las columnas.

## Cómo escribir

- Voseo: «Usá», «Elegí», «Revisá».
- Frases cortas y concretas, con ejemplos del producto.
- **Descripción:** qué hace, y la alternativa («Si el destino es otra página,
  usá un enlace»).
- **Hacé / Evitá:** una regla cada uno, sobre una decisión real de uso.
- **Nombre accesible:** cuál es y de dónde sale.
- **Teclado:** qué hace cada tecla.
- **Estados:** qué se anuncia al lector de pantalla y cómo se ve.
- **En código:** ejemplo en HTML semántico, aclarando que es orientativo.

## Excepción a los tokens

El margen de 64 px y la separación de 64 px entre apartados no tienen variable
en Figma. Son las únicas medidas escritas a mano en la ficha; decilo al
informar.
