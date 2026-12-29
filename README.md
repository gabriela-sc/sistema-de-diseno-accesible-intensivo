# Sistema de diseño

Librería de componentes con React, TypeScript y Storybook.

**Storybook publicado:** https://sistema-de-diseno-accesible-intensi-indol.vercel.app

Se publica en Vercel: cada cambio que llega a `main` actualiza la web. La
configuración está en `vercel.json`.

## Comandos

- `npm run storybook`: catálogo de componentes en http://localhost:6006
- `npm run dev`: página de pruebas
- `npm run build`: comprueba tipos y compila la página de pruebas
- `npm run build-storybook`: genera el catálogo como web estática

## Estructura

- `src/styles/tokens.css`: variables de diseño
- `src/components/<Nombre>/`: componente, estilos e historias
- `src/index.ts`: lo que exporta la librería
