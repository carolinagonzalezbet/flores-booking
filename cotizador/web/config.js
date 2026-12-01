/*
 * Configuración del Cotizador Grupo La Comitiva (La Comitiva · Flores y Lechugas · Nocturno).
 *
 * apiUrl   : URL del Web App de Google Apps Script (carpeta apps-script/). Termina en /exec.
 *            Sin apiUrl el cotizador funciona para cotizar y descargar PDF, pero no guarda.
 * apiToken : debe coincidir con la propiedad TOKEN del Apps Script.
 * refreshMs: cada cuánto se refrescan precios, ajustes e historial (milisegundos).
 */
window.COT_CONFIG = {
  apiUrl: '',      // ← pega aquí la URL del Web App (termina en /exec)
  apiToken: '',
  refreshMs: 30000
};
