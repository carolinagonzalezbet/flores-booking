/*
 * Configuración de marcas.
 * Elige la marca con ?marca=flores | comitiva | nocturno en la URL (por defecto: flores).
 *
 * sheetId : ID de la hoja de Google Sheets de la marca (la parte entre /d/ y /edit en la URL).
 *           Cada marca usa una copia de la plantilla de Flores (ver README).
 * apiUrl  : URL del Web App de Google Apps Script (carpeta apps-script/). Sin apiUrl la app
 *           solo funciona dentro de claude.ai con el conector de Google Sheets.
 * apiToken: debe coincidir con la propiedad TOKEN del Apps Script. Viaja en el navegador:
 *           es una barrera ligera, no una contraseña (ver "Seguridad" en el README).
 * colors  : variables de color de la interfaz (light y dark). Las que no pongas usan las de Flores.
 */
window.FL_BRANDS = {
  flores: {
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
  },

  comitiva: {
    id: 'comitiva',
    nombre: 'La Comitiva',
    subtitulo: 'Cali · programación y booking',
    sheetId: '',     // ← ID de la copia de la plantilla para La Comitiva
    apiUrl: '',
    apiToken: '',
    logoWidth: 230,
    logos: {
      light: 'assets/comitiva/logo-light.png',
      dark: 'assets/comitiva/logo-dark.png',
      icon: 'assets/comitiva/star.png'
    },
    colors: {
      light: { accent: '#B3262E', 'accent-ink': '#FFFFFF', 'accent-soft': '#F6E0E1' },
      dark:  { accent: '#E5565C', 'accent-ink': '#FFFFFF', 'accent-soft': '#3B1719' }
    }
  },

  nocturno: {
    id: 'nocturno',
    nombre: 'Nocturno',
    subtitulo: 'Bar de boleros · programación y booking',
    sheetId: '',     // ← ID de la copia de la plantilla para Nocturno
    apiUrl: '',
    apiToken: '',
    logoWidth: 220,
    logos: {
      light: 'assets/nocturno/logo-light.png',
      dark: 'assets/nocturno/logo-dark.png',
      icon: 'assets/nocturno/star.png'
    },
    // Colores provisionales (negro tinta + dorado art déco): ajústalos al manual de marca de Nocturno.
    colors: {
      light: { accent: '#8C6A1F', 'accent-ink': '#FFFFFF', 'accent-soft': '#F3EAD3' },
      dark:  { accent: '#D9B45A', 'accent-ink': '#1A1406', 'accent-soft': '#33280F' }
    }
  }
};

(function () {
  var p = new URLSearchParams(location.search);
  var id = (p.get('marca') || '').toLowerCase();
  window.FL_BRAND = window.FL_BRANDS[id] || window.FL_BRANDS.flores;
})();
