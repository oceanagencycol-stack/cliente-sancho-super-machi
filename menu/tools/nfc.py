"""Piezas impresas para las etiquetas NFC de Súper Machi («Acerca tu celular»), estilo de las tarjetas QR de menu/tools/qr.py.

Escribe en menu/nfc/:
  - tarjeta-nfc-4x6in.pdf ............ tarjeta de mesa genérica: círculo «Toca aquí» (la etiqueta va pegada DETRÁS) + QR de respaldo
  - tarjetas-nfc-mesas-4x6in.pdf ..... la misma, una página por mesa, con el número de mesa y un QR que también anota la mesa
  - sticker-toca-aqui-2in.svg / .png . sticker redondo de 2 in para poner ENCIMA de una etiqueta pegada directo en la mesa
  - hoja-stickers-carta.pdf .......... 12 stickers en una hoja carta (8.5×11 in) con guía de corte, para papel adhesivo
  - *-carta.pdf ....................... las mismas tarjetas de mesa, 2 por hoja carta con marcas de corte (cualquier impresora)
  - tarjetas-resena-cuenta.pdf ....... 10 tarjetitas de 3.5×2 in por hoja carta, para el porta-cuentas: QR directo a la reseña de Google
  - *-vista.png ...................... vistas para revisar
Cada QR se comprueba con zxing-cpp (también pequeño). Las direcciones son las fijas de Ocean (qr.oceanindustries.com.co),
que redirigen al menú: lo impreso no cambia aunque cambie el destino.

Uso: python3 menu/tools/nfc.py [mesas] [desde]     (por defecto 40 mesas desde la 1; segno, Pillow, zxing-cpp, playwright)
"""
import base64, io, os, re, sys
import segno, zxingcpp
from PIL import Image

MESAS = int(sys.argv[1]) if len(sys.argv) > 1 else 40
DESDE = int(sys.argv[2]) if len(sys.argv) > 2 else 1
BASE = 'https://qr.oceanindustries.com.co/supermachi'
URL_GENERICA = BASE                     # 307 → menú con ?src=qr-mesa
URL_MESA = BASE + '/m/{}'               # 307 → menú con ?src=qr-mesa&mesa=N (la etiqueta NFC usa /supermachi/N)
URL_RESENA = BASE + '/resena'           # 307 → formulario de reseña de Google (tarjetita para el porta-cuentas)
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(RAIZ, 'menu/nfc')
TINTA = '#150D0B'; ROJO = '#BC2D27'; BRASA = '#F7922B'; CREMA = '#F2E6D0'; CAFE = '#5a3a2e'
os.makedirs(OUT, exist_ok=True)

def qr_svg(url):
    q = segno.make(url, error='h', micro=False)
    buf = io.BytesIO(); q.save(buf, kind='svg', scale=10, border=4, dark=TINTA, light='#FFFFFF', xmldecl=False, svgns=True, nl=False, omitsize=True)
    return buf.getvalue().decode()

def lee(png_bytes, url, escalas=(1, 0.5)):
    im = Image.open(io.BytesIO(png_bytes)).convert('RGB')
    for escala in escalas:
        x = im.resize((max(1, int(im.width * escala)), max(1, int(im.height * escala))), Image.LANCZOS) if escala != 1 else im
        textos = [r.text for r in zxingcpp.read_barcodes(x)]
        if url not in textos: return f'escala {escala}: {textos}'
    return None

FUENTES = os.path.join(RAIZ, 'web/public/fuentes')
f64 = lambda n: 'data:font/woff2;base64,' + base64.b64encode(open(os.path.join(FUENTES, n), 'rb').read()).decode()
CSS = f"""@font-face{{font-family:S;src:url({f64('machi-serif.woff2')});font-weight:400 800}}@font-face{{font-family:T;src:url({f64('machi-text.woff2')});font-weight:400 700}}
@font-face{{font-family:D;src:url({f64('machi-display.woff2')});font-weight:600 900}}*{{margin:0;box-sizing:border-box}}
body{{background:{CREMA};color:{TINTA};font-family:T,sans-serif}}"""
LOGO = open(os.path.join(RAIZ, 'web/public/marca/supermachi-logo.svg')).read()
LLAMA = open(os.path.join(RAIZ, 'web/public/marca/supermachi-llama.svg')).read()
LLAMA = re.sub(r'<\?xml[^>]*>', '', LLAMA)

# el teléfono con las ondas de NFC (dibujo propio)
TOQUE = f"""<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round" stroke-linejoin="round">
<g stroke="{ROJO}" stroke-width="5"><path d="M78 30a34 34 0 0 1 0 60"/><path d="M90 18a52 52 0 0 1 0 84" opacity=".55"/></g>
<rect x="28" y="22" width="40" height="76" rx="9" stroke="{TINTA}" stroke-width="5" fill="#fff"/>
<path d="M42 30h12" stroke="{TINTA}" stroke-width="4"/><circle cx="48" cy="88" r="3.2" fill="{TINTA}"/></svg>"""

def tarjeta(qr, url_txt, mesa=None):
    badge = f'<p class="mesa">Mesa {mesa}<small>Table {mesa}</small></p>' if mesa else '<p class="mesa mesa--vacia"></p>'
    return f"""<section class="p">
<div class="cabeza"><div class="logo">{LOGO}</div>{badge}</div>
<div class="toque"><div class="circulo">{TOQUE}<span>Toca aquí</span></div>
<h1>Acerca tu celular<small>Tap your phone here</small></h1>
<p class="lista">La carta con fotos · las promos de hoy · los shows · reservas</p>
<p class="resena"><span class="estrellas">★★★★★</span> ¿Te gustó? Déjanos tu reseña en Google<small>Enjoyed it? Leave us a Google review</small></p></div>
<div class="alt"><div class="qr">{qr}</div><p><b>¿No te abre?</b> Escanea el código con la cámara.<br><span>No luck? Scan the code.</span><em>{url_txt}</em></p></div>
<p class="pie">7931 NW 2nd St, Miami · 305-266-3226</p></section>"""

CSS_TARJETA = f"""@page{{size:4in 6in;margin:0}}
.p{{width:4in;height:6in;display:flex;flex-direction:column;justify-content:space-between;padding:.3in .3in .22in;border:.06in solid {ROJO};outline:.02in solid {TINTA};outline-offset:-.12in;break-after:page;overflow:hidden}}
.cabeza{{display:flex;align-items:center;justify-content:space-between}}
.logo svg{{width:1.15in;height:auto;display:block}}
.mesa{{font-family:D;font-weight:800;font-size:.34in;line-height:.9;letter-spacing:.06em;text-transform:uppercase;color:{CREMA};background:{ROJO};padding:.08in .13in .07in;border-radius:.04in;text-align:center}}
.mesa small{{display:block;font-size:.1in;letter-spacing:.14em;margin-top:.03in;opacity:.85}}
.mesa--vacia{{background:none;padding:0}}
.toque{{display:flex;flex-direction:column;align-items:center;text-align:center}}
.circulo{{position:relative;width:1.4in;height:1.4in;border-radius:50%;border:.035in dashed {ROJO};background:#fff;display:grid;place-items:center;box-shadow:0 0 0 .09in {CREMA},0 0 0 .115in rgba(188,45,39,.25)}}
.circulo svg{{width:.85in;height:.85in;margin-top:-.16in}}
.circulo span{{position:absolute;bottom:.2in;font-family:D;font-weight:800;font-size:.13in;letter-spacing:.14em;text-transform:uppercase;color:{ROJO}}}
h1{{margin-top:.14in;font-family:S;font-weight:700;font-size:.32in;line-height:1;letter-spacing:-.02em}}
h1 small{{display:block;font-family:T;font-weight:400;font-size:.14in;margin-top:.05in;color:{CAFE};letter-spacing:0}}
.lista{{margin-top:.1in;font-size:.115in;color:{CAFE}}}
.resena{{margin-top:.09in;padding:.06in .12in;border-radius:.05in;background:{TINTA};color:{CREMA};font-weight:700;font-size:.118in;line-height:1.25}}
.resena .estrellas{{color:{BRASA};letter-spacing:.02em;margin-right:.03in}}
.resena small{{display:block;font-weight:400;font-size:.095in;opacity:.8}}
.alt{{display:flex;align-items:center;gap:.14in;padding:.1in;background:#fff;border-radius:.06in;border:1px solid rgba(21,13,11,.12)}}
.qr svg{{width:1.08in;height:1.08in;display:block}}
.alt p{{font-size:.118in;line-height:1.3;color:{TINTA}}} .alt span{{color:{CAFE}}}
.alt em{{display:block;margin-top:.05in;font-style:normal;font-family:D;font-weight:700;font-size:.085in;letter-spacing:.05em;text-transform:uppercase;color:{ROJO}}}
.pie{{font-size:.11in;text-align:center;color:{CAFE}}}"""

def sticker(ancho_in):
    return f"""<div class="st" style="width:{ancho_in}in;height:{ancho_in}in">{TOQUE}<b>Toca aquí</b><span>Tap here · Menú</span></div>"""

CSS_STICKER = f""".st{{border-radius:50%;background:{CREMA};border:.07in solid {ROJO};box-shadow:inset 0 0 0 .03in {CREMA},inset 0 0 0 .045in {TINTA};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}}
.st svg{{width:46%;height:auto;margin-top:-.04in}}
.st b{{font-family:D;font-weight:800;font-size:.2in;letter-spacing:.12em;text-transform:uppercase;color:{ROJO};line-height:1;margin-top:-.02in}}
.st span{{font-size:.085in;color:{CAFE};margin-top:.03in}}"""

from playwright.sync_api import sync_playwright
fallos = []
def html(css, cuerpo): return f'<html><head><style>{CSS}{css}</style></head><body>{cuerpo}</body></html>'

with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(device_scale_factor=3)

    def vista(nombre, w_in, h_in, url=None):
        page.set_viewport_size({'width': int(w_in * 96), 'height': int(h_in * 96)})
        png = page.screenshot(full_page=False, scale='device')
        open(os.path.join(OUT, nombre + '-vista.png'), 'wb').write(png)
        if url:
            err = lee(png, url); print(nombre, 'QR lee bien' if not err else 'QR NO LEE ' + err)
            if err: fallos.append(nombre)

    # 1. tarjeta genérica
    page.set_content(html(CSS_TARJETA, tarjeta(qr_svg(URL_GENERICA), 'qr.oceanindustries.com.co/supermachi'))); page.wait_for_timeout(300)
    page.pdf(path=os.path.join(OUT, 'tarjeta-nfc-4x6in.pdf'), width='4in', height='6in', print_background=True)
    vista('tarjeta-nfc-4x6in', 4, 6, URL_GENERICA)

    # 2. una tarjeta por mesa (el QR también anota la mesa)
    mesas = range(DESDE, DESDE + MESAS)
    page.set_content(html(CSS_TARJETA, ''.join(tarjeta(qr_svg(URL_MESA.format(m)), f'qr.oceanindustries.com.co/supermachi/m/{m}', m) for m in mesas))); page.wait_for_timeout(500)
    page.pdf(path=os.path.join(OUT, 'tarjetas-nfc-mesas-4x6in.pdf'), width='4in', height='6in', print_background=True)
    for m in (mesas[0], mesas[-1]):  # se revisan la primera y la última
        page.set_content(html(CSS_TARJETA, tarjeta(qr_svg(URL_MESA.format(m)), f'qr.oceanindustries.com.co/supermachi/m/{m}', m))); page.wait_for_timeout(200)
        vista(f'tarjeta-nfc-mesa-{m}', 4, 6, URL_MESA.format(m))

    # 2b. las tarjetas de mesa en hoja carta (8.5×11): dos de 4×6 lado a lado, con marcas de corte, para cualquier impresora
    def en_carta(tarjetas):
        css = CSS_TARJETA.replace('@page{size:4in 6in;margin:0}', '@page{size:8.5in 11in;margin:0}') + '''
.hoja{position:relative;width:8.5in;height:11in;break-after:page}
.hoja .p{position:absolute;top:2.5in;break-after:auto}
.hoja .p:nth-of-type(1){left:.25in}.hoja .p:nth-of-type(2){left:4.25in}
.m{position:absolute;background:#000}
.mv{width:.5pt;height:.25in}.mh{height:.5pt;width:.25in}
.pie-h{position:absolute;bottom:.4in;width:8.5in;text-align:center;font-size:.1in;color:#777}
body{background:#fff}.hoja .p{background:#F2E6D0}'''
        marcas = ''.join(f'<i class="m mv" style="left:{x}in;top:2.15in"></i><i class="m mv" style="left:{x}in;top:8.6in"></i>' for x in (.25, 4.25, 8.25))
        marcas += ''.join(f'<i class="m mh" style="top:{y}in;left:-.0in"></i><i class="m mh" style="top:{y}in;left:8.25in"></i>' for y in (2.5, 8.5))
        hojas = []
        for i in range(0, len(tarjetas), 2):
            par = tarjetas[i:i + 2]
            hojas.append(f'<div class="hoja">{"".join(par)}{marcas}<p class="pie-h">Súper Machi · tarjetas de mesa 4×6 in · imprimir al 100 % (tamaño real), cartulina mate · cortar por las marcas</p></div>')
        return html(css, ''.join(hojas))
    page.set_content(en_carta([tarjeta(qr_svg(URL_MESA.format(m)), f'qr.oceanindustries.com.co/supermachi/m/{m}', m) for m in mesas])); page.wait_for_timeout(500)
    page.pdf(path=os.path.join(OUT, 'tarjetas-nfc-mesas-carta.pdf'), width='8.5in', height='11in', print_background=True)
    gen = tarjeta(qr_svg(URL_GENERICA), 'qr.oceanindustries.com.co/supermachi')
    page.set_content(en_carta([gen, gen])); page.wait_for_timeout(300)
    page.pdf(path=os.path.join(OUT, 'tarjeta-nfc-carta.pdf'), width='8.5in', height='11in', print_background=True)
    vista('tarjeta-nfc-carta', 8.5, 11)

    # 3. sticker de 2 in
    page.set_content(html(CSS_STICKER + 'body{background:transparent}', sticker(2))); page.wait_for_timeout(200)
    page.set_viewport_size({'width': 192, 'height': 192})
    page.screenshot(path=os.path.join(OUT, 'sticker-toca-aqui-2in.png'), omit_background=True, scale='device')
    open(os.path.join(OUT, 'sticker-toca-aqui-2in.svg'), 'w').write(TOQUE)

    # 4. hoja carta: 12 stickers (3×4) de 2 in con guía de corte
    celdas = ''.join(f'<div class="c">{sticker(2)}</div>' for _ in range(12))
    hoja = f"""@page{{size:8.5in 11in;margin:0}} body{{background:#fff}}
.h{{width:8.5in;height:11in;display:grid;grid-template-columns:repeat(3,2.2in);grid-auto-rows:2.2in;gap:.35in;justify-content:center;align-content:center}}
.c{{display:grid;place-items:center;border-radius:50%;outline:1px dashed #bbb;outline-offset:.02in;width:2.2in;height:2.2in}}
.n{{position:absolute;bottom:.25in;width:8.5in;text-align:center;font-size:.11in;color:#777}}"""
    page.set_content(html(CSS_STICKER + hoja, f'<div class="h">{celdas}</div><p class="n">Súper Machi · stickers «Toca aquí» de 2 in · cortar por la línea punteada · van encima de la etiqueta NFC</p>')); page.wait_for_timeout(300)
    page.pdf(path=os.path.join(OUT, 'hoja-stickers-carta.pdf'), width='8.5in', height='11in', print_background=True)
    vista('hoja-stickers-carta', 8.5, 11)

    # 5. tarjetitas para el porta-cuentas (3.5×2 in, 10 por hoja carta): QR directo a escribir la reseña en Google
    q = qr_svg(URL_RESENA)
    tj = f'''<div class="tj"><div class="tj__t"><div class="tj__logo">{LOGO}</div><p class="tj__e">★★★★★</p><h2>¿Te gustó?<br>Cuéntalo en Google</h2>
<p class="tj__s">Escanea, elige las estrellas y escribe lo que quieras. ¡Gracias!<br><span>Enjoyed it? Scan to leave a Google review.</span></p></div><div class="tj__qr">{q}</div></div>'''
    css_tj = f'''@page{{size:8.5in 11in;margin:0}} body{{background:#fff}}
.h{{width:8.5in;height:11in;display:grid;grid-template-columns:repeat(2,3.5in);grid-auto-rows:2in;gap:0;justify-content:center;align-content:center}}
.tj{{width:3.5in;height:2in;display:flex;align-items:center;gap:.14in;padding:.16in .18in;background:{CREMA};border:.04in solid {ROJO};outline:1px dashed #bbb;position:relative}}
.tj__t{{flex:1;min-width:0}} .tj__logo svg{{width:.78in;height:auto;display:block}}
.tj__e{{color:{BRASA};font-size:.14in;letter-spacing:.03em;margin-top:.04in}}
.tj h2{{font-family:S;font-weight:700;font-size:.17in;line-height:1.05;margin-top:.02in}}
.tj__s{{font-size:.075in;line-height:1.3;color:{CAFE};margin-top:.05in}} .tj__s span{{opacity:.85}}
.tj__qr{{flex:none;background:#fff;padding:.03in;border-radius:.04in}} .tj__qr svg{{width:1.22in;height:1.22in;display:block}}'''
    page.set_content(html(css_tj, '<div class="h">' + tj * 10 + '</div>')); page.wait_for_timeout(300)
    page.pdf(path=os.path.join(OUT, 'tarjetas-resena-cuenta.pdf'), width='8.5in', height='11in', print_background=True)
    page.set_content(html(css_tj.replace('@page{size:8.5in 11in;margin:0}', '') + 'body{background:#fff}', tj)); page.wait_for_timeout(200)
    vista('tarjeta-resena-cuenta', 3.5, 2, URL_RESENA)
    b.close()

print(f'{MESAS} tarjetas por mesa (de la {DESDE} a la {DESDE + MESAS - 1}) →', os.path.relpath(OUT, RAIZ))
sys.exit(1 if fallos else 0)
