# Cómo construir el componente

## Nombres

- Componente y propiedades en **español**: `Estado`, `Tipo`, `Estilo`,
  `Selección`, `Etiqueta`, `Descripción`, `Título`, `Texto`, `Valor`.
- Los componentes anteriores que usan `Style`, `State`, `Type` y `Status` no se
  renombran: el código usa esos nombres.
- Valores de estado: `Normal`, `Hover`, `Foco`, `Presionado`, `Deshabilitado`,
  `Error`, `Error y foco` (y `Seleccionado` si no es una propiedad aparte).
- Variantes: `Propiedad=Valor, Propiedad=Valor`.
- Booleanas: `Mostrar descripción`, `Mostrar cierre`.
- Auxiliares que no se usan sueltos: nombre con `_` delante (`_Toast · Cierre`).
- Capas con nombre por su función (`Área interactiva`, `Contenido`), porque la
  anatomía de la ficha las busca por nombre.

## Estados

Solo los que el componente puede tener de verdad. Todo control interactivo
lleva como mínimo `Normal`, `Hover`, `Foco`, `Presionado` y `Deshabilitado`;
los campos suman `Error` y `Error y foco`. No crees combinaciones imposibles.

## Construcción

- Auto layout en cada variante y en cada contenedor de adentro.
- Colores: solo «TrenesArg · Color semántico». Nunca la paleta.
- Espacios y radios: `space/*` y `radius/*`. Si una medida no tiene variable,
  preguntá en lugar de escribirla.
- Texto: siempre con un estilo `TrenesArg / …`.
- Todo texto que cambie según el uso es una propiedad de texto.
- Lo que ya existe (botón, enlace, cierre) va como instancia.
- El conjunto de variantes queda en una cuadrícula con 24 px de margen:
  `combineAsVariants` las apila, así que hay que ubicarlas después.
- Descripción del componente: qué hace y qué estados o variantes tiene. Tiene
  que coincidir con lo construido.
- Textos por defecto de este producto (pasajes de tren, pesos, voseo). Nada de
  texto de relleno ni de otros proyectos.

## Accesibilidad

- Área de pulsación de al menos 44 × 44 px (`size/target-min`).
- Foco visible con `color/focus` en una variante propia.
- Los bordes que delimitan un control usan `color/border/control`;
  `color/border/subtle` es decorativo.
- Contraste 4,5:1 en texto y 3:1 en texto grande y bordes de control.
- Error, selección y ocupación se distinguen también con texto, icono o forma.
