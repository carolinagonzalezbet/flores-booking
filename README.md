# Apps del grupo · La Comitiva, Flores y Lechugas y Nocturno

Dos apps que se conectan a **La Libreta** (https://simbolicoproductora.com/libreta/):

| Carpeta | App | Casas | En La Libreta |
| --- | --- | --- | --- |
| [`artistas/`](artistas/) | Programación y booking de artistas | Solo Flores y Lechugas | Sección **Artistas** → botón de la app de artistas |
| [`cotizador/`](cotizador/) | Cotizador de eventos | Las tres casas | Sección **Cotizador** |
| [`eventos/`](eventos/) | Páginas de eventos con reserva (floresenvivo.netlify.app) | Flores y Lechugas | Enlace público para redes y WhatsApp |

Cada carpeta tiene su `web/` (lo que se sube al hosting), su `apps-script/` (el backend en Google Sheets) y su README con la puesta en marcha.

## Conexión con La Libreta

La Libreta ya tiene el espacio para estas apps; no hay que tocar su código.

1. **Publicar las apps.** Subir `artistas/web/` y `cotizador/web/` al mismo dominio de La Libreta, por ejemplo:
   - `https://simbolicoproductora.com/artistas/`
   - `https://simbolicoproductora.com/cotizador/`
   (antes, poner `apiUrl` y `apiToken` en el `config.js` de cada una; ver su README).
2. **Ajustes → Apps del grupo** (con PIN):
   - *Cotizador de eventos* → URL del cotizador.
   - *App de artistas* → URL de la app de artistas.
   - *Enlace para artistas* → formulario donde el artista sube su material (opcional).
   - *Abrir dentro de La Libreta* → **Sí**.
3. **Programación de Flores.** Compartir la hoja «Programación Musical» (`1lwLvXCKO7HUEQZLReOuMKlvJmg-k8hP6d6Im7lPWaW4`) como lector con la cuenta de Google de La Libreta y, en **Artistas → Enlazar hoja**, pegar su enlace. La Libreta reconoce los encabezados de la hoja (Fecha, Tipo, Artista, Estado, Fecha especial, Hora, Cover, Responsable, Pieza redes, Notas, Asistencia real).
4. **Asistencia real.** La Libreta cuenta cuántos llegaron cada noche en Puerta. Ese número va en la columna «Asistencia real (pax)» de la programación, para medir la meta de 100 pax por noche.
