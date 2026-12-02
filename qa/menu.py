#!/usr/bin/env python3
"""Pruebas del menú digital (supermachi-menu) en un navegador de verdad, contra el servidor local o el publicado.
Uso: python3 qa/serve.py supermachi-menu 4310 &  y  python3 qa/menu.py [url]   (por defecto http://localhost:4310)
Termina en «todo en verde» o lista los fallos."""
import re
import sys
from playwright.sync_api import sync_playwright

U = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4310').rstrip('/')
fallos = []
ok = 0


def comprobar(cond, msg):
    global ok
    if cond:
        ok += 1
    else:
        fallos.append(msg)
        print('  ✗', msg)


with sync_playwright() as p:
    b = p.chromium.launch()
    movil = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    ctx = b.new_context(**movil)
    errores = []
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errores.append(str(e)))
    pg.on('console', lambda m: errores.append(m.text) if m.type == 'error' else None)

    print('carga y cabeceras')
    r = ctx.request.get(U + '/')
    comprobar(r.status == 200, f'/ da {r.status}')
    comprobar('noindex' in (r.headers.get('x-robots-tag') or ''), 'falta X-Robots-Tag: noindex')
    comprobar("default-src 'self'" in (r.headers.get('content-security-policy') or ''), 'falta la CSP')
    html = r.text()
    # desde el 2026-12-02 la carta muestra los precios de la carta impresa (pedido de Juan)
    cuerpo = re.sub(r'<script.*?</script>', '', html, flags=re.S)
    for nombre_, precio_ in (('cochinillo', '$369'), ('arroz-moro', '$3.90'), ('ron-4', '$300'), ('agua-mineral', '$7.99'), ('heineken', 'Barril')):
        trozo = re.search(r'id="%s".*?</li>' % re.escape(nombre_), cuerpo, re.S)
        comprobar(bool(trozo) and precio_ in trozo.group(0), f'«{nombre_}» no muestra {precio_}')
    comprobar('$35' in cuerpo and '+$6.99' in cuerpo, 'las promos no muestran su precio')
    for v in ('/video/escena-telefono.mp4', '/video/escena-telefono.avif', '/en/'):
        comprobar(ctx.request.get(U + v).status == 200, f'{v} no responde')

    pg.goto(U + '/?src=qr-mesa&mesa=3', wait_until='domcontentloaded')
    comprobar(pg.evaluate("document.documentElement.classList.contains('llega')"), 'al llegar por el QR no sale el telón de bienvenida')
    comprobar(pg.locator('[data-llegada-mesa]').inner_text().strip().lower() == 'mesa 3', 'el telón no dice la mesa')
    pg.wait_for_selector('[data-llegada]', state='detached', timeout=8000)
    comprobar(pg.evaluate("getComputedStyle(document.body).overflow") != 'hidden', 'después del telón la página no se puede desplazar')
    pg.goto(U + '/?src=qr-mesa', wait_until='networkidle')
    comprobar(pg.locator('[data-llegada]').count() == 0, 'el telón sale dos veces en la misma visita')
    comprobar(pg.locator('h1').inner_text().strip().lower().endswith('la carta'), 'el titular no es «La carta»')
    comprobar(pg.locator('[data-plato]').count() > 150, 'faltan platos en la carta')
    comprobar(pg.locator('.cabecera__idioma').get_attribute('href') == '/en/?src=qr-mesa', 'el otro idioma no conserva el origen del QR')
    comprobar(pg.locator('.promo [data-ahora]').count() == 2, 'las promos no llevan su marca de «ahora»')

    print('anotar, ficha y pedido')
    pg.locator('#s-entrantes-frios [data-mas]').first.click()
    comprobar(pg.locator('[data-pedido-cuenta]').inner_text() == '1', 'anotar no suma 1 al pedido')
    comprobar(pg.locator('#s-entrantes-frios .paso.anotado').count() == 1, 'el «+» no pasa a «− 1 +»')
    comprobar(pg.locator('[data-aviso]').is_visible(), 'no sale el aviso «Anotado»')
    pg.click('[data-deshacer]')
    comprobar(pg.locator('[data-pedido-barra]').is_hidden(), 'deshacer no quita lo anotado')
    pg.locator('#s-carnes [data-abrir]').nth(1).click()
    pg.wait_for_timeout(500)
    comprobar(pg.evaluate("document.querySelector('[data-ficha]').open"), 'tocar un plato no abre su ficha')
    nombre = pg.locator('[data-ficha-nombre]').inner_text()
    comprobar(pg.evaluate('location.hash').startswith('#p-'), 'la ficha no deja un enlace directo')
    pg.click('[data-ficha-paso] [data-mas]')
    pg.click('[data-ficha-paso] [data-mas]')
    comprobar(pg.locator('[data-ficha-anotado]').inner_text().startswith('2'), 'la ficha no dice cuántos hay anotados')
    pg.go_back()
    pg.wait_for_timeout(500)
    comprobar(not pg.evaluate("document.querySelector('[data-ficha]').open"), '«atrás» no cierra la ficha')
    pg.locator('#s-cervezas [data-mas]').first.click()
    pg.click('[data-abrir-pedido]')
    pg.wait_for_timeout(500)
    comprobar(pg.locator('.pedido__grupo').count() == 2, 'el pedido no se agrupa por sección')
    pg.fill('[data-pedido-mesa]', '7')
    pg.click('[data-pedido-mesero]')
    texto = pg.locator('[data-mesero]').inner_text()
    comprobar('Mesa 7' in texto and nombre in texto and '2×' in texto, 'la pantalla del mesero no trae mesa, plato y cantidad')
    pg.click('[data-mesero] [data-cerrar]')
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(500)
    pg.reload(wait_until='networkidle')
    comprobar(pg.locator('[data-pedido-cuenta]').inner_text() == '3', 'el pedido no se guarda al recargar')

    print('etiqueta NFC de mesa')
    pg.goto(U + '/?src=nfc-mesa&mesa=12', wait_until='networkidle')
    pg.wait_for_timeout(900)
    comprobar(pg.locator('[data-aviso]').is_visible() and 'mesa 12' in pg.locator('[data-aviso-texto]').inner_text(), 'la etiqueta NFC no avisa la mesa')
    comprobar(pg.locator('[data-deshacer]').is_hidden(), 'el aviso de la mesa muestra «Deshacer»')
    comprobar('mesa=' not in pg.evaluate('location.search') and 'src=nfc-mesa' in pg.evaluate('location.search'), 'la mesa no sale de la dirección o se pierde el origen')
    comprobar(pg.locator('[data-pedido-mesa]').input_value() == '12', 'la mesa de la etiqueta no queda anotada')
    comprobar(pg.locator('[data-pedido-cuenta]').inner_text() == '3', 'abrir desde la etiqueta borra el pedido')
    comprobar(pg.locator('.cabecera__idioma').get_attribute('href') == '/en/?src=nfc-mesa', 'el otro idioma no conserva el origen NFC')

    print('la casa: bienvenida de la etiqueta')
    comprobar(pg.locator('[data-casa-mesa]').inner_text().strip().lower() == 'mesa 12', 'la bienvenida no dice la mesa')
    comprobar('writereview?placeid=' in (pg.locator('[data-casa="resena"]').get_attribute('href') or ''), 'falta el enlace de reseña en Google')
    priv = pg.locator('[data-casa="privado"]').get_attribute('href') or ''
    comprobar(priv.startswith('https://wa.me/') and 'mesa%2012' in priv and '+' not in priv, 'el mensaje privado no lleva la mesa o codifica mal los espacios')
    comprobar(pg.locator('.casa [data-casa]').count() >= 5, 'faltan accesos en la bienvenida')
    print('reseña: se escribe una vez y se copia')
    pg.click('[data-casa="resena"]'); pg.wait_for_timeout(500)
    comprobar(pg.evaluate("document.querySelector('[data-resena]').open"), 'la reseña no abre su hoja')
    comprobar('writereview?placeid=' in (pg.locator('[data-resena] [data-resena-ir]').first.get_attribute('href') or ''), 'el botón de la hoja no va a Google')
    pg.fill('[data-resena-texto]', 'Prueba de QA')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(500)
    comprobar(pg.evaluate("localStorage.getItem('supermachi-menu:resena')") == 'Prueba de QA', 'el texto de la reseña no se guarda en el teléfono')
    pg.evaluate("localStorage.removeItem('supermachi-menu:resena')")
    for a in pg.locator('.casa a[href^="http"]').all():
        comprobar(a.get_attribute('target') == '_blank', 'un enlace de la bienvenida no abre aparte (se perdería la carta)')

    print('buscador, filtros y secciones')
    pg.click('[data-abrir-buscar]')
    pg.fill('[data-buscar]', 'pulpo')
    pg.wait_for_timeout(200)
    vis = pg.locator('[data-plato]:visible').count()
    comprobar(4 <= vis <= 8, f'buscar «pulpo» da {vis} platos')
    comprobar(pg.locator('mark').count() >= vis, 'el buscador no resalta lo que encuentra')
    pg.fill('[data-buscar]', 'cafe')
    comprobar(pg.locator('#s-cafe').is_visible(), 'buscar sin tilde («cafe») no encuentra «Café»')
    pg.fill('[data-buscar]', '')
    pg.click('[data-filtro="compartir"]')
    comprobar(all('compartir' in f for f in pg.locator('[data-plato]:visible').evaluate_all('els => els.map(e => e.dataset.f)')), 'el filtro «para compartir» deja pasar otros platos')
    pg.click('[data-abrir-buscar]')
    comprobar(pg.locator('[data-plato]:visible').count() > 150, 'cerrar el buscador no devuelve la carta entera')
    pg.click('[data-abrir-secciones]')
    pg.wait_for_timeout(500)
    pg.click('[data-ir][href="#s-postres"]')
    pg.wait_for_timeout(1200)
    top = pg.evaluate("document.querySelector('#s-postres').getBoundingClientRect().top")
    comprobar(0 <= top < 200, f'el panel de secciones no lleva a Postres (top {top})')

    print('enlace directo, inglés y movimiento reducido')
    p2 = ctx.new_page()
    p2.on('pageerror', lambda e: errores.append(str(e)))
    p2.goto(U + '/en/#p-pulpo-brasa', wait_until='networkidle')
    p2.wait_for_timeout(500)
    comprobar(p2.evaluate("document.querySelector('[data-ficha]').open") and p2.locator('[data-ficha-nombre]').inner_text() == 'Charcoal-grilled octopus', 'el enlace #p-… no abre la ficha (inglés)')
    c3 = b.new_context(**movil, reduced_motion='reduce')
    p3 = c3.new_page()
    p3.goto(U + '/', wait_until='networkidle')
    p3.wait_for_timeout(1200)
    comprobar(p3.evaluate("document.querySelector('video').getAttribute('src')") is None, 'con movimiento reducido corre el video')

    comprobar(not errores, f'errores en la consola: {errores[:3]}')
    b.close()

print(f'\n{ok} comprobaciones bien' + ('; todo en verde' if not fallos else f'; {len(fallos)} fallos'))
sys.exit(1 if fallos else 0)
