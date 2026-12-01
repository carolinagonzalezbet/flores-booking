# Programación y booking · Flores y Lechugas, La Comitiva y Nocturno

App web para revisar disponibilidad, apartar o confirmar artistas, ver el calendario, el roster de artistas y la estrategia semanal de cada marca. Los datos viven en una hoja de Google Sheets por marca: la app lee y escribe directo en esa hoja, así que el Sheets sigue siendo la única fuente de verdad.

## Qué hay en el repositorio

| Carpeta | Qué es |
| --- | --- |
| `web/` | La app (HTML, CSS y JS sin dependencias ni build). `index.html` + `config.js` + logos en `assets/<marca>/`. |
| `apps-script/` | Backend en Google Apps Script que expone la hoja como API (`Code.gs`, `appsscript.json`). |
| `claude-artifact/` | La versión que corre dentro de claude.ai con el conector de Google Sheets (referencia). |

## Cómo funciona

```
Navegador (web/index.html?marca=flores)
   │  POST JSON {tool, input, token}
   ▼
Google Apps Script (apps-script/Code.gs, publicado como Web App)
   │  SpreadsheetApp
   ▼
Google Sheets de la marca (Programación · Artistas · Estrategia semanal · Campañas WhatsApp)
```

La app usa tres operaciones: `get_spreadsheet` (leer), `update_values` (editar una fila) y `append_values` (agregar una fecha nueva). Son los mismos nombres del conector de claude.ai, por eso el mismo código funciona en los dos lados: si la marca tiene `apiUrl` en `config.js` usa el Apps Script; si no, intenta el conector de claude.ai.

## Puesta en marcha (por marca)

### 1. La hoja de Google Sheets

Flores ya tiene su hoja (`sheetId` en `config.js`). Para La Comitiva y Nocturno:

1. Abre la hoja de Flores → **Archivo → Hacer una copia**.
2. En la copia, borra las filas de datos de **Programación** (deja el encabezado) y ajusta **Artistas**, **Estrategia semanal** y **Campañas WhatsApp**.
3. Copia el ID de la nueva hoja (lo que va entre `/d/` y `/edit` en la URL) en `config.js`.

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
   - `SHEET_IDS`: los IDs de las hojas de las tres marcas, separados por coma.
   - `TOKEN`: un texto largo al azar (el mismo que pondrás en `apiToken`).
4. **Implementar → Nueva implementación → Aplicación web** · Ejecutar como: *Yo* · Acceso: *Cualquier persona*. Autoriza los permisos.
5. Copia la URL que termina en `/exec` y pégala en `apiUrl` de cada marca en `config.js`.

Un solo Apps Script sirve a las tres marcas: la app manda el `spreadsheetId` de la marca en cada llamada y el script solo acepta los de `SHEET_IDS`.

### 3. La app

Edita `web/config.js` (sheetId, apiUrl, apiToken, colores) y publica la carpeta `web/` en cualquier hosting estático. Cada marca se abre con un parámetro:

```
https://tu-dominio/programacion/?marca=flores
https://tu-dominio/programacion/?marca=comitiva
https://tu-dominio/programacion/?marca=nocturno
```

Para probarla en tu computador: `cd web && python3 -m http.server 8080` y abre `http://localhost:8080/?marca=flores`.

## Integrarla al sistema de las tres marcas

- **Como módulo embebido**: `<iframe src="https://tu-dominio/programacion/?marca=flores" style="width:100%;height:100vh;border:0"></iframe>`. El selector de marca de tu sistema solo cambia el parámetro `marca`.
- **Como parte del código del sistema**: copia `web/` dentro del front y sirve `index.html` en una ruta propia. No necesita build ni librerías; si tu sistema ya tiene un backend, puedes reemplazar `makeApiClient()` en `index.html` por llamadas a tu API mientras respete las tres operaciones de arriba.
- **Nueva marca**: agrega una entrada en `window.FL_BRANDS` (`config.js`), sus logos en `web/assets/<marca>/` y su hoja en `SHEET_IDS`.

## Seguridad

- `apiToken` viaja en el navegador: cualquiera que abra la app puede verlo. Es una barrera ligera, no una contraseña.
- La protección real es `SHEET_IDS` (el script solo toca esas hojas) y no publicar la URL de la app abiertamente. Si el sistema de las marcas tiene login, sirve la app solo detrás de ese login, o mueve las llamadas al backend del sistema y guarda ahí el token.
- El Apps Script escribe con la cuenta de quien lo publica: usa una cuenta de la empresa con acceso de edición a las tres hojas.

## Notas

- Los festivos de Colombia que marca la app están cargados hasta diciembre de 2027 (`FESTIVOS` en `index.html`).
- Las fechas de **Campañas WhatsApp** se leen como texto ("lun 7 dic"); de octubre a diciembre se asume 2026 y de enero a septiembre 2027. Ajusta `campKey()` cuando pases a 2028.
- Cuando cambie el diseño de la app en claude.ai, la carpeta `claude-artifact/` es la referencia para traer esos cambios a `web/`.
