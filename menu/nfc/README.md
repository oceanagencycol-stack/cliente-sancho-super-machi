# Piezas impresas para las etiquetas NFC de Súper Machi

Se generan con `python3 menu/tools/nfc.py [mesas] [desde]` (por defecto 40 mesas desde la 1). Cada QR se comprueba con zxing.

| Archivo | Para qué | Cómo se imprime |
|---|---|---|
| `tarjeta-nfc-4x6in.pdf` | Tarjeta de mesa genérica «Acerca tu celular» + QR de respaldo (`supermachirestaurante.com/carta/`) | 4×6 in, cartulina mate; la etiqueta NFC va pegada **detrás del círculo «Toca aquí»** |
| `tarjetas-nfc-mesas-4x6in.pdf` | Lo mismo, una página por mesa, con «Mesa N» y un QR que también anota la mesa (`supermachirestaurante.com/m/N/`) | 4×6 in; cada tarjeta lleva detrás la etiqueta grabada con su mismo número (`supermachirestaurante.com/mesa/N/`) |
| `tarjetas-nfc-mesas-carta.pdf` / `tarjeta-nfc-carta.pdf` | Las mismas tarjetas, **2 por hoja carta** con marcas de corte | Cualquier impresora, al 100 % (tamaño real), cartulina mate; cortar por las marcas |
| `hoja-stickers-carta.pdf` | 12 stickers «Toca aquí» de 2 in | Papel adhesivo carta (8.5×11), cortar por la línea punteada; van **encima** de una etiqueta pegada directo en la mesa |
| `tarjetas-resena-cuenta.pdf` | 10 tarjetitas de 3.5×2 in por hoja: «¿Te gustó? Cuéntalo en Google» con QR directo al formulario de reseña (`supermachirestaurante.com/resena/`) | Hoja carta en cartulina, cortar por la línea; van **dentro del porta-cuentas** |
| `sticker-toca-aqui-2in.png` | El sticker suelto (fondo transparente) | Para la imprenta o un pedido de stickers |

Notas: no pegar nada sobre metal (la etiqueta no lee); cartulina o papel encima no estorba. Si una mesa cambia de número,
se vuelve a grabar su etiqueta: la tarjeta y la etiqueta tienen que decir la misma mesa.
