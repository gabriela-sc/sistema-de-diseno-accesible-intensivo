# Propuesta: skill para llevar un componente de Figma a Storybook

Nombre propuesto: `crear-componente-storybook`. Todavía no está creada.

## 1. Qué se puede garantizar y qué no

| Se puede garantizar | No se puede garantizar solo con automatismos |
| --- | --- |
| Que no se escriba código sin haber leído el patrón de la APG y sin un contrato de accesibilidad aprobado | Que el componente se entienda bien con un lector de pantalla |
| Que cada tecla, rol y estado del contrato tenga una prueba que falla si no se cumple | Que la redacción de nombres y avisos sea clara |
| Que no entre en `main` un componente con pruebas rotas (si activamos el bloqueo) | Que funcione igual con cada lector, navegador y móvil |

La comprobación automática de Storybook usa axe-core y, según su propia
documentación, detecta [hasta un 57 % de los problemas de WCAG](https://storybook.js.org/docs/writing-tests/accessibility-testing).
La skill nunca debe decir «es accesible»: debe decir qué probó y qué queda para
probar a mano.

## 2. Cómo estamos hoy

| Tema | Situación |
| --- | --- |
| Historias | Hay, con algunas funciones `play`, pero nada las ejecuta solo: no hay pruebas instaladas |
| Accesibilidad | `addon-a11y` está, pero sin `a11y.test: 'error'`: los fallos se ven, no frenan nada |
| Documentación | Solo `autodocs`; no hay especificación por componente |
| Formato | CSF 3. Storybook 11 recomienda [CSF 4](https://storybook.js.org/docs/writing-stories/csf) y no permite mezclar ambos en un archivo |
| Publicación | Cada cambio en `main` se publica en Vercel sin comprobar accesibilidad |

Dos ejemplos reales del `Dialogo` publicado, que muestran por qué no basta con
usar React Aria y dar el patrón por cumplido:

- La APG pide `aria-modal="true"` y el diálogo **no lo tiene**. React Aria
  aísla el resto de la página de otra manera. Es una diferencia que hay que
  decidir y dejar escrita, no pasar por alto.
- El botón «Cerrar» se ve arriba a la derecha, pero es el **último** en el orden
  de tabulación. Conviene revisarlo (WCAG 2.4.3, orden del foco).

## 3. La APG no cubre todo

La [APG](https://www.w3.org/WAI/ARIA/apg/patterns/) tiene 30 patrones.

| Componente en Figma | Patrón |
| --- | --- |
| Botón | Button |
| Diálogo de confirmación | Alert and Message Dialogs, más Dialog (Modal) |
| Checkbox | Checkbox |
| Radio button, Toggle | Radio Group |
| Selector de destino | Combobox |
| Selector de fecha | Dialog (Modal) y Grid; hay un ejemplo de selector de fecha |
| Counter | Spinbutton |
| Breadcrumb / Enlace | Breadcrumb / Link |
| Selector de asientos | Grid |
| **Campo de texto** | **No hay patrón** |
| **Toast (Tostada)** | **No hay patrón**; el más cercano es Alert |

Regla propuesta: si hay patrón, se cumple. Si no lo hay, la skill lo dice y usa,
en este orden, HTML nativo, la especificación WAI-ARIA, WCAG 2.2 AA y la
documentación de React Aria. Siempre vale la primera regla de la APG: mejor sin
ARIA que con [ARIA mal puesto](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/).

## 4. El flujo, con sus controles

| Paso | Qué hace | Se detiene si… |
| --- | --- | --- |
| 1. Diseño | Lee la ficha y las variantes en Figma | No hay ficha: ofrece `crear-componente-figma` |
| 2. APG | Abre la página del patrón en ese momento (nunca de memoria) | No puede abrirla |
| 3. Contrato | Escribe `Componente.a11y.md` | **Espera tu aprobación** |
| 4. Conflictos | Cruza Figma, APG, React Aria y tokens | Hay diferencias: pregunta |
| 5. Pruebas | Escribe una prueba por cada fila del contrato, antes que el componente | |
| 6. Código | HTML nativo, luego React Aria, ARIA a mano solo si hace falta | |
| 7. Historias y documentación | Según los apartados 5 y 6 | |
| 8. Verificación | Tipos, lint, compilación, pruebas, auditoría y revisión visual contra Figma | Algo falla: corrige |
| 9. Informe | Qué pasó, qué falta probar a mano | |

### El contrato de accesibilidad

Es la pieza central: convierte «seguir la APG» en algo comprobable.

```markdown
Patrón: Alert and Message Dialogs — URL — consultado el AAAA-MM-DD

| Id | Requisito | Origen | Cómo se comprueba |
| --- | --- | --- | --- |
| T1 | Escape cierra y el foco vuelve al disparador | APG | prueba |
| T2 | Tab y Mayús+Tab no salen del diálogo | APG | prueba |
| R1 | role="alertdialog" con nombre y descripción | APG | prueba |
| R2 | aria-modal="true" | APG | excepción aprobada, con motivo |
| M1 | El lector anuncia título y texto al abrir | APG | a mano |
```

Un script comprueba que cada `Id` de tipo «prueba» aparezca en una historia. Sin
esto, el requisito se puede olvidar en silencio.

## 5. Historias

- Un archivo `Componente.stories.tsx` en CSF 4 (`preview.meta`, `meta.story`).
- Una historia por cada valor de cada variante de Figma y por cada estado
  importante, con los mismos nombres. No todas las combinaciones.
- Una historia «Todas las variantes», para revisarlas juntas.
- Historias de teclado con `play`, agrupadas con `step` y con los `Id` del
  contrato.
- Contenido real del producto, `fn()` para acciones y consultas por rol.
- Una idea por historia, con un comentario que diga cuándo usarla: también lo
  leen los agentes a través de los [manifiestos](https://storybook.js.org/docs/ai/best-practices).
- `parameters.a11y.test: 'error'`.

## 6. Documentación

Una página `Componente.mdx` por componente, con la misma estructura que la ficha
de Figma más la especificación:

1. Para qué sirve y cuándo usar otra cosa.
2. Ejemplo principal con controles.
3. Variantes y estados.
4. Anatomía.
5. Especificación: propiedades y tokens que usa.
6. Hacé y evitá.
7. Accesibilidad: patrón con enlace, tabla de teclado, roles y anuncios,
   excepciones y lo que se prueba a mano.
8. Cómo se usa en código.

Para que se vea cuidada y siempre igual, se crean una vez unas piezas comunes
(cabecera, tabla de teclado, tarjetas Hacé y Evitá) en `src/documentacion/`,
solo con tokens.

## 7. Qué hace que las reglas se cumplan

Una skill son instrucciones, y las instrucciones se pueden saltar. Por eso van
tres capas:

| Capa | Fuerza | Necesita |
| --- | --- | --- |
| La skill y sus controles de aprobación | Depende del agente | Nada |
| Script que cruza contrato, historias y documentación | Comprobación repetible | Nada |
| [Pruebas automáticas](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon) en GitHub y bloqueo de la fusión si fallan | Vale también para personas y otros agentes | Dependencias nuevas y ajustes en GitHub |

## 8. Archivos de la skill

```
.claude/skills/crear-componente-storybook/
├── SKILL.md
├── references/
│   ├── accesibilidad.md   # contrato, orden de fuentes, mapa de patrones
│   ├── historias.md
│   └── documentacion.md
├── assets/                # plantillas de contrato, historias y MDX
├── scripts/auditar.mjs
└── evals/
```

Además hay que actualizar `AGENTS.md`: hoy limita lo que se publica a seis
componentes y dice que no hay pruebas.

Para probar la skill: un componente con patrón (`Enlace`), uno complejo
(`Selector de destino`, Combobox) y uno sin patrón (un área de texto).

## 9. Decisiones que necesito

| # | Decisión | Recomendación |
| --- | --- | --- |
| 1 | Instalar `@storybook/addon-vitest`, Vitest y el navegador Chromium de Playwright | Sí. Sin esto no hay garantía, solo buenas intenciones |
| 2 | Pruebas en GitHub que bloqueen la fusión | Sí |
| 3 | Si React Aria difiere de la APG | Preguntarte cada vez y dejar la excepción escrita |
| 4 | Componentes sin patrón en la APG | El orden de fuentes del apartado 3 |
| 5 | Formato de historias | CSF 4 en lo nuevo; migrar los seis actuales después |
| 6 | Revisar los seis componentes ya publicados contra la APG | Sí, como tarea aparte, después de crear la skill |
| 7 | ¿Se puede crear en código algo que no esté en Figma? | No: el diseño es la fuente de verdad |
| 8 | Lector de pantalla para las pruebas a mano | NVDA (gratuito, Windows). ¿Quién las hace? |
