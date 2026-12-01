# App de artistas · Programación y booking de Flores y Lechugas

App web para revisar disponibilidad, apartar o confirmar artistas, ver el calendario, el roster de artistas y la estrategia semanal de Flores. Los datos viven en la hoja «Programación Musical» de Google Sheets: la app lee y escribe directo en esa hoja, así que el Sheets sigue siendo la única fuente de verdad.

## Qué hay en el repositorio

| Carpeta | Qué es |
| --- | --- |
| `web/` | La app (HTML, CSS y JS sin dependencias ni build). `index.html` + `config.js` + logos en `assets/flores/`. |
| `apps-script/` | Backend en Google Apps Script que expone la hoja como API (`Code.gs`, `appsscript.json`). |
| `claude-artifact/` | La versión que corre dentro de claude.ai con el conector de Google Sheets (referencia). |

## Cómo funciona

```
Navegador (web/index.html)
   │  POST JSON {tool, input, token}
   ▼
Google Apps Script (apps-script/Code.gs, publicado como Web App)
   │  SpreadsheetApp
   ▼
Google Sheets «Programación Musical» (Programación · Artistas · Estrategia semanal · Campañas WhatsApp)
```

La app usa tres operaciones: `get_spreadsheet` (leer), `update_values` (editar una fila) y `append_values` (agregar una fecha nueva). Son los mismos nombres del conector de claude.ai, por eso el mismo código funciona en los dos lados: si hay `apiUrl` en `config.js` usa el Apps Script; si no, intenta el conector de claude.ai.

## Puesta en marcha

### 1. La hoja de Google Sheets

La hoja ya existe (`sheetId` en `config.js`).

Columnas que la app espera en **Programación** (fila 1 = encabezado):

| Col | Campo | Ejemplo |
| --- | --- | --- |
| A | Fecha (fecha real) | 14/01/2027 |
| B | Tipo | Flores en Vivo · DJ · DJ + En vivo · Reserva privada · JAM atípico |
| C | Artista | Catfish (blues) |
| D | Estado | Confirmado · Tentativo · Disponible · Privado · Cerrado · Realizado · Sin registro |
| E | Curador | Harly |
| F | Fecha especial | Puente festivo (lun 16) |
| G–J | Hora, Cover, Responsable, Ingeniero | |
| K | Pieza redes | Sí / No |
| L | ¿Repetir? | |
| M | Notas | |
| N | Asistencia real (pax) | |

**Artistas**: A Artista · B Rol · C Clave de búsqueda (texto o regex en minúsculas) · G ¿Repetir? · H Notas.
**Estrategia semanal**: A Semana (jueves, fecha) · E Fecha especial · F Meta pax · G Objetivo · H Concepto · I Piezas y canales · J Aliados · K Responsable · L Estado.
**Campañas WhatsApp**: A Fecha de envío (texto tipo "lun 7 dic") · B Campaña · C Segmento · D Mensaje · G Estado.

### 2. El backend (Google Apps Script)

1. Entra a [script.google.com](https://script.google.com) → **Nuevo proyecto**.
2. Pega `apps-script/Code.gs`. En **Configuración del proyecto** activa "Mostrar el archivo de manifiesto" y pega `apps-script/appsscript.json`.
3. **Configuración del proyecto → Propiedades del script**:
   - `SHEET_IDS`: el ID de la hoja de programación (`1lwLvXCKO7HUEQZLReOuMKlvJmg-k8hP6d6Im7lPWaW4`).
   - `TOKEN`: un texto largo al azar (el mismo que pondrás en `apiToken`).
4. **Implementar → Nueva implementación → Aplicación web** · Ejecutar como: *Yo* · Acceso: *Cualquier persona*. Autoriza los permisos.
5. Copia la URL que termina en `/exec` y pégala en `apiUrl` de `config.js`.

El script solo acepta las hojas que estén en `SHEET_IDS`.

### 3. La app

Edita `web/config.js` (apiUrl, apiToken) y publica la carpeta `web/` en cualquier hosting estático, por ejemplo `https://simbolicoproductora.com/artistas/`.

Para probarla en tu computador: `cd web && python3 -m http.server 8080` y abre `http://localhost:8080/`.

## Conexión con La Libreta

Ver el README principal del repositorio.

## Seguridad

- `apiToken` viaja en el navegador: cualquiera que abra la app puede verlo. Es una barrera ligera, no una contraseña.
- La protección real es `SHEET_IDS` (el script solo toca esas hojas) y no publicar la URL de la app abiertamente. Lo ideal es abrirla solo desde La Libreta (que ya pide clave de casa), o mueve las llamadas al backend del sistema y guarda ahí el token.
- El Apps Script escribe con la cuenta de quien lo publica: usa una cuenta de la empresa con acceso de edición a la hoja de programación.

## Notas

- Los festivos de Colombia que marca la app están cargados hasta diciembre de 2027 (`FESTIVOS` en `index.html`).
- Las fechas de **Campañas WhatsApp** se leen como texto ("lun 7 dic"); de octubre a diciembre se asume 2026 y de enero a septiembre 2027. Ajusta `campKey()` cuando pases a 2028.
- Cuando cambie el diseño de la app en claude.ai, la carpeta `claude-artifact/` es la referencia para traer esos cambios a `web/`.
