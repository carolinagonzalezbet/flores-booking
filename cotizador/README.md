# Cotizador Grupo La Comitiva

Cotizador de eventos para las tres casas: **La Comitiva**, **Flores y Lechugas** y **Nocturno**. Arma la cotización con la carta y sus precios, calcula propina, IVA, anticipo y vigencia, genera el PDF con el logo de cada sede y lleva el historial con consecutivo.

## Qué hay en la carpeta

| Carpeta | Qué es |
| --- | --- |
| `web/` | La versión independiente: `index.html` (el cotizador), `api.js` (puente con Google Sheets) y `config.js`. |
| `apps-script/` | Backend en Google Apps Script vinculado a la hoja «Cotizador Grupo La Comitiva · Base de datos». |
| `claude-artifact/` | La versión que corre en claude.ai (misma app, guarda en la base de datos de Claude). |

`web/index.html` es el mismo código del cotizador de claude.ai. La única diferencia es que carga `api.js`, que ofrece las mismas funciones que la app usa en claude.ai (`claude.use('db')` y `claude.use('downloads')`) pero guardando en Google Sheets. Si cambias el cotizador en claude.ai, copias el HTML nuevo y vuelves a agregar las dos líneas `<script src="config.js">` y `<script src="api.js">` antes del script principal.

## Dónde quedan los datos

La hoja «Cotizador Grupo La Comitiva · Base de datos» (en Drive, carpeta *cotizador*) tiene tres pestañas que crea el script:

| Pestaña | Contenido |
| --- | --- |
| **Cotizaciones** | Una fila por cotización: número, estado, sede, cliente, evento, fecha, personas, total, asesor… La última columna guarda la cotización completa: no la edites. |
| **Catálogo** | Una fila por producto: CLAVE, PRODUCTO, DESCRIPCION, GRUPO, TIEMPO, MENU_EVENTOS (SI/NO), PRECIO. Puedes corregir precios aquí mismo. |
| **Config** | Ajustes (IPC, propina, IVA, anticipo, vigencia, textos, zonas), consecutivo y origen del catálogo. |

## Puesta en marcha

### 1. Backend (Apps Script vinculado a la hoja)
1. Abre la hoja «Cotizador Grupo La Comitiva · Base de datos» → **Extensiones → Apps Script**.
2. Pega `apps-script/Code.gs`. En **Configuración del proyecto** activa "Mostrar el archivo de manifiesto" y pega `apps-script/appsscript.json`.
3. Ejecuta una vez la función `prepararHoja` (crea las pestañas y pide permisos).
4. **Configuración del proyecto → Propiedades del script**: `TOKEN` = un texto largo al azar.
5. **Implementar → Nueva implementación → Aplicación web** · Ejecutar como: *Yo* · Acceso: *Cualquier persona*. Copia la URL que termina en `/exec`.

### 2. La web
1. En `web/config.js` pega `apiUrl` (la URL `/exec`) y `apiToken` (el mismo TOKEN).
2. Sube la carpeta `web/` a un hosting estático, por ejemplo `https://simbolicoproductora.com/cotizador/`.

### 3. Pasar los datos desde claude.ai
1. Abre el cotizador en claude.ai → **Ajustes → Respaldo → Descargar respaldo**.
2. Abre la versión nueva → **Ajustes → Respaldo → Restaurar desde respaldo** y elige ese archivo.
Se pasan la carta con precios, los ajustes, el consecutivo y las cotizaciones.

Para probar en tu computador: `cd web && python3 -m http.server 8080` y abre `http://localhost:8080/`.

## Seguridad
- Las cotizaciones tienen datos de clientes (nombre, teléfono, correo). `apiToken` viaja en el navegador: es una barrera ligera, no una contraseña. Abre el cotizador solo desde La Libreta (que pide clave de casa) y no publiques el enlace.
- El script escribe con la cuenta de quien lo publica: usa una cuenta del grupo que sea dueña de la hoja.

## Notas
- Los datos se refrescan cada 30 segundos (`refreshMs` en `config.js`) y al volver a la pestaña.
- El PDF y el Excel usan html2canvas, jsPDF y SheetJS desde cdnjs: el equipo necesita internet.
