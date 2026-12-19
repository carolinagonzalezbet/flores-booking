# Eventos · Flores y Lechugas

Sitio de eventos con reserva (floresenvivo.netlify.app). Cada evento tiene su página con imagen,
datos, descripción y formulario de reserva. Las reservas llegan a Netlify Forms (formulario "reservas").

## Agregar un evento
1. Sube la imagen cuadrada a `src/assets/eventos/` (y el QR de pago a `src/assets/qr/` si aplica).
2. Copia un bloque en `eventos.json` y cambia slug, fecha (AAAA-MM-DD), fechaTexto, hora, cover, género,
   imagen, qr y descripción. `publicado: false` lo oculta.
3. Opcional: imagen para compartir de 1200×630 en `src/assets/og/<slug>.jpg`.
4. Publica. Netlify corre `node build.js` y genera `dist/`.

La página queda en `/eventos/<slug>/`.
