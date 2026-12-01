/*
 * Configuración de la app de artistas (programación y booking de Flores y Lechugas).
 *
 * sheetId : ID de la hoja "Programación Musical" (la parte entre /d/ y /edit en la URL).
 * apiUrl  : URL del Web App de Google Apps Script (carpeta apps-script/). Termina en /exec.
 * apiToken: debe coincidir con la propiedad TOKEN del Apps Script. Viaja en el navegador:
 *           es una barrera ligera, no una contraseña (ver "Seguridad" en el README).
 */
window.FL_BRAND = {
  id: 'flores',
  nombre: 'Flores y Lechugas',
  subtitulo: 'Cali · programación y booking',
  sheetId: '1lwLvXCKO7HUEQZLReOuMKlvJmg-k8hP6d6Im7lPWaW4',
  apiUrl: '',      // ← pega aquí la URL del Web App (termina en /exec)
  apiToken: '',
  logoWidth: 118,
  logos: {
    light: 'assets/flores/logo-light.png',
    dark: 'assets/flores/logo-dark.png',
    icon: 'assets/flores/star.png'
  },
  colors: {
    light: { accent: '#BE1622', 'accent-ink': '#FFFFFF', 'accent-soft': '#F8E1E3' },
    dark:  { accent: '#E83A42', 'accent-ink': '#FFFFFF', 'accent-soft': '#3A1518' }
  }
};
