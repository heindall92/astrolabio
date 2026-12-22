// Grabadora para ensayar en voz alta. El audio vive en la memoria de esta pestaña: no se guarda ni se envía,
// y se pierde al borrar, al cambiar de sección o al cerrar. No hay reconocimiento de voz.

const GRAB = { rec: null, flujo: null, ctx: null, raf: 0, tic: 0, clave: '', url: '', medida: null, sello: 0 };

function grabadoraDisponible() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); }

/** Corta el micrófono y todo lo que cuelga de él. La grabación terminada se conserva. */
function soltarMicro() {
  GRAB.sello++; // lo que esté a medias (permiso, decodificación) ya no cuenta
  clearInterval(GRAB.tic); cancelAnimationFrame(GRAB.raf);
  if (GRAB.rec && GRAB.rec.state !== 'inactive') { GRAB.rec.onstop = null; GRAB.rec.stop(); }
  if (GRAB.flujo) GRAB.flujo.getTracks().forEach(p => p.stop());
  if (GRAB.ctx) GRAB.ctx.close().catch(() => {});
  GRAB.rec = GRAB.flujo = GRAB.ctx = null;
}
function borrarGrabacion() {
  if (GRAB.url) URL.revokeObjectURL(GRAB.url);
  GRAB.url = ''; GRAB.medida = null; GRAB.clave = '';
}

/**
 * Tarjeta de la grabadora. opts: { clave (qué se está ensayando), palabras() } — con el texto escrito delante se estima el ritmo.
 */
function grabadora({ clave, palabras }) {
  const caja = h('section', { class: 'grabadora stack', id: 'grabadora', 'aria-labelledby': 'grab-h' });
  const estado = h('p', { class: 'sr-only', 'aria-live': 'polite', id: 'grab-estado' });
  if (GRAB.clave !== clave) borrarGrabacion();
  const cabecera = () => h('div', { class: 'row spread' }, h('h2', { id: 'grab-h', class: 'h3' }, icon('mic', 'ic sm'), ' ', t('grab.titulo')), h('span', { class: 'chip' }, icon('lock', 'ic sm'), t('grab.local')));
  const pintar = (...kids) => rellenarNodo(caja, cabecera(), ...kids, estado);

  function reposo(aviso) {
    pintar(aviso ? h('div', { class: 'callout warn', role: 'alert', id: 'grab-error' }, icon('triangle-alert'), h('p', { text: aviso })) : h('p', { class: 'small muted', text: t('grab.lede') }),
      h('div', null, h('button', { class: 'btn', type: 'button', id: 'grab-empezar', onclick: empezar }, icon('mic'), t('grab.empezar'))));
  }

  async function empezar() {
    soltarMicro(); borrarGrabacion();
    const sello = GRAB.sello;
    let flujo;
    try { flujo = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (err) {
      if (sello === GRAB.sello) { reposo(t(err && err.name === 'NotFoundError' ? 'grab.sinMicro' : 'grab.sinPermiso')); $('#grab-empezar', caja).focus(); }
      return;
    }
    if (sello !== GRAB.sello || !caja.isConnected) { flujo.getTracks().forEach(p => p.stop()); return; } // se fue mientras decidía el permiso
    const trozos = [];
    GRAB.flujo = flujo;
    GRAB.rec = new MediaRecorder(flujo);
    GRAB.rec.ondataavailable = e => { if (e.data.size) trozos.push(e.data); };
    GRAB.rec.onstop = () => terminar(new Blob(trozos, { type: trozos[0] ? trozos[0].type : 'audio/webm' }));
    const inicio = performance.now();
    const crono = h('span', { class: 'mono', id: 'grab-crono', role: 'timer', 'aria-live': 'off', text: fmtDuration(0) });
    const nivel = h('i');
    const parar = h('button', { class: 'btn primary', type: 'button', id: 'grab-parar', onclick: () => GRAB.rec && GRAB.rec.stop() }, icon('square'), t('grab.parar'));
    pintar(h('div', { class: 'row grab-viva' }, h('span', { class: 'grab-luz', 'aria-hidden': 'true' }), crono, h('div', { class: 'bar grab-nivel', 'aria-hidden': 'true' }, nivel), parar));
    GRAB.rec.start();
    estado.textContent = t('grab.grabando');
    parar.focus();
    GRAB.tic = setInterval(() => {
      const s = Math.floor((performance.now() - inicio) / 1000);
      crono.textContent = fmtDuration(s);
      if (s >= GRABACION.max && GRAB.rec) { toast(t('grab.tope', { m: GRABACION.max / 60 }), { ic: 'timer' }); GRAB.rec.stop(); }
    }, 250);
    // El nivel confirma que el micrófono te oye.
    GRAB.ctx = new AudioContext();
    const an = GRAB.ctx.createAnalyser();
    an.fftSize = 1024;
    GRAB.ctx.createMediaStreamSource(flujo).connect(an);
    const datos = new Float32Array(an.fftSize);
    const medir = () => {
      an.getFloatTimeDomainData(datos);
      let suma = 0;
      for (const x of datos) suma += x * x;
      nivel.style.transform = `scaleX(${Math.min(1, Math.sqrt(suma / datos.length) * 5).toFixed(3)})`;
      GRAB.raf = requestAnimationFrame(medir);
    };
    medir();
  }

  async function terminar(blob) {
    GRAB.rec.onstop = null;
    soltarMicro();
    const sello = GRAB.sello;
    pintar(h('p', { class: 'small muted' }, icon('loader', 'ic sm spin'), ' ', t('grab.midiendo')));
    let medida = null;
    const ctx = new AudioContext();
    try {
      const audio = await ctx.decodeAudioData(await blob.arrayBuffer());
      medida = medirVoz(audio.getChannelData(0), audio.sampleRate);
    } catch { /* se puede escuchar aunque no se pueda medir */ } finally { ctx.close().catch(() => {}); }
    if (sello !== GRAB.sello || !caja.isConnected) return;
    GRAB.url = URL.createObjectURL(blob); GRAB.medida = medida; GRAB.clave = clave;
    hecha();
    estado.textContent = t('grab.lista');
    $('#grab-otra', caja).focus();
  }

  function hecha() {
    const m = GRAB.medida;
    const audio = h('audio', { controls: true, id: 'grab-audio', src: GRAB.url, preload: 'metadata', 'aria-label': t('grab.audio') });
    // Las grabaciones del navegador no llevan la duración escrita: al ir al final, la calcula.
    audio.addEventListener('loadedmetadata', () => {
      if (audio.duration !== Infinity) return;
      audio.addEventListener('durationchange', () => { audio.currentTime = 0; }, { once: true });
      audio.currentTime = 1e7;
    }, { once: true });
    const ritmo = m && !m.sinVoz && palabras ? ritmoHablado(palabras(), m.hablado) : null;
    const dato = (id, k, v, nota, ok) => h('div', { class: 'dato', id }, h('dt', { text: t(k) }), h('dd', null, h('b', { text: v }), nota ? h('span', { class: 'tiny ' + (ok ? 'muted' : 'warn-text'), text: nota }) : null));
    const s = n => t('fmt.seg', { s: fmtNum(n) });
    const largo = m ? Math.floor(m.duracion) : 0;
    pintar(audio,
      !m ? h('p', { class: 'small muted', text: t('grab.sinMedida') })
        : m.sinVoz ? h('div', { class: 'callout warn', id: 'grab-sinvoz' }, icon('mic-off'), h('p', { text: t('grab.sinVoz') }))
          : h('dl', { class: 'datos', id: 'grab-datos' },
            dato('grab-d-dur', 'grab.duracion', fmtDuration(largo), t(largo < 60 ? 'grab.dur.corta' : largo > 150 ? 'grab.dur.larga' : 'grab.dur.ok'), largo >= 60 && largo <= 150),
            dato('grab-d-pausas', 'grab.pausas', fmtNum(m.pausas), m.pausas ? t('grab.pausaMayor', { s: s(m.pausaMayor) }) : t('grab.sinPausas'), m.pausaMayor < 3),
            dato('grab-d-arr', 'grab.arranque', s(m.arranque), t(m.arranque > 3 ? 'grab.arr.lento' : 'grab.arr.ok'), m.arranque <= 3),
            ritmo ? dato('grab-d-ritmo', 'grab.ritmo', ritmo.ppm === null ? '–' : t('grab.ppm', { n: ritmo.ppm }), t('grab.ritmo.' + ritmo.estado, { min: RITMO.min, max: RITMO.max }), ritmo.estado === 'ok') : null),
      ritmo ? h('p', { class: 'tiny muted', text: t('grab.ritmoNota') }) : null,
      h('div', { class: 'row' },
        h('button', { class: 'btn', type: 'button', id: 'grab-otra', onclick: empezar }, icon('rotate-ccw'), t('grab.otra')),
        h('button', { class: 'btn ghost', type: 'button', id: 'grab-borrar', onclick: () => { borrarGrabacion(); reposo(); estado.textContent = t('grab.borrada'); $('#grab-empezar', caja).focus(); } }, icon('trash-2'), t('ui.borrar'))));
  }

  if (!grabadoraDisponible()) pintar(h('p', { class: 'small muted', id: 'grab-no', text: t('grab.noDisponible') }));
  else if (GRAB.url) hecha();
  else reposo();
  return caja;
}
