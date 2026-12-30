# Propuesta: pruebas con lector de pantalla en Storybook

La pestaña todavía no está implementada. Investigación y prueba piloto del 29 de
diciembre de 2026.

## En pocas palabras

Una pestaña propia, **«Lector de pantalla»**, junto a Interactions y
Accessibility. Muestra, paso a paso, qué se diría al usar el componente, lo
compara con lo esperado y **hace fallar la prueba** si no coincide.

Lo que se ejecuta en esa pestaña es un **lector simulado**. No reemplaza probar
con NVDA: se combinan los dos.

## Resultado de la prueba piloto

**El simulador sirve**, con un filtro para una repetición suya. Tres
ejecuciones dieron exactamente la misma transcripción. No se comparó con NVDA.

| Situación | Lo que registró | Conclusión |
| --- | --- | --- |
| `Tostada` que aparece con el mensaje ya puesto | Nada | **Posible fallo real**: puede no anunciarse |
| El mismo mensaje dentro de una región `status` que ya existía | «polite: Pasaje reservado.» | Es la forma correcta |
| Abrir el `Dialogo` | «alertdialog, ¿Cambiar de asientos?, Vas a perder la reserva.» y «button, Mantener asientos» | Correcto |
| Tab dentro del diálogo | Cambiar asientos, Cerrar, Mantener asientos | El foco no sale |
| Lectura con el cursor virtual | No aparece el fondo | React Aria lo oculta bien, sin `aria-modal` |
| Cerrar con Escape | «button, Abrir diálogo, not expanded» | El foco vuelve |

**La repetición:** en cada Tab el simulador añade cuatro veces «assertive:
¿Cambiar de asientos?». Probablemente es suyo: trata `alertdialog` como una
alerta y anuncia cualquier cambio interno. Hay que confirmarlo con NVDA antes de
filtrarlo.

**La Tostada:** el componente lleva `role="status"` en el mismo elemento que se
inserta. Si NVDA lo confirma, hace falta una región que exista antes del
mensaje, y eso cambia cómo se usa el componente.

**Límite encontrado después:** el simulador no ve que una casilla o un radio
nativo cambie de estado; sigue diciendo «not checked» aunque esté marcado. Ese
cambio solo se puede comprobar con NVDA.

**Actualización:** `Tostada` se corrigió. La región `status` se monta vacía y el
mensaje entra 100 ms después; el simulador ya lo anuncia y con NVDA se oyó
(prueba manual del 29 de diciembre de 2026).

## Qué existe en la industria

| Enfoque | Qué es | Para qué sirve | Límite |
| --- | --- | --- | --- |
| Reglas automáticas (axe, ya lo tenemos) | Revisa el HTML y ARIA | Errores conocidos | No dice qué se oye |
| Árbol de accesibilidad ([ARIA snapshots de Playwright](https://playwright.dev/docs/aria-snapshots)) | Foto de roles y nombres | Detectar cambios de estructura | No son frases ni anuncios |
| Lector simulado ([Guidepup Virtual Screen Reader](https://github.com/guidepup/virtual-screen-reader), MIT) | Recorre la página en el navegador y registra frases | Rápido, en cada cambio y dentro de Storybook | Es una aproximación |
| Lector real automatizado ([Guidepup](https://github.com/guidepup/guidepup) con NVDA o VoiceOver) | Maneja el lector del sistema operativo | Lo más fiel que se puede automatizar | Lento, ocupa el teclado, necesita escritorio |
| Manual (NVDA, VoiceOver, TalkBack) | Una persona escucha | La única que juzga si se entiende | No se repite sola |
| [ARIA-AT](https://aria-at.w3.org/) (W3C) | Cómo se comportan los lectores con cada patrón | Consulta al diseñar | No prueba nuestro código |
| [AT Driver](https://w3c.github.io/at-driver/) (W3C) | Estándar para automatizar lectores | El futuro | Todavía es un borrador |

### Addons y complementos que ya existen

| Paquete | Situación | Decisión |
| --- | --- | --- |
| `storybook-screen-reader` 1.1.0 | Pide paquetes de Storybook 8 y React 18 | No |
| `@mbeggiato/storybook-screen-reader` 1.0.5 | Admite Storybook 8 y 9 | No |
| `addon-screen-reader` 1.8.6 | Publicado en 2021 | No |
| `@chialab/vitest-plugin-guidepup` 0.1.2 | Graba lo que dice el lector en Vitest; tiene una semana y no trae pestaña | No todavía; mirarlo más adelante |

No encontré ninguno para Storybook 11. Propongo un addon propio y pequeño.

## Qué haría

### 1. La pestaña

Un addon local en `.storybook/`, sin publicar ningún paquete. Usa el mismo
mecanismo que la pestaña Accessibility: la historia genera un informe y el panel
lo muestra.

```text
Lector de pantalla                                    2 de 3 ✓
✓ [L1] Al llegar al botón     «button, Comprar pasaje»
✓ [L2] Al abrir               «alertdialog, ¿Liberar los asientos?…»
✗ [L3] Al aparecer el aviso   Esperado: «polite: Pasaje reservado»
                              Se oyó:   nada
▸ Transcripción completa
```

### 2. Cómo se escribe una prueba

Cada historia con interacción declara qué se espera oír en cada paso. Cada
frase esperada tiene un identificador (`[L1]`) en el contrato de accesibilidad,
igual que hoy `[T1]` para teclado. `npm test` las ejecuta, y por lo tanto GitHub
bloquea la fusión si fallan.

Se comprueban las frases que importan, no la transcripción entera: una foto
completa fallaría ante cualquier cambio de texto y se terminaría aprobando sin
leerla.

Como mínimo, para cada componente:

- Nombre, rol y estado al recibir el foco.
- Cambios de estado (marcado, no válido, deshabilitado).
- Mensajes que aparecen solos (la Tostada, un error).
- Al abrir y cerrar un diálogo: qué se anuncia y dónde queda el foco.

### 3. NVDA real

- **Primero, a mano:** una guía corta por componente (teclas y frase esperada),
  con fecha y resultado en la misma pestaña.
- **Después, si hace falta:** automatizarlo con Guidepup antes de publicar
  versiones. No en cada pull request.

## Límites que conviene saber antes

- **Las palabras de rol salen en inglés:** «button, Comprar pasaje», no «botón».
  Los textos propios sí salen en español.
- **Puede anunciar de más**, como la repetición del piloto.
- **No juzga si se entiende.** Comprueba que se diga lo acordado.
- **No cubre celulares** (VoiceOver en iPhone, TalkBack en Android).

A favor: el simulador reconoce los avisos automáticos y descarta los que se
insertan de golpe, que muchos lectores no anuncian. Es justo lo pendiente en
`Tostada`.

## Plan

1. **Prueba piloto** con Tostada y Diálogo. Hecha.
2. **Pestaña** y frases esperadas en los seis componentes publicados.
3. **Skill y control:** `skill-componente-storybook` y su auditoría pasan a
   exigir los `[L]`.
4. **NVDA:** comparar a mano la transcripción simulada con la real.

## Decisiones técnicas que tomo

| Tema | Decisión |
| --- | --- |
| Motor | `@guidepup/virtual-screen-reader`, solo como dependencia de desarrollo |
| Interfaz | Addon local propio |
| Aserciones | Frases por requisito, no fotos completas |
| Fallos | Hacen fallar la prueba, como hoy axe |
| NVDA | Manual primero |

## Sin verificar

- Que NVDA diga lo mismo, sobre todo en la Tostada y en la repetición.
- El resto de los componentes publicados.
- Que la pestaña se vea en el Storybook publicado en Vercel, y la versión de
  Node que usa Vercel: el paquete pide Node 24 o superior.
- Que Guidepup funcione con NVDA en Windows 10: declara Windows Server 2022 y
  2025.
- Que la regla de tokens permita los estilos del panel; puede necesitar una
  excepción, que se pediría aparte.

## Lo que necesito de vos

1. Quién hará las pruebas con NVDA.
