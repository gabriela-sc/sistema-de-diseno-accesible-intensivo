# Propuesta: skill para crear un componente nuevo en Figma

Basada en la lectura del archivo «Sistema de Diseño» (15 componentes y
conjuntos, 13 fichas y la página «Documentacion»). No se modificó nada en Figma.
La skill todavía no está creada: esto es lo que habría que aprobar.

## 1. Cómo se crean hoy los componentes

### Dónde va cada cosa

| Qué | Dónde |
| --- | --- |
| Componente o conjunto de variantes | Página «Componentes» |
| Ficha | Página propia «↳ Nombre», con un frame «Ficha · Nombre» |
| Índice y correspondencia con código | Página «Documentacion» |

### La ficha: plantilla común

Frame de 1600 px de ancho, fondo `color/background/surface`, margen de 64 px
(contenido de 1472 px). La altura va de 2140 a 3290 px.

| Apartado | Contenido | Estilo observado |
| --- | --- | --- |
| 1. Cabecera | «Componente», nombre y una descripción que dice para qué sirve y cuándo usar otra cosa | Medium 14 `color/action`; Bold 36; Regular 16 `color/text/secondary` |
| 2. Variantes | Párrafo y matriz: columnas y filas rotuladas, una instancia por celda sobre `color/background/page`, radio 8 | Título Bold 24; rótulos Medium 14 |
| 3. Anatomía | Lienzo de 720 px con la instancia y marcadores numerados de 24 px; lista numerada a la derecha | Lista Medium 16 |
| 4. Uso | Dos tarjetas de 720 px, «Hacé» y «Evitá», cada una con ejemplo y una frase | Bold 17 (`color/action` / `color/error`) y Regular 16 |
| 5. Accesibilidad y código | Cuatro tarjetas en dos columnas: Nombre accesible, Teclado, Estados, En código (con ejemplo HTML) | Bold 17 y Regular 16 |
| 6. Cierre | «Validá la implementación con teclado y tecnologías de asistencia.» | Regular 14 |

Los textos usan voseo.

### Los componentes

- Conjuntos de variantes en una cuadrícula con 24 px de margen.
- Nombre de variante `Propiedad=Valor`; propiedades de texto y booleanas
  («Mostrar descripción», «Mostrar cierre»).
- Ningún relleno ni borde con color suelto: todos usan variables.
- Cada componente tiene una descripción escrita.
- Estados habituales: Normal, Hover, Foco, Presionado, Deshabilitado, Error y
  «Error y foco», según el caso.

## 2. Diferencias que la skill no debe copiar

Si la skill imita cualquier ficha existente, heredará estas diferencias. Por eso
necesita una regla fija para cada una.

| Qué encontré | Regla propuesta para lo nuevo |
| --- | --- |
| Propiedades en inglés (`Style`, `State`, `Type`, `Status`) y en español (`Estado`, `Selección`, `Tipo`); «Sobre» y «Hover» | Español: `Estado`, `Tipo`, `Estilo`; valores Normal, Hover, Foco, Presionado, Deshabilitado, Error |
| Ninguna ficha usa auto layout | Auto layout en ficha y componente |
| Las fichas casi no aplican los estilos de texto, aunque existen 9 | Aplicar siempre el estilo `TrenesArg / …`; los tamaños sin estilo se consultan antes |
| `Enlace`, `Asiento` y `Selector de asientos` sin estilos de texto; otros, a medias | Todo texto con estilo |
| `Botón`, `Toggle`, `Diálogo` y `Asiento` sin auto layout en sus variantes | Auto layout obligatorio |
| Radios o espacios sin variable (`Counter`, `Enlace`, `Asiento` y otros) | Todo vinculado a `radius/*` y `space/*` |
| `Selector de fecha` usa `blanco`, un color de la paleta | Solo roles |
| `Botón` no tiene propiedad para su texto; `Campo de texto` no tiene `Etiqueta` | Todo texto editable es una propiedad |
| 4 fichas sin la frase de cierre habitual; algunas dicen «Componentes» en vez de «Componente» | Una sola plantilla |
| En las fichas de Diálogo y Selector de asientos la lista de anatomía no tiene círculos | Círculos en lienzo y lista |
| Varias fichas tienen muestras ocultas (Hover, Presionado) | Mostrar en la ficha todas las variantes que existen |

Además, fuera de la skill, conviene que revises:

- El `Diálogo de confirmación` trae por defecto un texto de otro proyecto
  («¿Quitar «Arco» de tu cesta?», con euros).
- La descripción del `Botón` menciona tres estados y el componente tiene cinco.
- «Documentacion» dice que la librería de código todavía no existe.

## 3. Cómo sería la skill

### Ubicación y archivos

Dentro del repositorio, para que se versione y la use todo el equipo:

```
.claude/skills/crear-componente-figma/
├── SKILL.md              # flujo y reglas (menos de 200 líneas)
├── references/
│   ├── ficha.md          # plantilla: apartados, medidas, estilos, voz
│   └── componente.md     # nombres, propiedades, estados, tokens, a11y
├── scripts/
│   ├── construir-ficha.js  # arma la ficha a partir de datos
│   └── auditar.js          # comprueba las reglas
└── evals/                # pedidos de prueba
```

La ficha se arma con un script porque es repetitiva: así sale siempre igual y
solo cambian los datos. El componente se construye caso por caso.

### Cuándo se activa

```yaml
name: crear-componente-figma
description: >
  Crea un componente nuevo del sistema de diseño TrenesArg en Figma, con sus
  variantes y su ficha. Usala siempre que pidan crear, agregar o diseñar un
  componente o una ficha en Figma, aunque no digan «skill» (por ejemplo,
  «necesitamos un selector de clase»). No sirve para programarlo en React ni
  para publicarlo en Storybook.
```

### Flujo, con dos puntos de control

1. **Entender el pedido.** Nombre, para qué sirve, variantes, estados,
   contenido, comportamiento con teclado y cuándo no usarlo. Preguntar solo lo
   que no se pueda deducir.
2. **Inspeccionar Figma.** Comprobar que no exista ya, ver qué componentes se
   pueden reutilizar como instancia y leer variables y estilos actuales (nunca
   de memoria: los colores ya cambiaron una vez).
3. **Proponer en el chat y esperar tu aprobación.** Tabla de propiedades,
   valores, anatomía, tokens y textos de la ficha. *Control 1: antes de esto no
   se escribe en Figma.*
4. **Construir el componente** en «Componentes», en un espacio libre, con auto
   layout, variables, estilos, propiedades y descripción.
5. **Revisar el componente** con una captura. *Control 2.*
6. **Construir la ficha** en su página «↳ Nombre», con instancias (nunca
   copias dibujadas).
7. **Auditar** con el script y con capturas.
8. **Informar**: qué se creó, con enlaces, y qué queda sin comprobar.

### Reglas fijas

- Solo crea. No modifica ni borra lo existente.
- No crea variables ni estilos: si falta uno, lo pregunta.
- No usa la colección «Prototipo · Estado».
- La fila en «Documentacion» se agrega solo si lo apruebas en el paso 3.
- El código y Storybook quedan fuera; la skill puede ofrecerlos al terminar.
- Se apoya en las skills oficiales `figma-use` y `figma-generate-library`, sin
  repetir su contenido.

### Qué comprueba la auditoría

- Cero colores, radios o espacios sin variable, y cero colores de la paleta.
- Todo texto con estilo; todos los contenedores con auto layout.
- Cada variante de la matriz aparece en la ficha.
- Los cinco apartados y la frase de cierre están.
- Áreas de pulsación de al menos 44 × 44 px (`size/target-min`).
- Contraste 4,5:1 en texto y 3:1 en bordes de controles.
- Existe un estado de foco y ningún estado depende solo del color.

## 4. Cómo probarla

En una **copia** del archivo de Figma, con tres pedidos distintos:

1. Uno simple con estados: «Creá una Etiqueta de estado para el pasaje».
2. Uno de formulario: «Necesitamos un Área de texto para observaciones».
3. Uno compuesto, que reutilice componentes: «Creá una Tarjeta de servicio con
   horario, clase, precio y un botón para elegir».

Se revisa cada resultado contra la auditoría y a ojo junto a una ficha
existente. Después se ajusta la skill.

## 5. Decisiones que necesito

| Decisión | Recomendación |
| --- | --- |
| Idioma de propiedades nuevas | Español; lo existente no se renombra (el código usa esos nombres) |
| Seguir la ficha actual o mejorarla | Mismo aspecto, pero con auto layout y estilos de texto |
| Textos de la ficha sin un estilo que coincida | Usar el estilo más cercano y decírtelo |
| Dónde probar | En una copia del archivo, que tendrías que duplicar tú |
