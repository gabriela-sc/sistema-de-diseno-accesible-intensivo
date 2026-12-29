import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { test } from 'node:test'
import { revisar, revisarProyecto } from './regla-tokens.mjs'

const CSS = 'src/components/Prueba/Prueba.css'
const TSX = 'src/components/Prueba/Prueba.tsx'
const css = (declaracion) => revisar(CSS, `.a { ${declaracion}; }`)
const tsx = (codigo) => revisar(TSX, codigo)

test('rechaza colores escritos a mano', () => {
  for (const d of ['color: #1769aa', 'color: red', 'background: rgb(0 0 0)', 'border-color: white',
    'border: var(--pendiente-borde) solid #000', 'color: var(--azul-600)',
    'color: var(--color-action, #000)', 'box-shadow: 0 0 0 black'])
    assert.notEqual(css(d).length, 0, d)
})

test('rechaza medidas escritas a mano', () => {
  for (const d of ['padding: 12px', 'gap: 1rem', 'margin: 0.5em', 'padding: 0 8px',
    'width: calc(var(--space-4) + 2px)', 'margin-top: 10', 'border-radius: 6px',
    'border: 1px solid var(--color-action)', 'width: 320px', 'height: 90vh',
    'font-size: 14px', 'font-weight: 700', 'font: 14px Inter', 'z-index: 10',
    'transition: color 200ms', 'opacity: 0.5'])
    assert.notEqual(css(d).length, 0, d)
})

test('rechaza tokens inventados, de otro tipo o variables propias', () => {
  for (const d of ['gap: var(--space-5)', 'gap: var(--radius-small)', 'color: var(--space-4)',
    '--mi-espacio: 13px', 'color: var(--color-action) !important'])
    assert.notEqual(css(d).length, 0, d)
})

test('rechaza quitar el foco sin reemplazo y las medidas en @media', () => {
  assert.notEqual(css('outline: none').length, 0)
  assert.notEqual(revisar(CSS, '@media (min-width: 600px) { .a { display: none; } }').length, 0)
})

test('acepta tokens y valores permitidos', () => {
  for (const d of ['color: var(--color-action)', 'color: inherit', 'background: transparent',
    'padding: var(--space-3) var(--space-4)', 'padding: 0 var(--space-1) 0 var(--space-3)',
    'margin: 0 auto', 'width: 100%', 'border-radius: 50%', 'border: 0',
    'border: var(--pendiente-borde) solid var(--color-border-control)',
    'outline: var(--focus-width) solid var(--color-focus)', 'font: var(--trenesarg-boton)',
    'width: calc(var(--size-target-min) / 2)',
    'min-width: min(100%, calc(var(--size-target-min) * 6))',
    'grid-template-columns: repeat(3, 1fr)', "content: ''", 'flex: 1', 'border-collapse: collapse'])
    assert.deepEqual(css(d), [], d)
})

test('rechaza valores a mano en React', () => {
  for (const c of ['<div style={{ padding: 12 }} />', "<div style={{ color: 'red' }} />",
    "<div style={{ gap: '8px' }} />", '<svg width="16" />', '<path fill="#000" />',
    "const ancho = '320px'", 'const s = { padding: 12 }', '<div style="margin: 4px">', "const tinta = '#1769aa'", '<div style={{ width: ancho }} />'])
    assert.notEqual(tsx(c).length, 0, c)
})

test('acepta tokens en React y texto corriente', () => {
  for (const c of ["<div style={{ display: 'flex', gap: 'var(--space-4)' }} />",
    '<div style={{ width: `var(${token})`, margin: 0 }} />',
    '<path stroke="currentColor" strokeWidth="2" />', "const ayuda = 'Mide al menos 44 px'",
    "document.getElementById('root')"])
    assert.deepEqual(tsx(c), [], c)
})

test('no deja crear tokens pendientes nuevos', () => {
  assert.notEqual(revisar('src/styles/tokens.css', ':root { --pendiente-nuevo: 3px; }').length, 0)
})

test('el proyecto actual cumple', () => {
  assert.deepEqual(revisarProyecto(), [])
})

test('el hook rechaza antes de escribir y deja pasar lo correcto', () => {
  const hook = (content) => spawnSync(process.execPath,
    [join(import.meta.dirname, 'regla-tokens.mjs'), '--hook'],
    { input: JSON.stringify({ tool_name: 'Write', tool_input: { file_path: CSS, content } }) }).status
  assert.equal(hook('.a { color: #000; }'), 2)
  assert.equal(hook('.a { color: var(--color-action); }'), 0)
})
