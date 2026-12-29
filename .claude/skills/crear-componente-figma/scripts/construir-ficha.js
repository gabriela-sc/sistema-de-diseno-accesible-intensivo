// Arma la ficha de un componente. Se ejecuta con use_figma, con los datos
// delante: `const DATA = {...};` y después este archivo completo.
//
// DATA = {
//   componentId: '1:2',          // COMPONENT_SET o COMPONENT ya creado
//   nombre: 'Etiqueta de estado',
//   descripcion: '…',
//   variantes: {
//     texto: '…',
//     columnas: ['Normal', 'Foco'],
//     filas: [{ rotulo: 'Principal', celdas: [{ Estado: 'Normal' }, null] }],
//   },                           // celda: valores de variante, {} o null
//   anatomia: [{ capa: 'Contenido', texto: '…' }],   // capa: nombre exacto
//   anatomiaProps: {},           // variante que se muestra en la anatomía
//   uso: {
//     hacer:  { texto: '…', ejemplos: [{ variante: {}, textos: {} }] },
//     evitar: { texto: '…', ejemplos: [{ variante: {}, textos: {} }] },
//   },                           // textos: { 'Etiqueta': 'Cancelar' }
//   accesibilidad: { nombre: '…', teclado: '…', estados: '…',
//                    codigoNota: '…', codigo: '<button>…</button>' },
// };
//
// Comprueba todo antes de crear nada: si falla en esa parte, no dejó cambios.

const compPage = figma.root.children.find(p => p.name === 'Componentes');
await compPage.loadAsync();
const comp = await figma.getNodeByIdAsync(DATA.componentId);
if (!comp || !['COMPONENT', 'COMPONENT_SET'].includes(comp.type))
  throw new Error('componentId no es un componente');
const pageName = '↳ ' + DATA.nombre;
if (figma.root.children.some(p => p.name === pageName))
  throw new Error('Ya existe la página ' + pageName);

// Variables
const vars = {};
for (const col of await figma.variables.getLocalVariableCollectionsAsync()) {
  if (col.name !== 'TrenesArg · Color semántico' && col.name !== 'TrenesArg · Medidas') continue;
  for (const id of col.variableIds) {
    const v = await figma.variables.getVariableByIdAsync(id);
    vars[v.name] = v;
  }
}
const need = ['color/background/surface', 'color/background/page', 'color/action',
  'color/on-action', 'color/error', 'color/text/primary', 'color/text/secondary',
  'color/border/subtle', 'space/1', 'space/2', 'space/4', 'space/6', 'space/8',
  'radius/medium'];
const missing = need.filter(n => !vars[n]);
if (missing.length) throw new Error('Faltan variables: ' + missing.join(', '));

// Estilos de texto
const styles = {};
for (const s of await figma.getLocalTextStylesAsync()) styles[s.name.replace('TrenesArg / ', '')] = s;
for (const n of ['Título de página', 'Título de sección', 'Subtítulo', 'Cuerpo', 'Etiqueta', 'Ayuda']) {
  if (!styles[n]) throw new Error('Falta el estilo de texto ' + n);
  await figma.loadFontAsync(styles[n].fontName);
}
await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
const compTexts = comp.findAllWithCriteria({ types: ['TEXT'] });
for (const t of compTexts)
  for (const s of t.getStyledTextSegments(['fontName'])) await figma.loadFontAsync(s.fontName);

// Variantes
const variants = comp.type === 'COMPONENT_SET' ? comp.children : [comp];
function find(props = {}) {
  const v = variants.find(c => Object.entries(props)
    .every(([k, val]) => (c.variantProperties || {})[k] === val));
  if (!v) throw new Error('No existe la variante ' + JSON.stringify(props));
  return v;
}
const wanted = [DATA.anatomiaProps || {},
  ...DATA.variantes.filas.flatMap(f => f.celdas.filter(Boolean)),
  ...DATA.uso.hacer.ejemplos.map(e => e.variante || {}),
  ...DATA.uso.evitar.ejemplos.map(e => e.variante || {})];
wanted.forEach(find);
const anatomyBase = find(DATA.anatomiaProps);
for (const a of DATA.anatomia)
  if (!anatomyBase.findOne(n => n.name === a.capa)) throw new Error('No existe la capa ' + a.capa);
const propKeys = Object.keys(comp.componentPropertyDefinitions);
for (const e of [...DATA.uso.hacer.ejemplos, ...DATA.uso.evitar.ejemplos])
  for (const k of Object.keys(e.textos || {}))
    if (!propKeys.some(p => p.split('#')[0] === k)) throw new Error('No existe la propiedad ' + k);

// Piezas
const paint = name => [figma.variables.setBoundVariableForPaint(
  { type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', vars[name])];

function box(parent, name, dir, o = {}) {
  const f = figma.createAutoLayout(dir, { name });
  f.fills = o.fill ? paint(o.fill) : [];
  f.clipsContent = false;
  if (o.gap) f.setBoundVariable('itemSpacing', vars[o.gap]);
  if (o.pad) for (const s of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'])
    f.setBoundVariable(s, vars[o.pad]);
  if (o.radius) for (const c of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'])
    f.setBoundVariable(c, vars[o.radius]);
  if (o.stroke) { f.strokes = paint(o.stroke); f.strokeWeight = 1; }
  parent.appendChild(f);
  if (o.width) {
    f.resize(o.width, Math.max(f.height, 1));
    f.layoutSizingHorizontal = 'FIXED';
    f.layoutSizingVertical = 'HUG';
  } else if (o.fillWidth) f.layoutSizingHorizontal = 'FILL';
  return f;
}

async function text(parent, chars, style, color = 'color/text/primary', width) {
  const t = figma.createText();
  await t.setTextStyleIdAsync(styles[style].id);
  t.characters = chars;
  t.fills = paint(color);
  parent.appendChild(t);
  if (width) {
    t.resize(width, t.height);
    t.textAutoResize = 'HEIGHT';
  } else if (parent.layoutMode === 'VERTICAL' && parent.layoutSizingHorizontal !== 'HUG') {
    t.layoutSizingHorizontal = 'FILL';
    t.textAutoResize = 'HEIGHT';
  }
  return t;
}

function instance(parent, variante, textos = {}) {
  const i = find(variante).createInstance();
  parent.appendChild(i);
  const set = {};
  for (const [k, v] of Object.entries(textos))
    set[Object.keys(i.componentProperties).find(p => p.split('#')[0] === k)] = v;
  if (Object.keys(set).length) i.setProperties(set);
  return i;
}

function center(f) {
  f.primaryAxisAlignItems = 'CENTER';
  f.counterAxisAlignItems = 'CENTER';
  return f;
}

async function marker(parent, n) {
  const m = center(box(parent, 'Número ' + n, 'HORIZONTAL'));
  m.resize(24, 24);
  m.layoutSizingHorizontal = 'FIXED';
  m.layoutSizingVertical = 'FIXED';
  const dot = figma.createEllipse();
  dot.resize(24, 24);
  dot.fills = paint('color/action');
  m.appendChild(dot);
  dot.layoutPositioning = 'ABSOLUTE';
  dot.x = 0; dot.y = 0;
  await text(m, String(n), 'Etiqueta', 'color/on-action');
  return m;
}

// Página y ficha
const page = figma.createPage();
page.name = pageName;
const fichas = figma.root.children.filter(p => p.name.startsWith('↳') && p !== page);
if (fichas.length) figma.root.insertChild(figma.root.children.indexOf(fichas.at(-1)) + 1, page);
await figma.setCurrentPageAsync(page);

const ficha = box(page, 'Ficha · ' + DATA.nombre, 'VERTICAL',
  { fill: 'color/background/surface', width: 1600 });
// Única excepción a los tokens: no hay variable de 64 px.
ficha.paddingTop = ficha.paddingBottom = ficha.paddingLeft = ficha.paddingRight = 64;
ficha.itemSpacing = 64;

const section = (name, gap = 'space/4') =>
  box(ficha, name, 'VERTICAL', { gap, fillWidth: true });

// Cabecera
const head = section('Cabecera', 'space/2');
await text(head, 'Componente', 'Etiqueta', 'color/action');
await text(head, DATA.nombre, 'Título de página');
await text(head, DATA.descripcion, 'Cuerpo', 'color/text/secondary');

// Variantes
const sv = section('Variantes');
await text(sv, 'Variantes', 'Título de sección');
await text(sv, DATA.variantes.texto, 'Cuerpo', 'color/text/secondary');
const cols = DATA.variantes.columnas;
const colW = Math.floor((1472 - 176 - 16 * cols.length) / cols.length);
const headRow = box(sv, 'Columnas', 'HORIZONTAL', { gap: 'space/4' });
box(headRow, 'Esquina', 'VERTICAL', { width: 176 });
for (const c of cols) await text(headRow, c, 'Etiqueta', 'color/text/secondary', colW);
for (const fila of DATA.variantes.filas) {
  const row = box(sv, 'Fila · ' + fila.rotulo, 'HORIZONTAL', { gap: 'space/4' });
  row.counterAxisAlignItems = 'CENTER';
  await text(row, fila.rotulo, 'Etiqueta', 'color/text/secondary', 176);
  for (const [i, celda] of fila.celdas.entries()) {
    const cell = center(box(row, `Muestra · ${fila.rotulo} · ${cols[i]}`, 'VERTICAL',
      { pad: 'space/6', radius: 'radius/medium', width: colW,
        fill: celda ? 'color/background/page' : null }));
    if (celda) instance(cell, celda);
  }
}

// Anatomía
const sa = section('Anatomía');
await text(sa, 'Anatomía', 'Título de sección');
const ar = box(sa, 'Anatomía · Contenido', 'HORIZONTAL', { gap: 'space/8' });
const canvas = center(box(ar, 'Anatomía · Lienzo', 'VERTICAL',
  { fill: 'color/background/page', radius: 'radius/medium', pad: 'space/8', width: 720 }));
canvas.resize(720, Math.max(253, anatomyBase.height + 160));
canvas.layoutSizingVertical = 'FIXED';
const shown = instance(canvas, DATA.anatomiaProps);
const list = box(ar, 'Anatomía · Lista', 'VERTICAL', { gap: 'space/4' });
const placed = [];
for (const [i, a] of DATA.anatomia.entries()) {
  const layer = shown.findOne(n => n.name === a.capa);
  const item = box(list, 'Parte ' + (i + 1), 'HORIZONTAL', { gap: 'space/4' });
  await marker(item, i + 1);
  await text(item, a.texto, 'Cuerpo', 'color/text/primary', 660);
  const m = await marker(canvas, i + 1);
  m.layoutPositioning = 'ABSOLUTE';
  const lb = layer.absoluteBoundingBox, cb = canvas.absoluteBoundingBox;
  const ib = shown.absoluteBoundingBox;
  m.x = ib.x - cb.x - 40;
  let y = lb.y - cb.y + lb.height / 2 - 12;
  // Capas a la misma altura: se separan para que los números no se tapen.
  while (placed.some(p => Math.abs(p - y) < 28)) y += 28;
  placed.push(y);
  m.y = y;
}

// Uso
const su = section('Uso');
await text(su, 'Uso', 'Título de sección');
const ur = box(su, 'Uso · Tarjetas', 'HORIZONTAL', { gap: 'space/8' });
for (const [titulo, color, d] of [['Hacé', 'color/action', DATA.uso.hacer],
  ['Evitá', 'color/error', DATA.uso.evitar]]) {
  const card = box(ur, 'Uso · ' + titulo, 'VERTICAL',
    { radius: 'radius/medium', stroke: 'color/border/subtle', width: 720 });
  const ex = center(box(card, 'Encabezado visual', 'HORIZONTAL',
    { fill: 'color/background/page', pad: 'space/6', gap: 'space/4', fillWidth: true }));
  ex.layoutWrap = 'WRAP';
  for (const e of d.ejemplos) instance(ex, e.variante, e.textos);
  const body = box(card, 'Regla', 'VERTICAL', { pad: 'space/6', gap: 'space/2', fillWidth: true });
  await text(body, titulo, 'Subtítulo', color);
  await text(body, d.texto, 'Cuerpo');
}

// Accesibilidad y código
const sc = section('Accesibilidad y código');
await text(sc, 'Accesibilidad y código', 'Título de sección');
const a = DATA.accesibilidad;
let row;
for (const [i, [titulo, cuerpo]] of [['Nombre accesible', a.nombre], ['Teclado', a.teclado],
  ['Estados', a.estados], ['En código', a.codigoNota]].entries()) {
  if (i % 2 === 0) row = box(sc, 'Fila de accesibilidad', 'HORIZONTAL', { gap: 'space/8' });
  const card = box(row, titulo, 'VERTICAL', { fill: 'color/background/page',
    radius: 'radius/medium', pad: 'space/6', gap: 'space/2', width: 720 });
  await text(card, titulo, 'Subtítulo');
  await text(card, cuerpo, 'Cuerpo', 'color/text/secondary');
  if (titulo === 'En código') {
    const code = box(card, 'Ejemplo semántico', 'VERTICAL', { fill: 'color/background/surface',
      stroke: 'color/border/subtle', radius: 'radius/medium', pad: 'space/4', fillWidth: true });
    await text(code, a.codigo, 'Ayuda');
  }
}

await text(ficha, 'Validá la implementación con teclado y tecnologías de asistencia.',
  'Ayuda', 'color/text/secondary');

return { pageId: page.id, fichaId: ficha.id };
