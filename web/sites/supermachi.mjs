// El Mesón de Súper Machi — la casa de los eventos. Firma: la pared de carteles (ver DESIGN.md).
import { h, raw, t, cuando, precio } from '../lib/util.mjs';
import { UI, fechaLarga, sello, mesAnio, hora, rangoDias, telVisible } from '../lib/i18n.mjs';
import { foto, precarga, horario, direccion, telefono, menu, redes, pedidos, wa, tel, video, icono, cabezaPlato } from '../lib/comp.mjs';
import { pagina, idioma, nav } from '../lib/shell.mjs';

const R = {
  inicio: { es: '/', en: '/en/' },
  cartelera: { es: '/eventos/', en: '/en/shows/' },
  menu: { es: '/menu/', en: '/en/menu/' },
  grupos: { es: '/grupos/', en: '/en/groups/' },
  almuerzo: { es: '/almuerzo/', en: '/en/lunch/' },
  club: { es: '/club/', en: '/en/club/' },
  visita: { es: '/visita/', en: '/en/visit/' },
  privacidad: { es: '/privacidad/', en: '/en/privacy/' },
};
const evRuta = (id, lang) => (lang === 'en' ? `/en/shows/${id}/` : `/eventos/${id}/`);

const MSG = {
  reservar: { es: 'Hola, quiero reservar una mesa en Súper Machi.', en: 'Hi! I’d like to reserve a table at Super Machi.' },
  grupo: { es: 'Hola, somos un grupo y queremos reservar en Súper Machi (y encargar para la mesa).', en: 'Hi! We’re a group and would like to reserve at Super Machi (and pre-order for the table).' },
  club: { es: 'Hola, quiero entrar al club de Súper Machi para enterarme primero de la cartelera.', en: 'Hi! I’d like to join the Super Machi club to hear about the shows first.' },
  cartelera: { es: 'Hola, avísenme cuando salga la cartelera de Súper Machi, por favor.', en: 'Hi! Please let me know when Super Machi’s next shows are announced.' },
};

export const sitio = {
  id: 'supermachi',
  nombre: 'El Mesón de Súper Machi',
  nombreCorto: 'Súper Machi',
  tema: '#150D0B',
  esquema: 'dark',
  fuentes: ['machi-serif', 'machi-text', 'machi-display', 'machi-serif-italic'], // las dos primeras se precargan (titular de la escena y texto)
  tituloPortada: { es: 'El Mesón de Súper Machi · Cena con show en Miami', en: 'El Mesón de Súper Machi · Dinner & shows in Miami' },
  cabecera, pie, acciones,
};

// ---------------------------------------------------------------- cromo
function cabecera(ctx, { ruta, alterna }) {
  const { lang } = ctx; const ui = UI[lang];
  const items = [[R.cartelera[lang], lang === 'en' ? 'Shows' : 'Cartelera'], [R.menu[lang], ui.menu], [R.grupos[lang], lang === 'en' ? 'Groups' : 'Grupos'],
    [R.almuerzo[lang], lang === 'en' ? 'Lunch' : 'Almuerzo'], [R.club[lang], 'Club'], [R.visita[lang], lang === 'en' ? 'Visit' : 'Visítanos']];
  return h`<header class="cabecera">
  <a class="cabecera__marca" href="${R.inicio[lang]}" aria-label="Súper Machi · ${lang === 'en' ? 'home' : 'inicio'}"><img src="/marca/supermachi-linea-noche.svg" width="171" height="100" alt="Super Machi"></a>
  <nav class="cabecera__nav" aria-label="${lang === 'en' ? 'Main' : 'Principal'}">${nav(ctx, items, ruta, 'cabecera__lista')}</nav>
  <div class="cabecera__fin">
    ${idioma(ctx, alterna || R.inicio[lang === 'es' ? 'en' : 'es'])}
    <a class="boton boton--cabecera" href="${wa(ctx.local.whatsapp, t(MSG.reservar, lang))}" rel="noopener" data-ev="click_whatsapp">${lang === 'en' ? 'Reserve a table' : 'Reservar mesa'}</a>
    <button class="cabecera__abrir" type="button" aria-expanded="false" aria-controls="menu-movil" data-nav-abrir><span>${ui.menu}</span></button>
  </div>
  <div class="cabecera__movil" id="menu-movil" hidden>${nav(ctx, items, ruta, 'cabecera__movil-lista')}</div>
</header>`;
}

function pie(ctx, { alterna }) {
  const { lang, local } = ctx; const ui = UI[lang];
  return h`<footer class="pie">
  <div class="pie__marca"><img src="/marca/supermachi-logo-noche.svg" width="200" height="169" alt="Super Machi Restaurant" loading="lazy">
    <p>${lang === 'en' ? 'Spanish & Cuban cooking, and a show almost every Friday and Saturday.' : 'Cocina española y cubana, y show casi cada viernes y sábado.'}</p></div>
  <div><h2 class="pie__titulo">${ui.direccion}</h2>${direccion(ctx)}<p><a href="${local.mapa}" rel="noopener" data-ev="click_directions">${ui.comoLlegar} →</a></p></div>
  <div><h2 class="pie__titulo">${ui.horario}</h2>${horario(ctx)}</div>
  <div><h2 class="pie__titulo">${lang === 'en' ? 'Reservations' : 'Reservas'}</h2>
    <p>WhatsApp ${telefono(ctx)}</p><p>RSVP ${telefono(ctx, local.rsvp)}</p>
    <h2 class="pie__titulo">${ui.redes}</h2>${redes(ctx)}</div>
  <div class="pie__base">
    <p>© ${new Date().getFullYear()} El Mesón de Súper Machi · 7931 NW 2nd St, Miami, FL 33126</p>
    <p><a href="${R.privacidad[lang]}">${ui.privacidad}</a> · <a href="${alterna}" hreflang="${lang === 'es' ? 'en' : 'es'}">${ui.idioma}</a></p>
  </div>
</footer>`;
}

function acciones(ctx) {
  const { lang, local } = ctx; const ui = UI[lang];
  return h`<nav class="acciones" aria-label="${lang === 'en' ? 'Quick actions' : 'Acciones rápidas'}">
  ${ctx.reservarAqui ? h`<a href="#reservar" data-wa="${wa(local.whatsapp, t(MSG.reservar, lang))}" class="acciones__principal">${ui.reservar}</a>` : h`<a href="${wa(local.whatsapp, t(MSG.reservar, lang))}" rel="noopener" data-ev="click_whatsapp" class="acciones__principal">${ui.reservar}</a>`}
  <a href="${tel(local.telefono)}" data-ev="click_call">${ui.llamar}</a>
  <a href="${local.mapa}" rel="noopener" data-ev="click_directions">${lang === 'en' ? 'Map' : 'Mapa'}</a>
  <a href="${R.menu[lang]}">${ui.menu}</a>
</nav>`;
}

// ---------------------------------------------------------------- la firma: la pared de carteles
const subDe = (e, lang) => (lang === 'en' && e.subtitulo_en ? e.subtitulo_en : e.subtitulo) || '';
const selloCorto = (e, lang) => { const s = sello(e.fecha, lang); return `${s.dia} ${s.num} ${s.mes}`; };
// «esta noche» / «mañana»: la web lo escribe con la hora de Miami (supermachi.js), porque el build puede ser de días antes
const pronto = (cls = 'marca marca--pronto') => h`<span class="${cls}" data-relativo hidden></span>`;

// un cartel próximo: el flyer limpio (nada encima de lo que ya dice) y debajo su placa: el sello con la fecha, el artista y
// qué noche es. Un cartel pasado sigue apagado en la pared del archivo, con «Ya pasó».
function cartel(ctx, e, { pasado, eager = false, sizes = '(min-width: 1100px) 260px, (min-width: 700px) 30vw, 46vw', ancla = false }) {
  const { lang } = ctx; const s = sello(e.fecha, lang);
  if (pasado) return h`<li class="cartel cartel--pasado" data-fecha="${e.fecha}">
    <a href="${evRuta(e.id, lang)}" class="cartel__enlace">
      ${foto(ctx, e.id, { flyer: true, sizes, cls: 'cartel__foto', eager, alt: `${e.artista} · ${fechaLarga(e.fecha, lang)}` })}
      <span class="cartel__sello" aria-hidden="true"><span>${s.dia}</span><b>${s.num}</b><span>${s.mes}</span></span>
      <span class="cartel__ya" aria-hidden="true">${lang === 'en' ? 'Past show' : 'Ya pasó'}</span>
      <span class="cartel__pie"><span class="cartel__artista">${e.artista}</span><span class="cartel__fecha">${fechaLarga(e.fecha, lang)}</span></span>
    </a>
  </li>`;
  const sub = subDe(e, lang);
  return h`<li class="cartel cartel--prox${e.agotado ? ' cartel--agotado' : ''}" data-fecha="${e.fecha}"${raw(ancla ? ` id="show-${e.id}"` : '')}>
    <a href="${evRuta(e.id, lang)}" class="cartel__enlace">
      <span class="cartel__flyer">${foto(ctx, e.id, { flyer: true, sizes, cls: 'cartel__foto', eager, alt: '' })}
        ${e.agotado ? h`<span class="marca marca--agotado">${lang === 'en' ? 'Sold out' : 'Agotado'}</span>` : pronto()}</span>
      <span class="cartel__placa">
        <span class="cartel__sello" aria-hidden="true"><span>${s.dia}</span><b>${s.num}</b><span>${s.mes}</span></span>
        <span class="cartel__texto">
          <span class="cartel__artista">${e.artista}</span>
          ${cuando(sub, () => h`<span class="cartel__sub">${sub}</span>`)}
          <span class="oculto-visual">${fechaLarga(e.fecha, lang)}</span>
        </span>
      </span>
    </a>
  </li>`;
}

// la pared: los próximos en filas que se leen en orden; el archivo, en aparejo de ladrillo (las columnas alternas bajan)
const pared = (ctx, evs, opts = {}) => h`<ol class="pared${opts.pasado ? ' pared--aparejo' : ''}${opts.cls ? ' ' + opts.cls : ''}" role="list">${evs.map((e, i) => cartel(ctx, e, { pasado: opts.pasado, eager: opts.eager && i < (opts.eagerN ?? 2), sizes: opts.sizes, ancla: opts.ancla }))}</ol>`;

// las noches de una misma semana, dichas como se dicen: «Viernes 4 y sábado 5 de diciembre» / «Fri, Dec 4 & Sat, Dec 5»
function rotuloSemana(evs, lang) {
  const fechas = [...new Set(evs.map((e) => e.fecha))];
  const y = (xs, sep, fin) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(sep)}${fin}${xs.at(-1)}`);
  if (lang === 'en') return y(fechas.map((f) => { const s = sello(f, 'en'); return `${s.dia}, ${s.mes} ${s.num}`; }), ', ', ' & ');
  const mismoMes = fechas.every((f) => f.slice(0, 7) === fechas[0].slice(0, 7));
  const partes = fechas.map((f, i) => { const l = fechaLarga(f, 'es'); return mismoMes && i < fechas.length - 1 ? l.replace(/ de \S+$/, '') : l; });
  const txt = y(partes, ', ', ' y ');
  return txt.charAt(0).toUpperCase() + txt.slice(1);
}
const lunes = (iso) => { const [a, m, d] = iso.split('-').map(Number); const t0 = Date.UTC(a, m - 1, d); const dow = (new Date(t0).getUTCDay() + 6) % 7; return new Date(t0 - dow * 864e5).toISOString().slice(0, 10); };
const agrupar = (evs, clave) => evs.reduce((g, e) => { const k = clave(e); (g.at(-1)?.k === k ? g.at(-1).evs : (g.push({ k, evs: [] }), g.at(-1).evs)).push(e); return g; }, []);

// la cartelera del mes: la tira de noches (para ver el mes de un vistazo y saltar) y los carteles por semana
function agenda(ctx, proximos) {
  const { lang } = ctx; const en = lang === 'en';
  const meses = agrupar(proximos, (e) => e.fecha.slice(0, 7));
  return h`<nav class="tira" aria-label="${en ? 'The nights at a glance' : 'Las noches de un vistazo'}"><ol role="list">${proximos.map((e) => { const s = sello(e.fecha, lang); return h`<li><a class="tira__noche${e.agotado ? ' tira__noche--agotada' : ''}" href="#show-${e.id}" data-fecha="${e.fecha}">
      <span class="tira__dia">${s.dia}</span><b class="tira__num">${s.num}</b><span class="tira__artista">${e.artista}</span>
      ${e.agotado ? h`<span class="tira__estado">${en ? 'Sold out' : 'Agotado'}</span>` : pronto('tira__estado tira__estado--pronto')}</a></li>`; })}</ol></nav>
    ${meses.map((m, im) => h`<div class="agenda__mes">
      <h3 class="agenda__mes-titulo">${((x) => x.charAt(0).toUpperCase() + x.slice(1))(mesAnio(+m.k.slice(0, 4), +m.k.slice(5, 7), lang))}</h3>
      <div class="agenda__semanas">${agrupar(m.evs, (e) => lunes(e.fecha)).map((sem, is) => h`<div class="agenda__semana agenda__semana--n${Math.min(sem.evs.length, 4)}">
        <h4 class="agenda__semana-titulo">${rotuloSemana(sem.evs, lang)}</h4>
        ${pared(ctx, sem.evs, { ancla: true, eager: im === 0 && is === 0 })}
      </div>`)}</div>
    </div>`)}`;
}

// el próximo show en grande, con la acción a la mano. Se escriben los tres primeros con mesa; supermachi.js deja ver el
// primero que no haya pasado (si la web no se vuelve a publicar, el destacado no se queda en un show de ayer)
function destacado(ctx, proximos) {
  const { lang } = ctx; const en = lang === 'en';
  const candidatos = proximos.filter((e) => !e.agotado).slice(0, 3);
  if (!candidatos.length) return '';
  const entradas = ctx.eventos.contacto_shows?.entradas;
  return h`<section class="destacado" aria-label="${en ? 'Next show' : 'Próximo show'}" data-destacado>${candidatos.map((e, i) => {
    const s = sello(e.fecha, lang); const sub = subDe(e, lang);
    return h`<article class="destacado__show" data-fecha="${e.fecha}"${raw(i ? ' hidden' : '')}>
      <a class="destacado__flyer" href="${evRuta(e.id, lang)}" tabindex="-1" aria-hidden="true">${foto(ctx, e.id, { flyer: true, sizes: '(min-width: 62rem) 420px, 88vw', eager: i === 0, alt: '' })}</a>
      <div class="destacado__datos">
        <p class="destacado__etiqueta" data-relativo-largo>${en ? 'Next show' : 'Próximo show'}</p>
        <p class="destacado__fecha"><span class="destacado__sello" aria-hidden="true"><span>${s.dia}</span><b>${s.num}</b><span>${s.mes}</span></span><time datetime="${e.fecha}">${fechaLarga(e.fecha, lang)}</time></p>
        <h2 class="destacado__artista"><a href="${evRuta(e.id, lang)}">${e.artista}</a></h2>
        ${cuando(sub, () => h`<p class="destacado__sub">${sub}</p>`)}
        <p class="destacado__acciones"><a class="boton boton--grande" href="${evRuta(e.id, lang)}#reservar">${en ? 'Reserve a table' : 'Reservar mesa'}</a>
          <a class="boton boton--sutil boton--grande boton--flecha" href="${evRuta(e.id, lang)}">${en ? 'About the show' : 'Ver el show'}${icono('flecha')}</a></p>
        ${cuando(entradas && !e.entradas_url, () => h`<p class="destacado__nota">${en ? 'Tickets are sold on ' : 'Las entradas se venden en '}<a href="${entradas.url}" rel="noopener" data-ev="click_tickets">DigitalTike.com</a>.</p>`)}
      </div>
    </article>`;
  })}</section>`;
}

// ---------------------------------------------------------------- la reserva
// Sin plano de mesas desde el 3-dic-2026 (pedido de Juliana): cada show tiene su propia disponibilidad, así que la mesa la
// asigna el restaurante; la zona es solo una preferencia.
// la reserva en tres pasos: la noche (en la cartelera, de la lista de shows; en un show, ya está elegida), la zona que
// se prefiere (opcional) y cuántos son. Sale por WhatsApp con todo escrito (supermachi.js).
function reserva(ctx, { evento = null, shows = [] } = {}) {
  const { lang, local } = ctx; const en = lang === 'en';
  const zonas = ctx.eventos.zonas;
  const personas = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20];
  const primero = shows.find((e) => !e.agotado);
  return h`<section class="reserva" id="reservar" aria-labelledby="reserva-t">
    <div class="reserva__cabeza">
      <h2 id="reserva-t" class="titulo-2">${evento ? (en ? h`Reserve for <span class="reserva__para">${evento.artista}</span>` : h`Reserva para <span class="reserva__para">${evento.artista}</span>`) : (en ? 'Reserve your table' : 'Reserva tu mesa')}</h2>
      <p>${en ? 'Three quick steps and your request goes out on WhatsApp, already written. We reply to confirm your table.' : 'Tres pasos y tu solicitud sale por WhatsApp, ya escrita. Te respondemos para confirmar la mesa.'}</p>
    </div>
    <form class="reserva__form" data-reserva data-wa="${local.whatsapp}" data-lang="${lang}" ${evento ? h`data-evento="${evento.artista} · ${fechaLarga(evento.fecha, lang)}"` : ''}>
      ${evento ? h`<div class="paso reserva__noche-fija"><p class="paso__titulo">${en ? 'Your night' : 'Tu noche'}</p>
          <p class="reserva__elegida"><span class="reserva__elegida-fecha">${selloCorto(evento, lang)}</span> ${evento.artista}</p></div>`
        : shows.length ? h`<label class="campo paso"><span class="paso__titulo">${en ? 'Which night?' : '¿Qué noche?'}</span>
          <select name="show" data-show>${shows.map((e) => h`<option value="${e.fecha}" data-texto="${e.artista} · ${fechaLarga(e.fecha, lang)}"${raw(e.agotado ? ' disabled' : (e === primero ? ' selected' : ''))}>${selloCorto(e, lang)} · ${e.artista}${e.agotado ? (en ? ' (sold out)' : ' (agotado)') : ''}</option>`)}
            <option value="">${en ? 'Another night (no show)' : 'Otra noche (sin show)'}</option></select></label>
          <label class="campo" data-otra-fecha hidden><span>${en ? 'Date' : 'Fecha'}</span><input type="date" name="fecha" data-hoy-min></label>`
        : h`<label class="campo paso"><span class="paso__titulo">${en ? 'Which night?' : '¿Qué noche?'}</span><input type="date" name="fecha" data-hoy-min></label>`}
      <fieldset class="reserva__zonas paso"><legend class="paso__titulo">${en ? 'Seating preference' : 'Preferencia de zona'} <span class="paso__opcional">${en ? '(optional)' : '(opcional)'}</span></legend>
        <div class="reserva__chips"><label class="chip"><input type="radio" name="zona" value="" checked><span>${en ? 'No preference' : 'Sin preferencia'}</span></label>${zonas.map((z) => h`<label class="chip"><input type="radio" name="zona" value="${t(z, lang)}" data-zona="${z.id}"><span>${t(z, lang)}</span></label>`)}</div>
        <p class="reserva__pista">${en ? 'Each show has its own availability, so the restaurant assigns your table and confirms it on WhatsApp.' : 'Cada show tiene su propia disponibilidad: la mesa la asigna el restaurante y te la confirma por WhatsApp.'}</p>
      </fieldset>
      <div class="reserva__fila paso"><p class="paso__titulo" id="datos-t">${en ? 'Your details' : 'Tus datos'}</p>
        <label class="campo"><span>${en ? 'Guests' : 'Personas'}</span>
          <select name="personas" aria-describedby="datos-t">${personas.map((n) => h`<option ${raw(n === 2 ? 'selected' : '')}>${n === 20 ? '20+' : n}</option>`)}</select></label>
        <label class="campo"><span>${en ? 'Name' : 'Nombre'}</span><input type="text" name="nombre" autocomplete="name" maxlength="60" aria-describedby="datos-t"></label>
      </div>
      <div class="reserva__enviar">
        <button class="boton boton--grande" type="submit" data-ev="click_whatsapp">${icono('charla')}${en ? 'Request my table on WhatsApp' : 'Pedir mi mesa por WhatsApp'}</button>
        <p class="reserva__nota">${en ? 'Prefer to call? Show reservations (RSVP): ' : '¿Prefieres llamar? Reservas para los shows (RSVP): '}${telefono(ctx, local.rsvp)}</p>
      </div>
    </form>
  </section>`;
}

// ---------------------------------------------------------------- bloques
// ---------------------------------------------------------------- la comida al frente (portada)
// un plato del menú por su id (nombre y precio salen de content/supermachi/carta.json vía web/lib/carta-web.mjs: nada se escribe dos veces)
function platoMenu(ctx, id) {
  const buscar = (x) => { if (Array.isArray(x)) { for (const v of x) { const r = buscar(v); if (r) return r; } } else if (x && typeof x === 'object') { if (x.id === id && 'p' in x) return x; for (const v of Object.values(x)) { const r = buscar(v); if (r) return r; } } return null; };
  const p = buscar(ctx.menu);
  if (!p) throw new Error(`plato desconocido en el menú: ${id}`);
  return p;
}
const sinParentesis = (n) => n.replace(/\s*\(.*?\)/g, '');

// los platos grandes de la portada: foto de la casa, nombre y precio del menú; la nota solo si el menú la trae
const PLATOS = [
  { id: 'cochinillo', foto: 'cochinillo-piel', donde: 'grupos' },
  { id: 'tomahawk', foto: 'tomahawk' },
  { id: 'langosta-grille', foto: 'langosta' },
  { id: 'pulpo-brasa', foto: 'pulpo' },
  { id: 'tabla-mar-tierra', foto: 'tabla', donde: 'grupos' },
  { id: 'chuleticas-cordero', foto: 'cordero-brasa' },
];

function escena(ctx) {
  const { lang } = ctx; const en = lang === 'en';
  const tramos = ctx.videos.escena.escritorio.tramos.map((x) => ({ d: x.desde, h: x.hasta, n: x[lang] }));
  return h`<section class="escena" aria-labelledby="hero-t">
    ${video(ctx, 'escena', { cls: 'escena__video', eager: true, alt: en ? 'Super Machi’s kitchen: meats off the grill, lobster tail, suckling pig and octopus' : 'La cocina de Súper Machi: carnes a la brasa, cola de langosta, cochinillo y pulpo' })}
    <div class="escena__texto">
      <h1 class="escena__titulo" id="hero-t">${en ? h`Fire in the kitchen, a <em>show</em> in the room` : h`Fuego en la cocina, <em>show</em> en la sala`}</h1>
      <p class="escena__entrada">${en ? 'Whole Segovia-style suckling pig, meats off the grill, lobster tail and the Cuban classics. And a live show almost every Friday and Saturday.' : 'Cochinillo segoviano entero, carnes a la brasa, cola de langosta y la cocina cubana de siempre. Y casi cada viernes y sábado, show en vivo.'}</p>
      <p class="escena__acciones"><a class="boton boton--grande" href="${wa(ctx.local.whatsapp, t(MSG.reservar, lang))}" rel="noopener" data-ev="click_whatsapp">${en ? 'Reserve a table' : 'Reservar mesa'}</a> <a class="boton boton--claro boton--grande boton--flecha" href="${R.menu[lang]}">${en ? 'See the menu' : 'Ver el menú'}${icono('flecha')}</a></p>
    </div>
    <p class="escena__plato" aria-hidden="true" data-tramos='${JSON.stringify(tramos)}'><span data-plato>${tramos[0].n}</span></p>
  </section>`;
}

function platos(ctx) {
  const { lang } = ctx; const en = lang === 'en';
  return h`<section class="platos" aria-labelledby="platos-t">
    <div class="platos__cabeza">
      <h2 class="titulo-2" id="platos-t">${en ? 'What the house is known for' : 'Lo que se pide en la casa'}</h2>
      <p>${en ? 'Straight from the kitchen to the table, with menu prices.' : 'De la cocina a la mesa, con el precio del menú.'}</p>
    </div>
    <ul class="platos__lista" role="list" data-destapa>${PLATOS.map((it, i) => {
      const p = platoMenu(ctx, it.id);
      const nota = p.nota ? t(p.nota, lang) : '';
      const href = it.donde === 'grupos' ? `${R.grupos[lang]}#${it.id}` : `${R.menu[lang]}#p-${it.id}`;
      return h`<li class="platillo platillo--${i + 1}"><a class="platillo__enlace" href="${href}">
        ${foto(ctx, it.foto, { sizes: i === 0 ? '(min-width: 62rem) 56vw, 80vw' : '(min-width: 62rem) 40vw, 80vw', cls: 'platillo__foto' })}
        <span class="platillo__texto"><span class="platillo__nombre">${sinParentesis(p.n)}</span>${cuando(nota, () => h`<span class="platillo__nota">${nota}</span>`)}</span>
        <span class="platillo__precio cifra">${precio(p.p)}</span>
      </a></li>`;
    })}</ul>
    <p class="platos__mas"><a class="boton boton--sutil boton--flecha" href="${R.menu[lang]}">${en ? 'The whole menu' : 'Todo el menú'}${icono('flecha')}</a></p>
  </section>`;
}

// la cinta: los platos pasando despacio (decorativa: los mismos nombres están en el menú)
function cinta(ctx) {
  const nombres = ['cochinillo', 'tomahawk', 'langosta-grille', 'pulpo-brasa', 'churrasco', 'tabla-mar-tierra', 'crema-catalana', 'mojito'].map((id) => sinParentesis(platoMenu(ctx, id).n));
  const serie = nombres.map((n) => h`<span class="cinta__plato">${n}</span>${icono('llama', 'cinta__llama')}`);
  return h`<div class="cinta" aria-hidden="true"><div class="cinta__pista">${serie}${serie}</div></div>`;
}

function mediodia(ctx) {
  const { lang } = ctx; const b = ctx.local.especiales.buffet;
  return h`<section class="mediodia" aria-labelledby="mediodia-t">
    ${video(ctx, 'buffet', { cls: 'mediodia__video', alt: lang === 'en' ? 'The lunch buffet being served' : 'El buffet del mediodía, servido' })}
    <div class="mediodia__texto">
      <h2 class="titulo-2" id="mediodia-t">${t(b, lang).titulo}</h2>
      <p class="mediodia__precio cifra">${precio(b.precio)}</p>
      <p class="mediodia__cuando"><strong>${rangoDias(b.dias, lang)}</strong> · ${hora(b.desde, lang)} – ${hora(b.hasta, lang)}</p>
      <p class="mediodia__nota">${t(b, lang).texto}</p>
      <p><a class="boton boton--sutil boton--flecha" href="${R.almuerzo[lang]}">${lang === 'en' ? 'About the buffet' : 'El buffet'}${icono('flecha')}</a></p>
    </div>
  </section>`;
}

function barra(ctx) {
  const { lang } = ctx; const en = lang === 'en';
  return h`<section class="barra" aria-labelledby="barra-t">
    <div class="barra__copas" aria-hidden="true">${['coctel', 'coctel3', 'mojito'].map((f, i) => foto(ctx, f, { sizes: '(min-width: 62rem) 16vw, 42vw', cls: `barra__copa barra__copa--${i + 1}`, alt: '' }))}</div>
    <div class="barra__texto">
      <h2 class="titulo-2" id="barra-t">${en ? 'Happy hour, 4 to 7' : 'Happy hour, de 4 a 7'}</h2>
      <p>${en ? 'Monday to Friday at the bar: cocktails at $6.50, beer at $3 and tapas from $4.' : 'De lunes a viernes en la barra: cócteles a $6.50, cerveza a $3 y tapas desde $4.'}</p>
      <p><a class="boton boton--sutil boton--flecha" href="${R.menu[lang]}#happy-hour">${en ? 'See happy hour' : 'Ver el happy hour'}${icono('flecha')}</a></p>
    </div>
  </section>`;
}

function visita(ctx) {
  const { lang, local } = ctx; const ui = UI[lang];
  return h`<section class="visita" aria-labelledby="visita-t">
    ${foto(ctx, 'fachada', { sizes: '(min-width: 900px) 50vw, 100vw', cls: 'visita__foto' })}
    <div class="visita__datos">
      <h2 class="titulo-2" id="visita-t">${lang === 'en' ? 'Find us' : 'Cómo llegar'}</h2>
      ${direccion(ctx)}
      ${horario(ctx)}
      <p class="visita__acciones"><a class="boton" href="${local.mapa}" rel="noopener" data-ev="click_directions">${ui.comoLlegar}</a> <a class="boton boton--sutil" href="${tel(local.telefono)}" data-ev="click_call">${ui.llamar} ${telVisible(local.telefono)}</a></p>
      <h3 class="titulo-3">${lang === 'en' ? 'Delivery' : 'A domicilio'}</h3>${pedidos(ctx)}
    </div>
  </section>`;
}

function clubTeaser(ctx) {
  const { lang } = ctx;
  return h`<section class="club-teaser" aria-labelledby="club-t">
    <h2 class="titulo-2" id="club-t">${lang === 'en' ? 'Hear about the shows first' : 'Entérate primero de la cartelera'}</h2>
    <p>${lang === 'en' ? 'The house club is coming: early access to each show, a preferred table and something for your birthday.' : 'Viene el club de la casa: preventa de cada show, mesa preferente y algo para tu cumpleaños.'}</p>
    <a class="boton" href="${R.club[lang]}">${lang === 'en' ? 'About the club' : 'Así será el club'}</a>
  </section>`;
}

// ---------------------------------------------------------------- páginas
export function paginas(ctx0) {
  const out = [];
  const { eventos } = ctx0;
  const hoyIso = ctx0.hoy; // fecha del build (solo para separar próximos de pasados; app.js lo revisa en el navegador)
  const todos = [...eventos.proximos, ...eventos.archivo].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const proximos = todos.filter((e) => e.fecha >= hoyIso);
  const pasados = todos.filter((e) => e.fecha < hoyIso).reverse();

  for (const lang of ['es', 'en']) {
    const ctx = { ...ctx0, lang };
    const ui = UI[lang];
    const L = (o) => t(o, lang);

    // ---- inicio: la comida primero (video de la cocina), los platos de la casa en grande, y después los shows
    {
      const en = lang === 'en';
      const recientes = pasados.slice(0, 6);
      // el mes de la próxima cartelera y cuántas noches trae (solo las de ese mes)
      const mesProx = proximos.length ? proximos[0].fecha.slice(0, 7) : null;
      const nProx = proximos.filter((e) => e.fecha.startsWith(mesProx || '-')).length;
      const Mes = mesProx ? ((m) => m.charAt(0).toUpperCase() + m.slice(1))(mesAnio(+mesProx.slice(0, 4), +mesProx.slice(5, 7), lang).split(' ')[0]) : '';
      const shows = h`<section class="shows" aria-labelledby="shows-t">
          <div class="shows__cabeza">
            <h2 class="titulo-2" id="shows-t">${en ? 'And almost every Friday and Saturday, a show' : 'Y casi cada viernes y sábado, show'}</h2>
            <p>${mesProx
              ? (en ? `${Mes} is on the bill: ${nProx} dinner-show nights. Since December 2025, ${pasados.length} shows have played the house.` : `${Mes} ya tiene cartelera: ${nProx} noches de cena con show. Desde diciembre de 2025, ${pasados.length} shows han pasado por la casa.`)
              : (en ? `Comedy nights, concerts and cabaret: ${pasados.length} shows since December. The next lineup is announced here.` : `Noches de humor, conciertos y cabaret: ${pasados.length} shows desde diciembre. La próxima cartelera se anuncia aquí.`)}</p>
            <p class="shows__acciones"><a class="boton boton--flecha" href="${R.cartelera[lang]}">${en ? 'See the lineup' : 'Ver la cartelera'}${icono('flecha')}</a></p>
          </div>
          ${proximos.length ? pared(ctx, proximos.slice(0, 6), { cls: 'pared--hero', sizes: '(min-width: 62rem) 200px, (min-width: 700px) 30vw, 46vw' }) : pared(ctx, recientes, { pasado: true, cls: 'pared--hero', sizes: '(min-width: 1100px) 240px, (min-width: 700px) 28vw, 46vw' })}
        </section>`;
      const cuerpo = h`${escena(ctx)}${platos(ctx)}${cinta(ctx)}${shows}${mediodia(ctx)}${barra(ctx)}${visita(ctx)}${clubTeaser(ctx)}`;
      const pre = (corte, media) => h`<link rel="preload" as="image" type="image/avif" href="/media/supermachi/video/escena-${corte}.avif" media="${media}" fetchpriority="high">`;
      out.push({ ruta: R.inicio[lang], html: pagina(ctx, { ruta: R.inicio[lang], alterna: R.inicio[lang === 'es' ? 'en' : 'es'], titulo: '', descripcion: lang === 'en' ? 'Spanish and Cuban restaurant in Miami: whole Segovia-style suckling pig, meats off the grill, lobster tail, a Cuban lunch buffet and dinner shows almost every Friday and Saturday. 7931 NW 2nd St.' : 'Restaurante español y cubano en Miami: cochinillo segoviano entero, carnes a la brasa, cola de langosta, buffet cubano al mediodía y cena con show casi cada viernes y sábado. 7931 NW 2nd St.', cuerpo, jsonld: [ctx.jsonldLocal(lang)], cls: 'p-inicio', precargas: h`${pre('telefono', '(max-width: 47.99rem)')}${pre('escritorio', '(min-width: 48rem)')}` }) });
    }

    // ---- cartelera: el próximo show en grande, el mes de un vistazo, los carteles por semana, la reserva y el archivo
    {
      const en = lang === 'en';
      const VISIBLES = 8; // del archivo se ven los últimos 8; el resto, al pedirlo (sigue en la página para quien lo busque)
      const cuerpo = h`${cabezaPlato(ctx, { titulo: en ? 'Shows' : 'Cartelera', entrada: en ? 'Dinner with a show, almost every Friday and Saturday. Pick your night, tap the poster and reserve your table: we confirm on WhatsApp.' : 'Cena con show casi cada viernes y sábado. Elige tu noche, toca el cartel y reserva tu mesa: te confirmamos por WhatsApp.', foto: 'escenario' })}
        ${destacado(ctx, proximos)}
        <section class="proximos" aria-labelledby="prox-t">
          <div class="proximos__cabeza">
            <h2 class="titulo-2" id="prox-t">${en ? 'Coming up' : 'Próximos shows'}</h2>
            ${cuando(proximos.length, () => h`<p>${en ? `${proximos.length} nights on the bill. Tap a night to jump to it.` : `${proximos.length} noches en cartelera. Toca una noche para ir a su cartel.`}</p>`)}
          </div>
          ${proximos.length ? agenda(ctx, proximos) : h`<div class="vacio">
            <p class="vacio__titulo">${en ? 'The next lineup is about to be announced.' : 'La próxima cartelera está por anunciarse.'}</p>
            <p>${en ? 'It goes up here and on Instagram first. Want a heads-up?' : 'Sale aquí y en Instagram primero. ¿Quieres que te avisemos?'}</p>
            <p class="vacio__acciones"><a class="boton" href="${wa(ctx.local.whatsapp, L(MSG.cartelera))}" rel="noopener" data-ev="click_whatsapp">${en ? 'Let me know on WhatsApp' : 'Avísame por WhatsApp'}</a> <a class="boton boton--sutil" href="${ctx.local.redes.instagram}" rel="noopener" data-ev="click_social">@supermachi_miami</a></p>
          </div>`}
        </section>
        ${reserva(ctx, { shows: proximos })}
        <section class="archivo" aria-labelledby="arch-t">
          <h2 class="titulo-2" id="arch-t">${en ? 'Who has played the house' : 'Quién ha pasado por la casa'}</h2>
          <p class="archivo__cuenta">${en ? `${pasados.length} shows since December 2025. Each one has its own page.` : `${pasados.length} shows desde diciembre de 2025. Cada uno tiene su página.`}</p>
          ${pared(ctx, pasados.slice(0, VISIBLES), { pasado: true })}
          ${cuando(pasados.length > VISIBLES, () => h`<details class="archivo__mas"><summary class="boton boton--sutil">${en ? `See all ${pasados.length} shows` : `Ver los ${pasados.length} shows`}</summary>
            ${pared(ctx, pasados.slice(VISIBLES), { pasado: true })}</details>`)}
        </section>`;
      out.push({ ruta: R.cartelera[lang], html: pagina({ ...ctx, reservarAqui: proximos.length > 0 }, { ruta: R.cartelera[lang], alterna: R.cartelera[lang === 'es' ? 'en' : 'es'], titulo: en ? 'Shows' : 'Cartelera', descripcion: en ? 'Dinner shows at El Mesón de Súper Machi in Miami: the upcoming lineup, how to reserve your table, and everyone who has played the house.' : 'Cena con show en El Mesón de Súper Machi, Miami: la próxima cartelera, cómo reservar tu mesa y todos los que han pasado por la casa.', cuerpo, jsonld: [ctx.jsonldLocal(lang)], cls: 'p-cartelera' }) });
    }

    // ---- una página por show
    for (const e of todos) {
      const en = lang === 'en';
      const pasado = e.fecha < hoyIso;
      const s = sello(e.fecha, lang); const sub = subDe(e, lang);
      const idx = todos.indexOf(e); const antes = todos[idx - 1]; const despues = todos[idx + 1];
      const siguientes = proximos.filter((x) => x.id !== e.id).slice(0, 4);
      const conMesa = proximos.find((x) => x.id !== e.id && !x.agotado && x.fecha > e.fecha) || proximos.find((x) => x.id !== e.id && !x.agotado);
      const mismos = pasados.filter((x) => x.id !== e.id && x.artista === e.artista).slice(0, 4);
      const entradas = ctx.eventos.contacto_shows?.entradas;
      const vecino = (x, cual) => h`<a class="vecinos__${cual}${x.fecha < hoyIso ? ' vecinos--pasado' : ''}" href="${evRuta(x.id, lang)}" rel="${cual === 'antes' ? 'prev' : 'next'}">
          <span class="vecinos__rotulo">${cual === 'antes' ? h`${icono('atras')}${en ? 'Previous show' : 'Show anterior'}` : h`${en ? 'Next show' : 'Siguiente show'}${icono('flecha')}`}</span>
          <span class="vecinos__show"><span class="vecinos__fecha">${selloCorto(x, lang)}</span> ${x.artista}</span></a>`;
      const cuerpo = h`<p class="volver"><a href="${R.cartelera[lang]}">${icono('atras')}${en ? 'All shows' : 'Toda la cartelera'}</a></p>
        <article class="evento${pasado ? ' evento--pasado' : ''}${e.agotado ? ' evento--agotado' : ''}" data-fecha="${e.fecha}">
          <img class="evento__aura" src="/media/supermachi/flyers/${e.id}-${ctx.media.flyers[e.id].anchos[0]}.webp" alt="" aria-hidden="true" decoding="async">
          <div class="evento__flyer">${foto(ctx, e.id, { flyer: true, sizes: '(min-width: 900px) 520px, 92vw', eager: true, alt: `${e.artista} · ${fechaLarga(e.fecha, lang)}` })}</div>
          <div class="evento__datos">
            <div class="evento__arriba">
              <p class="evento__sello" aria-hidden="true"><span>${s.dia}</span><b>${s.num}</b><span>${s.mes}</span></p>
              <p class="evento__marcas">${e.agotado && !pasado ? h`<span class="marca marca--agotado">${en ? 'Sold out' : 'Agotado'}</span>` : ''}${pasado ? '' : pronto()}<span class="marca marca--tipo">${en ? 'Dinner & show' : 'Cena con show'}</span></p>
            </div>
            <h1 class="titulo-1 evento__titulo">${e.artista}</h1>
            ${cuando(sub, () => h`<p class="evento__sub">${sub}</p>`)}
            <dl class="evento__info">
              <div><dt>${en ? 'When' : 'Cuándo'}</dt><dd><time datetime="${e.fecha}">${fechaLarga(e.fecha, lang, true)}</time>${cuando(e.horas, () => ' · ' + e.horas.map((x) => hora(x, lang)).join(en ? ' and ' : ' y '))}</dd></div>
              <div><dt>${en ? 'Where' : 'Dónde'}</dt><dd>El Mesón de Súper Machi · <a href="${ctx.local.mapa}" rel="noopener" data-ev="click_directions">7931 NW 2nd St, Miami</a></dd></div>
              ${cuando(!pasado && !e.agotado, () => h`<div><dt>${en ? 'Tables' : 'Mesas'}</dt><dd>${en ? 'Reserve below or call RSVP ' : 'Resérvala aquí abajo o llama al RSVP '}${telefono(ctx, ctx.local.rsvp)}</dd></div>`)}
              ${cuando(!pasado && !e.agotado && (e.entradas_url || entradas), () => h`<div><dt>${en ? 'Tickets' : 'Entradas'}</dt><dd><a href="${e.entradas_url || entradas.url}" rel="noopener" data-ev="click_tickets">${e.entradas_url ? (en ? 'Buy on DigitalTike' : 'Cómpralas en DigitalTike') : 'DigitalTike.com'}</a></dd></div>`)}
            </dl>
            ${pasado ? h`<div class="evento__estado"><p><strong>${en ? 'This show already happened.' : 'Este show ya pasó.'}</strong> ${en ? 'The next lineup is announced on the shows page and on Instagram.' : 'La próxima cartelera se anuncia en la cartelera y en Instagram.'}</p>
                <p><a class="boton" href="${R.cartelera[lang]}">${en ? 'See the lineup' : 'Ver la cartelera'}</a></p></div>`
              : e.agotado ? h`<div class="evento__estado evento__estado--agotado"><p><strong>${en ? 'Sold out.' : 'Agotado.'}</strong> ${en ? 'There are no seats left for this show.' : 'Ya no quedan puestos para este show.'}${conMesa ? (en ? ' The next night with tables:' : ' La siguiente noche con mesas:') : ''}</p>
                ${conMesa ? h`<a class="otra-noche" href="${evRuta(conMesa.id, lang)}#reservar"><span class="otra-noche__fecha">${selloCorto(conMesa, lang)}</span><span class="otra-noche__artista">${conMesa.artista}</span><span class="otra-noche__accion">${en ? 'Reserve' : 'Reservar'}${icono('flecha')}</span></a>` : ''}
                <p><a class="boton boton--sutil" href="${R.cartelera[lang]}">${en ? 'See the whole lineup' : 'Ver toda la cartelera'}</a></p></div>`
              : h`<p class="evento__acciones">
                ${cuando(e.entradas_url, () => h`<a class="boton boton--grande" href="${e.entradas_url}" rel="noopener" data-ev="click_tickets">${en ? 'Buy tickets' : 'Comprar entradas'}</a>`)}
                <a class="boton ${e.entradas_url ? 'boton--sutil ' : ''}boton--grande" href="#reservar">${en ? 'Reserve a table' : 'Reservar mesa'}</a>
                <a class="boton boton--sutil" href="/eventos/${e.id}.ics" download>${icono('calendario')}${en ? 'Add to calendar' : 'Añadir al calendario'}</a>
                <button class="boton boton--sutil" type="button" data-compartir>${icono('compartir')}${ui.compartir}</button></p>`}
          </div>
        </article>
        ${cuando(!pasado && !e.agotado, () => reserva(ctx, { evento: e }))}
        ${cuando(antes || despues, () => h`<nav class="vecinos" aria-label="${en ? 'Other nights' : 'Otras noches'}">${antes ? vecino(antes, 'antes') : h`<span></span>`}${despues ? vecino(despues, 'despues') : ''}</nav>`)}
        ${cuando(siguientes.length, () => h`<section class="mas" aria-labelledby="mas-t"><h2 class="titulo-2" id="mas-t">${en ? 'Also coming up' : 'También viene'}</h2>${pared(ctx, siguientes, {})}</section>`)}
        ${cuando(mismos.length, () => h`<section class="mas" aria-labelledby="mismo-t"><h2 class="titulo-2" id="mismo-t">${en ? `${e.artista} at the house before` : `${e.artista} en la casa, antes`}</h2>${pared(ctx, mismos, { pasado: true })}</section>`)}
        ${cuando(!siguientes.length && !mismos.length, () => h`<section class="mas" aria-labelledby="otros-t"><h2 class="titulo-2" id="otros-t">${en ? 'Other recent shows' : 'Otros shows recientes'}</h2>${pared(ctx, pasados.filter((x) => x.id !== e.id).slice(0, 4), { pasado: true })}</section>`)}`;
      const r = evRuta(e.id, lang);
      out.push({ ruta: r, html: pagina({ ...ctx, reservarAqui: !pasado && !e.agotado }, { ruta: r, alterna: evRuta(e.id, lang === 'es' ? 'en' : 'es'), titulo: `${e.artista} · ${fechaLarga(e.fecha, lang)}`, descripcion: lang === 'en' ? `${e.artista} live at El Mesón de Súper Machi, Miami, ${fechaLarga(e.fecha, 'en', true)}. Dinner with a show.` : `${e.artista} en vivo en El Mesón de Súper Machi, Miami, el ${fechaLarga(e.fecha, 'es', true)}. Cena con show.`, cuerpo, jsonld: [ctx.jsonldEvento(e, lang)], og: `${ctx.sitio.dominio}/media/supermachi/flyers/${e.id}-${ctx.media.flyers[e.id].anchos.at(-1)}.webp`, cls: 'p-evento' }) });
    }

    // ---- menú
    {
      const cuerpo = h`${cabezaPlato(ctx, { titulo: lang === 'en' ? 'Menu' : 'Menú', entrada: lang === 'en' ? 'Spanish and Cuban cooking, the bar and happy hour. Dish names stay in Spanish; descriptions are in English.' : 'Cocina española y cubana, la barra y el happy hour. Busca un plato, anótalo con «+» y enséñale tu comanda al mesero.', foto: 'tomahawk' })}
        ${menu(ctx, ctx.menu)}`;
      out.push({ ruta: R.menu[lang], html: pagina(ctx, { ruta: R.menu[lang], alterna: R.menu[lang === 'es' ? 'en' : 'es'], titulo: lang === 'en' ? 'Menu' : 'Menú', descripcion: lang === 'en' ? 'The full menu at El Mesón de Súper Machi, Miami: tapas, Segovia-style suckling pig, Cuban classics, cocktails, wine and happy hour, with prices.' : 'El menú completo de El Mesón de Súper Machi, Miami: tapas, cochinillo segoviano, clásicos cubanos, cócteles, vinos y happy hour, con precios.', cuerpo, jsonld: [ctx.jsonldMenu(lang)], cls: 'p-menu' }) });
    }

    // ---- grupos
    {
      const recs = ctx.menu.cartas[0].secciones[0].platos;
      const cuerpo = h`${cabezaPlato(ctx, { titulo: lang === 'en' ? 'For the big table' : 'Para la mesa grande', entrada: lang === 'en' ? 'Birthdays, family, the whole crew. These come to the table to share.' : 'Cumpleaños, la familia, el grupo completo. Esto llega a la mesa para compartir.', foto: 'cochinillo' })}
        <section class="grupos">
          <div class="grupos__foto">${foto(ctx, 'cochinillo-piel', { sizes: '(min-width: 900px) 50vw, 100vw' })}</div>
          <ul class="grupos__lista">${recs.map((p) => h`<li id="${p.id}"><h2 class="titulo-3">${p.n}</h2>${cuando(p.d, () => h`<p>${t(p.d, lang)}</p>`)}${cuando(p.nota, () => h`<p class="grupos__nota">${t(p.nota, lang)}</p>`)}<p class="grupos__precio cifra">${precio(p.p)}</p></li>`)}</ul>
        </section>
        <section class="grupos-reserva">
          ${foto(ctx, 'tabla', { sizes: '(min-width: 900px) 50vw, 100vw' })}
          <div><h2 class="titulo-2">${lang === 'en' ? 'Reserve and pre-order' : 'Reserva y encarga'}</h2>
          <p>${lang === 'en' ? 'Tell us how many you are, the day, and what you’d like for the table. The suckling pig is ordered a day ahead. For groups of 6 or more, an 18% gratuity is included in the bill.' : 'Dinos cuántos son, qué día y qué quieren para la mesa. El cochinillo se encarga con un día de anticipación. Para grupos de 6 o más, el 18 % de propina va incluido en la factura.'}</p>
          <p><a class="boton boton--grande" href="${wa(ctx.local.whatsapp, L(MSG.grupo))}" rel="noopener" data-ev="click_whatsapp">${lang === 'en' ? 'Plan it on WhatsApp' : 'Organizarlo por WhatsApp'}</a></p></div>
        </section>`;
      out.push({ ruta: R.grupos[lang], html: pagina(ctx, { ruta: R.grupos[lang], alterna: R.grupos[lang === 'es' ? 'en' : 'es'], titulo: lang === 'en' ? 'Groups' : 'Grupos', descripcion: lang === 'en' ? 'Segovia-style suckling pig for 4–6, the Surf & Turf board for 6–10 and more for big tables at El Mesón de Súper Machi, Miami.' : 'Cochinillo segoviano para 4–6, la Tabla Mar y Tierra para 6–10 y más para la mesa grande en El Mesón de Súper Machi, Miami.', cuerpo, jsonld: [ctx.jsonldLocal(lang)], cls: 'p-grupos' }) });
    }

    // ---- almuerzo
    {
      const b = ctx.local.especiales.buffet;
      const cuerpo = h`${cabezaPlato(ctx, { titulo: L(b).titulo, entrada: L(b).texto, video: 'buffet', alt: lang === 'en' ? 'The lunch buffet being served' : 'El buffet del mediodía, servido', extra: h`<p class="cabeza-plato__precio cifra">${precio(b.precio)}</p>` })}
        <section class="almuerzo">
          <div class="almuerzo__texto">
            <p class="almuerzo__cuando"><strong>${rangoDias(b.dias, lang)}</strong> · ${hora(b.desde, lang)} – ${hora(b.hasta, lang)}</p>
            <p class="almuerzo__nota">${L(b.incluye)}</p>
            <p><a class="boton boton--grande" href="${ctx.local.mapa}" rel="noopener" data-ev="click_directions">${ui.comoLlegar}</a></p>
          </div>
          <div class="almuerzo__fotos">${foto(ctx, 'buffet', { sizes: '(min-width: 900px) 45vw, 100vw' })}${foto(ctx, 'frituras', { sizes: '(min-width: 900px) 22vw, 50vw' })}${foto(ctx, 'buffet2', { sizes: '(min-width: 900px) 22vw, 50vw' })}</div>
        </section>`;
      out.push({ ruta: R.almuerzo[lang], html: pagina(ctx, { ruta: R.almuerzo[lang], alterna: R.almuerzo[lang === 'es' ? 'en' : 'es'], titulo: lang === 'en' ? 'Cuban lunch buffet' : 'Buffet cubano', descripcion: lang === 'en' ? 'Cuban lunch buffet at El Mesón de Súper Machi, Miami: Monday to Friday, 12 p.m. to 4 p.m., $12.99.' : 'Almuerzo cubano estilo buffet en El Mesón de Súper Machi, Miami: de lunes a viernes, de 12 m. a 4 p. m., $12.99.', cuerpo, jsonld: [ctx.jsonldLocal(lang)], cls: 'p-almuerzo' }) });
    }

    // ---- club
    {
      const beneficios = lang === 'en'
        ? [['48 hours early', 'Every show goes to the club two days before it’s announced.'], ['A preferred table', 'Members get first pick of the room.'], ['Your birthday', 'Something from the house on your day.']]
        : [['48 horas antes', 'Cada show le llega al club dos días antes de anunciarse.'], ['Mesa preferente', 'Los del club escogen primero dónde sentarse.'], ['Tu cumpleaños', 'Algo de la casa en tu día.']];
      const cuerpo = h`${cabezaPlato(ctx, { titulo: lang === 'en' ? 'The house club' : 'El club de la casa', entrada: lang === 'en' ? 'A card in your phone’s wallet that tells you about each show before anyone else. Opening soon.' : 'Una tarjeta en la billetera de tu teléfono que te avisa de cada show antes que a nadie. Abre muy pronto.', foto: 'mesa2' })}
        <section class="club">
          <ol class="club__beneficios">${beneficios.map(([a, b]) => h`<li><h2 class="titulo-3">${a}</h2><p>${b}</p></li>`)}</ol>
          <p class="club__nota">${lang === 'en' ? 'Benefits to be confirmed at launch.' : 'Beneficios por confirmar al abrir.'}</p>
          <p><a class="boton boton--grande" href="${wa(ctx.local.whatsapp, L(MSG.club))}" rel="noopener" data-ev="click_whatsapp">${lang === 'en' ? 'Save me a spot' : 'Quiero entrar'}</a></p>
        </section>`;
      out.push({ ruta: R.club[lang], html: pagina(ctx, { ruta: R.club[lang], alterna: R.club[lang === 'es' ? 'en' : 'es'], titulo: 'Club', descripcion: lang === 'en' ? 'Join the Súper Machi club: hear about every show first.' : 'El club de Súper Machi: entérate primero de cada show.', cuerpo, cls: 'p-club' }) });
    }

    // ---- visita
    {
      const cuerpo = h`${cabezaPlato(ctx, { titulo: lang === 'en' ? 'Visit' : 'Visítanos', entrada: lang === 'en' ? 'On NW 2nd St, by NW 79th Ave, in Miami.' : 'En la NW 2nd St, a la altura de la NW 79th Ave, en Miami.', foto: 'mesa' })}
        ${visita(ctx)}
        <section class="contacto"><h2 class="titulo-2">${lang === 'en' ? 'Talk to us' : 'Escríbenos'}</h2>
          <ul class="contacto__lista">
            <li><span>WhatsApp</span> <a href="${wa(ctx.local.whatsapp, L(MSG.reservar))}" rel="noopener" data-ev="click_whatsapp">${telVisible(ctx.local.telefono)}</a></li>
            <li><span>${lang === 'en' ? 'Phone' : 'Teléfono'}</span> ${telefono(ctx)}</li>
            <li><span>${lang === 'en' ? 'Show reservations (RSVP)' : 'Reservas de shows (RSVP)'}</span> ${telefono(ctx, ctx.local.rsvp)}</li>
          </ul>${redes(ctx)}</section>`;
      out.push({ ruta: R.visita[lang], html: pagina(ctx, { ruta: R.visita[lang], alterna: R.visita[lang === 'es' ? 'en' : 'es'], titulo: lang === 'en' ? 'Visit' : 'Visítanos', descripcion: lang === 'en' ? 'Address, hours, phone and WhatsApp for El Mesón de Súper Machi: 7931 NW 2nd St, Miami, FL 33126.' : 'Dirección, horario, teléfono y WhatsApp de El Mesón de Súper Machi: 7931 NW 2nd St, Miami, FL 33126.', cuerpo, jsonld: [ctx.jsonldLocal(lang)], cls: 'p-visita' }) });
    }

    // ---- privacidad
    out.push({ ruta: R.privacidad[lang], html: pagina(ctx, { ruta: R.privacidad[lang], alterna: R.privacidad[lang === 'es' ? 'en' : 'es'], titulo: lang === 'en' ? 'Privacy' : 'Privacidad', descripcion: lang === 'en' ? 'How this website handles your information.' : 'Cómo trata esta web tu información.', cuerpo: ctx.privacidad(lang), cls: 'p-texto' }) });
  }

  // ---- 404 (una sola, en los dos idiomas)
  {
    const ctx = { ...ctx0, lang: 'es' };
    const cuerpo = h`<section class="no-esta"><h1 class="titulo-1">Esta página no está en la cartelera</h1><p class="entrada">Puede que el enlace sea de la web anterior. <span lang="en">This page isn’t on the bill — the link may be from the old site.</span></p>
      <p><a class="boton" href="/">Ir al inicio</a> <a class="boton boton--sutil" href="/eventos/">Ver la cartelera</a> <a class="boton boton--sutil" href="/en/" lang="en">English</a></p></section>`;
    out.push({ ruta: '/404.html', archivo: '404.html', html: pagina(ctx, { ruta: '/404.html', alterna: '/en/', titulo: 'No encontrada', descripcion: 'Página no encontrada.', cuerpo, cls: 'p-404' }) });
  }

  // ---- .ics de los próximos
  const ics = proximos.map((e) => ({ ruta: `/eventos/${e.id}.ics`, archivo: `eventos/${e.id}.ics`, texto: ctx0.ics(e) }));
  return { paginas: out, extras: ics, redirecciones: redirecciones(todos), atajos: atajos() };
}

// Atajos del menú digital (etiquetas NFC de las mesas, tarjetas y QR impresos): todo a nombre de Súper Machi, en su dominio.
// Son temporales (307) a propósito: si el menú cambia de dirección se cambia MENU aquí y nada impreso ni grabado se toca.
const MENU = 'https://supermachi-menu.vercel.app'; // pasa a https://menu.supermachirestaurante.com cuando exista su CNAME en GoDaddy
const RESENA_GOOGLE = 'https://search.google.com/local/writereview?placeid=ChIJw_ZNxwa52YgRL_JvG1Dsbbw';
function atajos() {
  return [
    ['/mesa/:n(\\d{1,3})/', `${MENU}/?src=nfc-mesa&mesa=:n`], // la etiqueta NFC de cada mesa
    ['/m/:n(\\d{1,3})/', `${MENU}/?src=qr-mesa&mesa=:n`], // el QR de la tarjeta de cada mesa
    ['/carta/', `${MENU}/?src=qr-mesa`], // QR y etiquetas sin mesa
    ['/carta/en/', `${MENU}/en/?src=qr-mesa`],
    ['/nfc/', `${MENU}/?src=nfc`],
    ['/resena/', RESENA_GOOGLE], // tarjetitas del porta-cuentas
    ['/grabar/', `${MENU}/grabar/`], // la página para grabar las etiquetas (uso interno)
  ];
}

function redirecciones(todos) {
  const r = [
    ['/nuestro-menu/', '/menu/'], ['/platos-especiales/', '/grupos/'], ['/buffet-cubano/', '/almuerzo/'], ['/tickets/', '/eventos/'],
    ['/tienda/', '/eventos/'], ['/tienda/page/:n/', '/eventos/'], ['/categoria-producto/(.*)', '/eventos/'], ['/carrito/', '/eventos/'],
    ['/finalizar-compra/', '/eventos/'], ['/mi-cuenta/(.*)', '/'], ['/contactanos/', '/visita/'], ['/ubicacion/', '/visita/'],
    ['/construccion/', '/'], ['/prueba-imc/', '/'], ['/hello-world/', '/'], ['/category/(.*)', '/'], ['/author/(.*)', '/'],
    ['/blocks/(.*)', '/'], ['/producto/cochinillo-segoviano/', '/grupos/#cochinillo'], ['/producto/tabla-mar-y-tierra/', '/grupos/#tabla-mar-tierra'],
    ['/producto/tabla-mar-tierra/', '/grupos/#tabla-mar-tierra'], ['/producto/ticket/', '/eventos/'],
  ];
  for (const e of todos) {
    if (e.url_vieja) r.push([new URL(e.url_vieja).pathname, `/eventos/${e.id}/`]);
    if (e.url_vieja_tambien) r.push([new URL(e.url_vieja_tambien).pathname, `/eventos/${e.id}/`]);
  }
  r.push(['/producto/(.*)', '/eventos/']);
  return r;
}
