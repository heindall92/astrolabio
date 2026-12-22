// Zona para soltar archivos, pestañas con fondo que se desliza y borradores que sobreviven a cambiar de vista.

/**
 * Zona para soltar o elegir un archivo. Es la etiqueta del propio <input type="file">, así que funciona con ratón,
 * teclado y lector de pantalla. opts: { id, inputId, accept, titulo, detalle, icono, alElegir(file) }.
 */
function zonaSoltar({ id, inputId, accept, titulo, detalle, icono = 'file-up', alElegir }) {
  const input = h('input', { type: 'file', id: inputId, accept, class: 'sr-only', onchange: ev => {
    const f = ev.target.files[0];
    ev.target.value = '';
    if (f) alElegir(f);
  } });
  const zona = h('label', { class: 'zona', for: inputId, id },
    h('span', { class: 'zona-ic', 'aria-hidden': 'true' }, icon(icono, 'ic lg')),
    h('span', { class: 'stack tight' }, h('b', { text: titulo }), h('span', { class: 'small muted' }, h('span', { class: 'zona-reposo', text: detalle }), h('span', { class: 'zona-suelta', 'aria-hidden': 'true', text: t('zona.suelta') }))),
    input);
  let dentro = 0; // dragenter y dragleave también saltan en los hijos
  const marcar = on => { zona.classList.toggle('encima', on); };
  zona.addEventListener('dragenter', e => { e.preventDefault(); dentro++; marcar(true); });
  zona.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
  zona.addEventListener('dragleave', () => { dentro = Math.max(0, dentro - 1); if (!dentro) marcar(false); });
  zona.addEventListener('drop', e => {
    e.preventDefault();
    dentro = 0; marcar(false);
    const fs = [...e.dataTransfer.files];
    if (fs.length > 1) toast(t('zona.uno'), { ic: 'info' });
    if (fs[0]) alElegir(fs[0]);
  });
  return zona;
}
// Soltar un archivo fuera de la zona no debe sacar a la persona de la app ni abrir el documento en la pestaña.
for (const tipo of ['dragover', 'drop']) {
  window.addEventListener(tipo, e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
}

const GOTA_PREVIA = new Map();
/** Fondo de la pestaña activa que se desliza desde la anterior. nav contiene los enlaces; el activo lleva aria-current. */
function pestanaLiquida(nav, clave) {
  const gota = h('span', { class: 'gota', 'aria-hidden': 'true' });
  nav.classList.add('liquida');
  nav.prepend(gota);
  const colocar = animar => {
    const a = $('[aria-current="page"]', nav);
    if (!a || !nav.isConnected) return;
    const r = { left: a.offsetLeft, top: a.offsetTop, width: a.offsetWidth, height: a.offsetHeight };
    const de = GOTA_PREVIA.get(clave);
    for (const k of Object.keys(r)) gota.style[k] = r[k] + 'px';
    if (animar && de && de.width && !reducedMotion()) {
      gota.animate([{ transform: `translate(${de.left - r.left}px, ${de.top - r.top}px)`, width: de.width + 'px' }, { transform: 'none', width: r.width + 'px' }],
        { duration: 280, easing: 'cubic-bezier(.77,0,.175,1)' });
    }
    GOTA_PREVIA.set(clave, r);
  };
  requestAnimationFrame(() => colocar(true));
  new ResizeObserver(() => colocar(false)).observe(nav);
  return nav;
}

// ---------- Borradores ----------
// Lo que estás escribiendo en un editor se guarda aparte hasta que pulsas Guardar o Cancelar.
function leerBorradores() {
  const b = safeParse(lsGet(KEY.borradores) || 'null');
  return b && typeof b === 'object' && !Array.isArray(b) ? b : {};
}
function guardarBorrador(clave, datos) {
  const b = leerBorradores();
  delete b[clave];
  b[clave] = datos;
  const claves = Object.keys(b);
  for (const k of claves.slice(0, Math.max(0, claves.length - 20))) delete b[k]; // los 20 más recientes
  lsSet(KEY.borradores, JSON.stringify(b));
}
function quitarBorrador(clave) {
  const b = leerBorradores();
  if (!Object.hasOwn(b, clave)) return;
  delete b[clave];
  if (Object.keys(b).length) lsSet(KEY.borradores, JSON.stringify(b)); else lsDel(KEY.borradores);
}
/** Copia en «destino» los campos conocidos de un borrador guardado, solo si son del tipo esperado. Devuelve si había algo. */
function aplicarBorrador(clave, destino, campos) {
  const d = Object.hasOwn(leerBorradores(), clave) ? leerBorradores()[clave] : null;
  if (!d || typeof d !== 'object') return false;
  for (const k of campos) {
    if (typeof d[k] === 'string') destino[k] = d[k].slice(0, LIMITES.bloque);
    else if (Array.isArray(d[k]) && Array.isArray(destino[k])) destino[k] = d[k].filter(x => typeof x === 'string').slice(0, 20);
  }
  return true;
}
/** Aviso de borrador recuperado, con la salida a un clic. */
function avisoBorrador(clave) {
  return h('div', { class: 'callout', id: 'borrador-aviso', role: 'status' }, icon('history'), h('div', { class: 'row spread grow' }, h('p', { text: t('borrador.recuperado') }),
    h('button', { class: 'btn sm', type: 'button', id: 'borrador-descartar', onclick: () => { quitarBorrador(clave); toast(t('borrador.descartado'), { ic: 'trash-2' }); render(); } }, t('borrador.descartar'))));
}
