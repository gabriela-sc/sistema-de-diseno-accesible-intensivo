// Revisa un componente y su ficha. Solo lee. Se ejecuta con use_figma, con
// `const DATA = { componentId: '1:2', fichaId: '3:4' };` delante.
// fichaId es opcional.

const pageOf = n => { while (n.type !== 'PAGE') n = n.parent; return n; };
const comp = await figma.getNodeByIdAsync(DATA.componentId);
if (!comp) throw new Error('No existe componentId');
await pageOf(comp).loadAsync();
const ficha = DATA.fichaId ? await figma.getNodeByIdAsync(DATA.fichaId) : null;
if (ficha) await pageOf(ficha).loadAsync();

const errores = new Set();
const avisos = new Set();
const cache = {};
const variable = async id => (cache[id] ??= await figma.variables.getVariableByIdAsync(id));
const collection = {};
for (const c of await figma.variables.getLocalVariableCollectionsAsync()) collection[c.id] = c.name;

// Los nodos de adentro de una instancia pertenecen a otro componente.
function own(root) {
  const out = [];
  (function walk(n) {
    out.push(n);
    if (n.type !== 'INSTANCE' && 'children' in n) n.children.forEach(walk);
  })(root);
  return out;
}

async function check(root, zona) {
  for (const n of own(root)) {
    const where = `${zona}: «${n.name}» (${n.id})`;
    if (n.type === 'INSTANCE' || n.type === 'COMPONENT_SET') continue;
    for (const key of ['fills', 'strokes']) {
      if (!(key in n) || !Array.isArray(n[key])) continue;
      for (const p of n[key]) {
        if (p.visible === false || p.type !== 'SOLID') continue;
        const id = p.boundVariables?.color?.id;
        if (!id) errores.add(`Color sin variable en ${where}`);
        else {
          const v = await variable(id);
          if (collection[v.variableCollectionId] !== 'TrenesArg · Color semántico')
            errores.add(`Usa ${v.name}, que no es un rol, en ${where}`);
        }
      }
    }
    if (n.type === 'TEXT' && (typeof n.textStyleId !== 'string' || !n.textStyleId))
      errores.add(`Texto sin estilo en ${where}`);
    if ((n.type === 'FRAME' || n.type === 'COMPONENT') && n.children.length && n.layoutMode === 'NONE')
      errores.add(`Sin auto layout: ${where}`);
    const bound = n.boundVariables || {};
    if ('layoutMode' in n && n.layoutMode !== 'NONE' && n !== ficha) {
      for (const k of ['itemSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'])
        if (n[k] > 0 && !bound[k]) errores.add(`Espacio sin variable (${k}=${n[k]}) en ${where}`);
    }
    if ('topLeftRadius' in n)
      for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'])
        if (n[k] > 0 && !bound[k]) errores.add(`Radio sin variable en ${where}`);
  }
}

// Contraste
async function rgb(paint) {
  const id = paint.boundVariables?.color?.id;
  if (!id) return paint.color;
  let v = await variable(id);
  let val = Object.values(v.valuesByMode)[0];
  while (val?.type === 'VARIABLE_ALIAS') {
    v = await variable(val.id);
    val = Object.values(v.valuesByMode)[0];
  }
  return val;
}
const lum = c => [c.r, c.g, c.b]
  .map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  .reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const solid = n => Array.isArray(n.fills) && n.fills.find(p => p.type === 'SOLID' && p.visible !== false);

const variants = comp.type === 'COMPONENT_SET' ? comp.children : [comp];
for (const v of variants) {
  await check(v, 'Componente');
  if (v.height < 44 || v.width < 44)
    avisos.add(`«${v.name}» mide ${Math.round(v.width)}×${Math.round(v.height)}: si se pulsa, necesita 44×44`);
  if (/Deshabilitado|Disabled/.test(v.name)) continue;
  for (const t of v.findAllWithCriteria({ types: ['TEXT'] })) {
    const fg = solid(t);
    if (!fg || !t.visible) continue;
    let bgNode = t.parent;
    while (bgNode !== comp.parent && !solid(bgNode)) bgNode = bgNode.parent;
    const bg = bgNode === comp.parent || bgNode.type === 'COMPONENT_SET'
      ? { r: 1, g: 1, b: 1 } : await rgb(solid(bgNode));
    const size = typeof t.fontSize === 'number' ? t.fontSize : 14;
    const min = size >= 24 ? 3 : 4.5;
    const r = ratio(await rgb(fg), bg);
    if (r < min) errores.add(`Contraste ${r.toFixed(2)}:1 (mínimo ${min}:1) en «${t.name}» de «${v.name}»`);
  }
}

if (!comp.description) errores.add('El componente no tiene descripción');
const defs = comp.componentPropertyDefinitions;
for (const [name, d] of Object.entries(defs)) {
  if (['Style', 'State', 'Type', 'Status'].includes(name))
    avisos.add(`Propiedad en inglés: ${name}`);
  if (d.type === 'VARIANT' && /^(Estado|State)$/.test(name) &&
      !d.variantOptions.some(o => /foco|focus/i.test(o)))
    avisos.add('No hay variante de foco');
}

if (ficha) {
  await check(ficha, 'Ficha');
  const texts = ficha.findAllWithCriteria({ types: ['TEXT'] }).map(t => t.characters);
  for (const s of ['Componente', 'Variantes', 'Anatomía', 'Uso', 'Hacé', 'Evitá',
    'Accesibilidad y código', 'Nombre accesible', 'Teclado', 'Estados', 'En código'])
    if (!texts.includes(s)) errores.add(`Falta en la ficha: ${s}`);
  if (!texts.some(t => t.startsWith('Validá la implementación')))
    errores.add('Falta la frase de cierre');
  const shown = new Set();
  for (const i of ficha.findAllWithCriteria({ types: ['INSTANCE'] })) {
    let visible = true;
    for (let p = i; p && p !== ficha; p = p.parent) if (!p.visible) visible = false;
    if (visible) shown.add((await i.getMainComponentAsync())?.id);
  }
  const hidden = variants.filter(v => !shown.has(v.id)).map(v => v.name);
  if (hidden.length) errores.add(`Variantes que la ficha no muestra: ${hidden.join(' | ')}`);
}

return {
  errores: [...errores].slice(0, 60), totalErrores: errores.size,
  avisos: [...avisos].slice(0, 30), totalAvisos: avisos.size,
  aMano: ['Lector de pantalla', 'Teclado', 'Ningún estado depende solo del color',
    'Contraste 3:1 en bordes de controles'],
};
