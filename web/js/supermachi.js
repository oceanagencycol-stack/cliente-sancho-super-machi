// Súper Machi: la reserva por WhatsApp (sin plano de mesas: la mesa la asigna el restaurante), y los shows que ya pasaron aunque la web no se haya
// vuelto a publicar (la fecha se revisa con la hora de Miami).
(() => {
  const hoy = ahoraMiami().iso;

  const manana = ((d) => { const [y, m, dd] = d.split('-').map(Number); return new Date(Date.UTC(y, m - 1, dd + 1)).toISOString().slice(0, 10); })(hoy);
  const en = LANG === 'en';

  // carteles y páginas de shows que pasaron después del último build
  for (const c of $$('.cartel[data-fecha]')) if (c.dataset.fecha < hoy) c.classList.add('cartel--pasado');
  for (const c of $$('.tira__noche[data-fecha]')) if (c.dataset.fecha < hoy) c.classList.add('tira__noche--pasada');

  // «esta noche» y «mañana» en los carteles, la tira y la página del show (con la hora de Miami)
  for (const m of $$('[data-relativo]')) {
    const f = m.closest('[data-fecha]')?.dataset.fecha;
    const txt = f === hoy ? (en ? 'Tonight' : 'Esta noche') : f === manana ? (en ? 'Tomorrow' : 'Mañana') : '';
    if (!txt) continue;
    m.textContent = txt; m.hidden = false; m.classList.toggle('es-hoy', f === hoy);
  }

  // el destacado de la cartelera: el primer show con mesa que no haya pasado
  const dest = $('[data-destacado]');
  if (dest) {
    const shows = $$('.destacado__show', dest);
    const vivo = shows.find((x) => x.dataset.fecha >= hoy);
    for (const x of shows) x.hidden = x !== vivo;
    if (!vivo) dest.hidden = true;
    else {
      const f = vivo.dataset.fecha; const et = $('[data-relativo-largo]', vivo);
      if (et && f === hoy) { et.textContent = en ? 'Tonight' : 'Esta noche'; et.classList.add('es-hoy'); }
      else if (et && f === manana) et.textContent = en ? 'Tomorrow' : 'Mañana';
    }
  }
  const ev = $('.evento[data-fecha]');
  if (ev && ev.dataset.fecha < hoy && !ev.classList.contains('evento--pasado')) {
    ev.classList.add('evento--pasado');
    $('.evento__acciones')?.setAttribute('hidden', '');
    $('#reservar')?.setAttribute('hidden', '');
    const p = document.createElement('div'); p.className = 'evento__estado';
    p.innerHTML = LANG === 'en' ? '<p><strong>This show already happened.</strong> See the lineup for what’s next.</p><p><a class="boton" href="/en/shows/">See the lineup</a></p>'
      : '<p><strong>Este show ya pasó.</strong> Mira en la cartelera lo que viene.</p><p><a class="boton" href="/eventos/">Ver la cartelera</a></p>';
    $('.evento__datos')?.append(p);
  }
  // la barra del teléfono reserva en la página si el formulario está; si no (el show pasó), por WhatsApp
  const principal = $('.acciones__principal[data-wa]');
  if (principal && (!$('#reservar') || $('#reservar').hidden)) { principal.href = principal.dataset.wa; principal.rel = 'noopener'; }

  // la escena de la portada: el letrero dice qué plato está en pantalla (los tramos los escribe web/tools/videos.py)
  const letrero = $('.escena__plato[data-tramos]');
  const clip = $('.escena video');
  if (letrero && clip) {
    let tramos = []; try { tramos = JSON.parse(letrero.dataset.tramos); } catch { /* sin letrero */ }
    const nombre = $('[data-plato]', letrero); let actual = 0;
    clip.addEventListener('timeupdate', () => {
      const i = tramos.findIndex((x) => clip.currentTime >= x.d && clip.currentTime < x.h);
      if (i < 0 || i === actual) return;
      actual = i; letrero.classList.add('cambia');
      setTimeout(() => { nombre.textContent = tramos[i].n; letrero.classList.remove('cambia'); }, 260);
    });
  }

  // la luz del escenario. En el teléfono, el cartel apagado que cruza el centro de la pantalla recupera el color (una
  // franja fina en el medio); con ratón, la luz es el puntero: una luz cálida lo sigue y el cartel de debajo se enciende.
  const conRaton = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!conRaton && 'IntersectionObserver' in window) {
    const luz = new IntersectionObserver((es) => { for (const e of es) e.target.classList.toggle('cartel--luz', e.isIntersecting); }, { rootMargin: '-46% 0px -46% 0px' });
    for (const c of $$('.cartel--pasado')) luz.observe(c);
  }
  if (conRaton && !REDUCIDO) {
    for (const pared of $$('.pared')) {
      const luz = document.createElement('li'); luz.className = 'pared__luz'; luz.setAttribute('aria-hidden', 'true'); pared.append(luz);
      let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
      const pintar = () => { luz.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; };
      const paso = () => { x += (tx - x) * 0.2; y += (ty - y) * 0.2; pintar(); raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(paso) : 0; };
      const donde = (e) => { const r = pared.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; };
      pared.addEventListener('pointerenter', (e) => { donde(e); x = tx; y = ty; pintar(); pared.classList.add('con-luz'); });
      pared.addEventListener('pointermove', (e) => { donde(e); if (!raf) raf = requestAnimationFrame(paso); });
      pared.addEventListener('pointerleave', () => pared.classList.remove('con-luz'));
    }
  }
  // del muro al show: el cartel que se toca se vuelve el flyer de la página del show (View Transitions entre páginas).
  // Un solo elemento puede llevar el nombre: se limpia antes, también el flyer de la página actual.
  if (window.CSS && CSS.supports('view-transition-name: none')) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('.cartel__enlace');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      for (const img of $$('.cartel__enlace img, .evento__flyer img')) img.style.viewTransitionName = 'none';
      const img = $('img', a); if (img) img.style.viewTransitionName = 'flyer';
    });
    addEventListener('pageshow', (e) => { if (!e.persisted) return; setTimeout(() => { for (const img of $$('.cartel__enlace img, .evento__flyer img')) img.style.viewTransitionName = ''; }, 900); });
  }

  // reserva: la noche + la zona que se prefiere + personas → mensaje de WhatsApp
  const form = $('[data-reserva]');
  if (!form) return;
  const fecha = $('[data-hoy-min]', form);
  if (fecha) fecha.min = hoy;
  // la noche: de la lista de shows (los que ya pasaron salen de la lista) u «otra noche» con su fecha
  const show = $('[data-show]', form); const otra = $('[data-otra-fecha]', form);
  if (show) {
    for (const o of $$('option', show)) if (o.value && o.value < hoy) o.remove();
    if (show.selectedOptions[0]?.disabled || !show.value) { const libre = $$('option', show).find((o) => o.value && !o.disabled); if (libre) show.value = libre.value; }
    const ver = () => { const esOtra = !show.value; if (otra) otra.hidden = !esOtra; if (esOtra && fecha) fecha.focus(); };
    show.addEventListener('change', ver); if (otra) otra.hidden = !!show.value;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const en = LANG === 'en';
    const fechaTxt = (v) => { if (!v) return ''; const [y, m, dd] = v.split('-').map(Number); return new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString(en ? 'en-US' : 'es-US', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }); };
    const lineas = [en ? 'Hi! I’d like to reserve at Super Machi.' : 'Hola, quiero reservar en Súper Machi.'];
    const elegido = show && show.value ? show.selectedOptions[0]?.dataset.texto : '';
    if (form.dataset.evento || elegido) lineas.push(`Show: ${form.dataset.evento || elegido}`);
    else if (d.get('fecha')) lineas.push(`${en ? 'Date' : 'Fecha'}: ${fechaTxt(d.get('fecha'))}`);
    if (d.get('zona')) lineas.push(`${en ? 'Preferred area' : 'Zona preferida'}: ${d.get('zona')}`);
    lineas.push(`${en ? 'Guests' : 'Personas'}: ${d.get('personas')}`);
    if (d.get('nombre')) lineas.push(`${en ? 'Name' : 'Nombre'}: ${String(d.get('nombre')).slice(0, 60)}`);
    location.href = `https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(lineas.join('\n'))}`;
  });
})();
