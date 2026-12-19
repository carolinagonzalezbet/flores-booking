// Genera el sitio de eventos de Flores y Lechugas a partir de eventos.json.
// Sin dependencias: node build.js  →  carpeta dist/
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const OUT = path.join(ROOT, "dist");
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "eventos.json"), "utf8"));
const S = data.sitio;

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    const a = path.join(src, f), b = path.join(dst, f);
    fs.statSync(a).isDirectory() ? copyDir(a, b) : fs.copyFileSync(a, b);
  }
}
function write(rel, html) {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
}

const STAR = (size, color = "#BE1622") =>
  `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true" stroke="${color}" stroke-width="6" stroke-linecap="round"><line x1="50" y1="6" x2="50" y2="94"/><line x1="6" y1="50" x2="94" y2="50"/><line x1="19" y1="19" x2="81" y2="81"/><line x1="81" y1="19" x2="19" y2="81"/></svg>`;

const CSS = `
@font-face{font-family:'Cinzel';font-weight:600;src:url(/assets/fonts/cinzel-latin-600-normal.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Cinzel';font-weight:700;src:url(/assets/fonts/cinzel-latin-700-normal.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Josefin Sans';font-weight:400;src:url(/assets/fonts/josefin-sans-latin-400-normal.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Josefin Sans';font-weight:600;src:url(/assets/fonts/josefin-sans-latin-600-normal.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Josefin Sans';font-weight:700;src:url(/assets/fonts/josefin-sans-latin-700-normal.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Josefin Sans';font-weight:600;font-style:italic;src:url(/assets/fonts/josefin-sans-latin-600-italic.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Josefin Sans';font-weight:700;font-style:italic;src:url(/assets/fonts/josefin-sans-latin-700-italic.woff2) format('woff2');font-display:swap}
:root{--crema:#EFE6D3;--papel:#F8F3E8;--tinta:#1A1A1A;--rojo:#BE1622;--borde:#D9CDB4}
*{box-sizing:border-box}
html,body{margin:0;background:var(--crema);color:var(--tinta);font-family:'Josefin Sans',system-ui,sans-serif;font-size:17px;line-height:1.5;-webkit-font-smoothing:antialiased}
a{color:var(--rojo)}
img{max-width:100%;height:auto;display:block}
.wrap{max-width:1040px;margin:0 auto;padding:20px 18px 40px}
.top{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:6px 0 18px}
.top img{height:64px;width:auto}
.top nav a{font-weight:700;font-size:13px;letter-spacing:2px;text-transform:uppercase;text-decoration:none;color:var(--tinta)}
.frame{position:relative;border:2px solid var(--tinta);outline:1px solid var(--rojo);outline-offset:-10px;padding:28px 22px;background:var(--crema)}
.frame>.c{position:absolute;background:var(--crema);border-radius:50%;line-height:0}
.c.tl{top:-17px;left:-17px}.c.tr{top:-17px;right:-17px}.c.bl{bottom:-17px;left:-17px}.c.br{bottom:-17px;right:-17px}
.kicker{font-style:italic;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:var(--rojo);font-size:14px}
h1{font-family:'Cinzel',serif;font-weight:700;text-transform:uppercase;font-size:clamp(40px,8vw,76px);line-height:1;margin:8px 0 6px}
h2{font-family:'Cinzel',serif;font-weight:700;text-transform:uppercase;font-size:24px;margin:0 0 12px}
.sub{font-size:15px;letter-spacing:4px;text-transform:uppercase}
.hero{display:grid;grid-template-columns:1fr;gap:26px}
@media(min-width:820px){.hero{grid-template-columns:1.05fr 1fr;align-items:start}}
.photo{border:2px solid var(--tinta);background:#000}
.facts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:20px 0}
.fact{background:var(--papel);border:1px solid var(--borde);padding:10px 12px}
.fact b{display:block;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:var(--rojo)}
.fact span{font-weight:700;font-size:18px}
.btn{display:inline-block;background:var(--rojo);color:#fff;font-weight:700;letter-spacing:2px;text-transform:uppercase;text-decoration:none;border:0;padding:15px 22px;font-size:15px;cursor:pointer;font-family:inherit;width:100%;text-align:center}
.btn:hover{background:#9E101B}
.btn.ghost{background:transparent;color:var(--tinta);border:2px solid var(--tinta);padding:11px 14px;font-size:12px;flex:1 1 200px;width:auto}
.row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.desc p{margin:0 0 12px}
.small{font-size:14px;color:#555}
section.block{margin-top:34px}
form{display:grid;gap:14px}
label{font-weight:700;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;display:grid;gap:6px}
label small{font-weight:400;text-transform:none;letter-spacing:0;color:#666;font-size:13px}
input,select{font:inherit;font-weight:400;letter-spacing:0;text-transform:none;font-size:17px;padding:12px 12px;border:1.5px solid var(--tinta);background:#fff;border-radius:0;width:100%;color:var(--tinta)}
input:focus,select:focus{outline:3px solid rgba(190,22,34,.35);outline-offset:1px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media(max-width:520px){.two{grid-template-columns:1fr}}
.pay{background:var(--papel);border:1px solid var(--borde);padding:16px}
.pay img{max-width:240px;margin:10px auto;border:1px solid var(--borde)}
.hp{position:absolute;left:-9999px}
.ok{display:none;background:#fff;border:2px solid var(--rojo);padding:18px;text-align:center}
.ok.show{display:block}
.err{color:var(--rojo);font-weight:700;display:none}
.cards{display:grid;gap:18px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}
.card{background:var(--papel);border:1px solid var(--borde);text-decoration:none;color:var(--tinta);display:block}
.card .t{padding:14px}
.card h3{font-family:'Cinzel',serif;text-transform:uppercase;margin:4px 0;font-size:24px}
footer{margin-top:40px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-style:italic;font-weight:600;font-size:13px;letter-spacing:2px;text-transform:uppercase}
footer a{color:var(--tinta);text-decoration:none}
.empty{padding:30px;text-align:center}
`;

function pixel() {
  if (!S.metaPixelId) return "";
  return `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${esc(S.metaPixelId)}');fbq('track','PageView');</script>`;
}

function layout({ title, desc, ogImage, url, body, extraHead = "" }) {
  return `<!doctype html>
<html lang="es-CO"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_CO">
<meta property="og:site_name" content="${esc(S.nombre)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#EFE6D3">
<link rel="icon" href="/assets/logo-fyl.png">
<style>${CSS}</style>${extraHead}${pixel()}
</head><body><div class="wrap">
<header class="top"><a href="/"><img src="/assets/logo-fyl.png" alt="Flores y Lechugas"></a><nav><a href="/">Eventos</a></nav></header>
${body}
<footer><span>${esc(S.direccion)}</span><span><a href="https://wa.me/${esc(S.whatsapp)}">Reservas ${esc(S.reservasTel)}</a> · <a href="https://instagram.com/${esc(S.instagram)}">@${esc(S.instagram)}</a></span></footer>
</div></body></html>`;
}

const corners = `<span class="c tl">${STAR(32)}</span><span class="c tr">${STAR(32)}</span><span class="c bl">${STAR(32)}</span><span class="c br">${STAR(32)}</span>`;

function gcalLink(e) {
  const d = e.fecha.replace(/-/g, "");
  const m = /^(\d{1,2}):(\d{2})\s*([ap])/.exec(e.hora.replace(/\./g, "").toLowerCase()) || [];
  let h = +(m[1] || 20); if (m[3] === "p" && h < 12) h += 12;
  const hh = String(h).padStart(2, "0"), mm = m[2] || "00";
  const end = String(Math.min(h + 4, 23)).padStart(2, "0");
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `${e.titulo} · ${e.formato} en ${S.nombre}`,
    dates: `${d}T${hh}${mm}00/${d}T${end}${mm}00`,
    ctz: "America/Bogota",
    location: S.direccion,
    details: `${S.url}/eventos/${e.slug}/`,
  });
  return "https://calendar.google.com/calendar/render?" + q.toString();
}

function eventPage(e) {
  const url = `${S.url}/eventos/${e.slug}/`;
  const og = `${S.url}/${e.og && fs.existsSync(path.join(ROOT, "src", e.og)) ? e.og : e.imagen}`;
  const cover = e.cover ? e.cover : "Por confirmar";
  const desc = `${e.formato} · ${e.fechaTexto}, ${e.hora}. ${e.genero ? e.genero + ". " : ""}Reserva tu mesa en ${S.nombre}.`;
  const share = encodeURIComponent(`${e.titulo} en ${S.nombre} · ${e.fechaTexto}, ${e.hora}. Reserva aquí: ${url}`);
  const pago = e.qr
    ? `<p>${esc(S.textoPago)}</p><img src="/${esc(e.qr)}" alt="Código QR de pago"><p class="small">Paga el cover con este QR y guarda tu comprobante.</p>`
    : `<p>${esc(S.textoPago)}</p><p class="small">Te escribimos por WhatsApp con los datos de pago del cover.</p>`;
  const body = `
<div class="frame">${corners}
<div class="hero">
  <img class="photo" src="/${esc(e.imagen)}" alt="${esc(e.titulo)}" width="1080" height="1080">
  <div>
    <div class="kicker">${esc(e.formato)}</div>
    <h1>${esc(e.titulo)}</h1>
    ${e.subtitulo ? `<div class="sub">${esc(e.subtitulo)}</div>` : ""}
    <div class="facts">
      <div class="fact"><b>Fecha</b><span>${esc(e.fechaTexto)}</span></div>
      <div class="fact"><b>Hora</b><span>${esc(e.hora)}</span></div>
      <div class="fact"><b>Género</b><span>${esc(e.genero || "—")}</span></div>
      <div class="fact"><b>Cover</b><span>${esc(cover)}</span></div>
    </div>
    <a class="btn" href="#reservar">Reservar mi mesa</a>
    <div class="row">
      <a class="btn ghost" href="https://wa.me/?text=${share}">Compartir por WhatsApp</a>
      <a class="btn ghost" href="${esc(gcalLink(e))}" target="_blank" rel="noopener">Agregar al calendario</a>
    </div>
  </div>
</div>
<section class="block desc">
  <h2>Sobre la noche</h2>
  ${e.descripcion.map((p) => `<p>${esc(p)}</p>`).join("")}
  ${e.integrantes ? `<p class="small">${esc(e.integrantes)}</p>` : ""}
  ${e.instagramArtista ? `<p class="small">Síguelos en <a href="https://instagram.com/${esc(e.instagramArtista)}">@${esc(e.instagramArtista)}</a></p>` : ""}
</section>
<section class="block" id="reservar">
  <h2>Reserva</h2>
  <form name="reservas" method="POST" action="/gracias/" data-netlify="true" netlify-honeypot="bot-field" id="f">
    <input type="hidden" name="subject" value="Reserva ${esc(e.titulo)} · ${esc(e.fechaTexto)}">
    <input type="hidden" name="evento" value="${esc(e.titulo)}">
    <input type="hidden" name="fecha_evento" value="${esc(e.fecha)}">
    <input type="hidden" name="slug" value="${esc(e.slug)}">
    <p class="hp"><label>No llenar <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
    <label>Nombre y apellido<input name="nombre" required autocomplete="name"></label>
    <div class="two">
      <label>WhatsApp<input name="whatsapp" type="tel" inputmode="tel" required autocomplete="tel" placeholder="300 000 0000"></label>
      <label>¿Cuántas personas?<input name="personas" inputmode="numeric" pattern="[0-9]{1,2}" required placeholder="2"></label>
    </div>
    <label>Correo <small>(opcional)</small><input name="email" type="email" autocomplete="email"></label>
    <div class="two">
      <label>¿Cómo te enteraste?
        <select name="como_nos_conociste" required>
          <option value="">Elige una opción</option>
          <option>Instagram de Flores</option><option>Instagram del artista</option><option>WhatsApp</option>
          <option>Un amigo me contó</option><option>Pasé por el lugar</option><option>Otro</option>
        </select>
      </label>
      <label>Código <small>(si tienes)</small><input name="codigo" autocomplete="off"></label>
    </div>
    <div class="pay">${pago}</div>
    <p class="err" id="err">No pudimos enviar tu reserva. Revisa tu conexión e inténtalo otra vez, o escríbenos al ${esc(S.reservasTel)}.</p>
    <button class="btn" type="submit" id="sb">Confirmar reserva</button>
  </form>
  <div class="ok" id="ok"><h2>¡Listo, ya estás en la lista!</h2><p>Te esperamos el ${esc(e.fechaTexto.toLowerCase())} a las ${esc(e.hora)}.</p><p class="small">${esc(S.textoPago)}</p></div>
</section>
</div>
<script>
document.getElementById('f').addEventListener('submit',function(ev){
  ev.preventDefault();var f=ev.target,b=document.getElementById('sb'),er=document.getElementById('err');
  if(!f.reportValidity())return;b.disabled=true;b.textContent='Enviando…';er.style.display='none';
  fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(f)).toString()})
  .then(function(r){if(!r.ok)throw 0;f.style.display='none';document.getElementById('ok').classList.add('show');
    if(window.fbq)fbq('track','Lead',{content_name:${JSON.stringify(e.titulo)}});
    document.getElementById('ok').scrollIntoView({behavior:'smooth',block:'center'});})
  .catch(function(){er.style.display='block';b.disabled=false;b.textContent='Confirmar reserva';});
});
</script>`;
  return layout({ title: `${e.titulo} · ${e.formato} · ${S.nombre}`, desc, ogImage: og, url, body });
}

function indexPage(evs) {
  const today = new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10);
  const prox = evs.filter((e) => e.fecha >= today).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const cards = prox.length
    ? `<div class="cards">${prox.map((e) => `<a class="card" href="/eventos/${e.slug}/"><img src="/${esc(e.imagen)}" alt="${esc(e.titulo)}" loading="lazy"><div class="t"><div class="kicker">${esc(e.formato)}</div><h3>${esc(e.titulo)}</h3><div>${esc(e.fechaTexto)} · ${esc(e.hora)}</div>${e.genero ? `<div class="small">${esc(e.genero)}</div>` : ""}</div></a>`).join("")}</div>`
    : `<div class="empty">Pronto anunciamos los próximos eventos.</div>`;
  const body = `<div class="frame">${corners}<div class="kicker">Música en vivo y DJ</div><h1>Próximos eventos</h1><p>Flores en Vivo los jueves, y DJ los viernes y sábados.</p>${cards}</div>`;
  return layout({ title: `Eventos · ${S.nombre}`, desc: `Programación de música en vivo y DJ en ${S.nombre}, Cali.`, ogImage: `${S.url}/assets/og/home.jpg`, url: S.url + "/", body });
}

function graciasPage() {
  const body = `<div class="frame">${corners}<h1>¡Gracias!</h1><p>Recibimos tu reserva. ${esc(S.textoPago)}</p><p><a href="/">Ver más eventos</a></p></div>`;
  return layout({ title: `Reserva recibida · ${S.nombre}`, desc: "Reserva recibida", ogImage: `${S.url}/assets/og/home.jpg`, url: S.url + "/gracias/", body });
}

fs.rmSync(OUT, { recursive: true, force: true });
copyDir(path.join(ROOT, "src"), OUT);
const evs = data.eventos.filter((e) => e.publicado !== false);
for (const e of evs) write(`eventos/${e.slug}/index.html`, eventPage(e));
write("index.html", indexPage(evs));
write("gracias/index.html", graciasPage());
write("404.html", layout({ title: `Página no encontrada · ${S.nombre}`, desc: "", ogImage: `${S.url}/assets/og/home.jpg`, url: S.url, body: `<div class="frame">${corners}<h1>No encontramos esa página</h1><p><a href="/">Ver los eventos</a></p></div>` }));
console.log(`Listo: ${evs.length} evento(s) en dist/`);
