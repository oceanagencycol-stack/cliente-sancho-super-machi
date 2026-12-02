// El menú de la web de Súper Machi sale de la misma carta que el menú digital (content/supermachi/carta.json, la carta
// impresa vigente) desde el 2026-12-02: nada se escribe dos veces y los precios de la web no se quedan viejos.
// Convierte la carta al formato que pinta web/lib/comp.mjs (cartas > secciones > platos, con p número o {unidad: precio}).
// Del menu.json viejo (PDF de dic-2024) solo se conserva la carta del happy hour, que la carta impresa no trae.
const FOTOS_WEB = { cochinillo: 'cochinillo', 'tabla-mar-tierra': 'tabla', tomahawk: 'tomahawk', 'chuleticas-cordero': 'cordero-brasa', 'langosta-grille': 'langosta', 'pulpo-brasa': 'pulpo', 'crema-catalana': 'crema-catalana', flan: 'flan', 'cafe-cubano': 'cafe', mojito: 'mojito' };
const UNIDAD = { Copa: 'copa', Botella: 'botella', Trago: 'trago', Barril: 'barril' };
const CARTAS = [
  { id: 'carta', es: 'La carta', en: 'Food', secciones: ['chef', 'entrantes-frios', 'entrantes-calientes', 'cremas-sopas', 'ensaladas', 'carnes', 'pescados', 'arroces', 'acompanantes', 'grupo'] },
  { id: 'postres', es: 'Postres y café', en: 'Desserts & coffee', lema: { es: 'Cuando la vida se pone difícil, toca endulzarla', en: 'When life gets hard, sweeten it' }, secciones: ['postres', 'cafe'] },
  { id: 'bebidas', es: 'Bebidas', en: 'Drinks', lema: { es: 'Con cerveza no hay tristeza', en: 'Con cerveza no hay tristeza' }, secciones: ['cocteles', 'sangrias', 'vinos', 'cervezas', 'sin-alcohol', 'licores'] },
];

function plato(p) {
  const it = { id: p.id, n: p.n };
  const es = p.d?.es || ''; const en = p.d?.en || p.n_en || '';
  if (es || en) it.d = { es, en };
  const notaEs = []; const notaEn = [];
  if (p.personas) { notaEs.push(`Para ${p.personas} personas`); notaEn.push(`Serves ${p.personas}`); }
  if (p.por_persona) { notaEs.push('Precio por persona'); notaEn.push('Price per person'); }
  for (const v of p.variantes || []) if (typeof v.p === 'number') { notaEs.push(`${v.es}: $${v.p}`); notaEn.push(`${v.en}: $${v.p}`); }
  if (p.hh) { notaEs.push('Happy hour'); notaEn.push('Happy hour'); }
  if (notaEs.length) it.nota = { es: notaEs.join(' · '), en: notaEn.join(' · ') };
  if (p.precios?.length) it.p = Object.fromEntries(p.precios.map((x) => [UNIDAD[x.es] ?? x.es, x.p]));
  else if (typeof p.p === 'number') it.p = p.p;
  if (p.crudo) it.crudo = true;
  if (p.firma) it.firma = true;
  if (FOTOS_WEB[p.id]) it.foto = FOTOS_WEB[p.id];
  return it;
}

export function cartaWeb(carta, viejo) {
  const S = Object.fromEntries(carta.secciones.map((s) => [s.id, s]));
  const vis = (ps) => (ps || []).filter((p) => !p.oculto).map(plato);
  const nota = (s) => s.nota || (s.nota_avisos ? carta.avisos[s.nota_avisos] : null);
  const cartas = CARTAS.map((c) => ({
    id: c.id, es: c.es, en: c.en, ...(c.lema ? { lema: c.lema } : {}),
    secciones: c.secciones.filter((id) => S[id]).map((id) => {
      const s = S[id];
      const out = { id: s.id === 'chef' ? 'recomendaciones' : s.id, es: s.es, en: s.en, ...(nota(s) ? { nota: nota(s) } : {}) };
      if (s.grupos) out.grupos = s.grupos.map((g, i) => ({ id: `${s.id}-${i}`, es: g.es, en: g.en, platos: vis(g.platos) }));
      else out.platos = vis(s.platos);
      return out;
    }),
  }));
  const hh = (viejo.cartas || []).find((c) => c.id === 'happy-hour');
  if (hh) cartas.push(hh);
  return { fuente: { carta: 'content/supermachi/carta.json', happy_hour: viejo.fuente }, avisos: { crudo: carta.avisos.crudo }, cartas };
}
