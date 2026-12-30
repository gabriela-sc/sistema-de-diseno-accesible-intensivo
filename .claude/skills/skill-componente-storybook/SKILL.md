---
name: skill-componente-storybook
description: >
  Lleva un componente de Figma a código y Storybook en este proyecto,
  garantizando antes su accesibilidad con la APG de WAI-ARIA: contrato
  aprobado, pruebas de teclado, roles y lector de pantalla, historias por
  variante y página de especificación. Usala siempre que pidan crear, programar, implementar o sumar
  un componente en Storybook o en código («crea una componente en Storybook»,
  «pasá este componente de Figma a React»), y también para agregar variantes o
  estados a uno existente. No sirve para crear componentes en Figma (para eso
  está crear-componente-figma).
---

# De Figma a Storybook, accesible

La accesibilidad se decide **antes** del código: se lee el patrón, se escribe un
contrato, se aprueba, se convierte en pruebas y recién entonces se programa. Un
componente que se programa primero y se revisa después llega con la estructura
ya decidida, y corregirla cuesta rehacerlo.

Nunca digas que un componente «es accesible». Decí qué se probó, con qué
resultado y qué falta probar a mano.

Las reglas de `AGENTS.md` siguen valiendo (solo tokens, nombres de Figma, rama
propia, sin dependencias nuevas sin preguntar).

## Flujo

### 1. Diseño

Leé en Figma la ficha (página `↳`) y todas las variantes del componente, con
capturas. Si no existe en Figma o no tiene ficha, **pará**: el diseño es la
fuente de verdad. Ofrecé `crear-componente-figma`.

Buscá qué se puede reutilizar: `npx storybook tools docs list`.

### 2. Patrón

Leé `references/accesibilidad.md`. Abrí **ahora** la página del patrón en la
APG, aunque creas saberlo: el contrato lleva la URL y la fecha de consulta. Si
no podés abrirla, pará y avisá. Si la APG no tiene patrón, decilo y usá las
fuentes que indica la referencia.

### 3. Contrato · control de aprobación

Copiá `assets/contrato.a11y.md` a `src/components/<Nombre>/<Nombre>.a11y.md` y
completalo, incluidos los requisitos `L` de lector de pantalla (leé
`references/lector-de-pantalla.md`). Mostrá en el chat los requisitos (con lo que
se espera oír en cada momento), las excepciones y las historias
previstas, y **esperá la aprobación**. Con ella, cambiá `Estado:` a
`aprobado`. No escribas componente, estilos ni historias antes.

### 4. Conflictos

Cruzá Figma, APG, React Aria, `AGENTS.md` y los tokens. Ante cualquier
diferencia, preguntá; no elijas en silencio. Las que se acepten quedan en el
contrato como `excepción`, con el motivo y «aprobada».

### 5. Pruebas primero

Leé `references/historias.md` y copiá `assets/Componente.stories.tsx`. Escribí
una prueba por cada requisito de tipo `prueba`, con su identificador entre
corchetes (`[T1]`), incluida la historia `Lector` con los `[L1]`. Ejecutá `npm test`: deben fallar porque el componente aún
no existe o no cumple. Una prueba que pasa antes de programar no prueba nada.

### 6. Código

En este orden de preferencia: elemento HTML nativo, `react-aria-components`,
ARIA a mano solo para lo que falte. `Componente.tsx` y `Componente.css` en
`src/components/<Nombre>/`, exportado desde `src/index.ts`. React Aria no
garantiza el patrón: comprobalo en el DOM.

### 7. Documentación

Leé `references/documentacion.md` y copiá `assets/Componente.mdx`.

### 8. Verificación

Todo tiene que pasar:

```
npm run tokens
npm run build
npm run lint
npm test
node .claude/skills/skill-componente-storybook/scripts/auditar.mjs <Nombre>
```

Después, en Storybook en el navegador: compará cada historia con Figma, abrí la
página de documentación, recorré el componente **con el teclado real** y mirá la
pestaña «Accessibility», incluido «Incomplete».

Si algo falla, corregí el componente. No apagues reglas, no pongas
`a11y.test` en `todo` u `off`, no borres requisitos ni aflojes pruebas para que
pasen. Si creés que la regla está mal, explicalo y preguntá.

### 9. Informe

Qué se creó; resultado de cada comprobación; excepciones; lista de lo que hay
que probar a mano (NVDA con las mismas frases del contrato, teclado, zoom al
200 %, móvil), sin marcarlo como hecho. Aclará que las pruebas `L` usan un
lector simulado. Proponé actualizar la tabla «Qué se publica» y «Estado
actual» de `AGENTS.md`. Commit y publicación, solo si lo piden.

## Cambios en un componente existente

Mismo flujo, sobre su contrato. Si no tiene, escribilo primero para el
componente entero. Los anteriores a esta skill usan CSF 3 y `autodocs`: al
tocarlos, migrá el archivo completo (CSF 3 y CSF 4 no conviven en un archivo).
