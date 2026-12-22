// Plan para una entrevista con fecha (#plan): calendario del mes y tarjetas de tarea por día.

const PLAN_IC = { historia: 'hammer', pulir: 'pencil', presentacion: 'mic', empresa: 'building-2', guion: 'scroll-text', duelo: 'swords', salario: 'wallet', voz: 'volume-2', repaso: 'brain', directo: 'monitor-play' };
const PLAN_F = { fecha: '', dias: 5, empresa: '' };

/** Fecha de la próxima entrevista: la del plan o la de «Preparar entrevista», si no ha pasado. */
function proximaEntrevista() {
  const fs = [UI.state.plan && UI.state.plan.fecha, UI.state.entrevista && UI.state.entrevista.fecha].filter(f => f && daysBetween(today(), f) >= 0);
  return fs.sort()[0] || '';
}
function sesionesDeHoy() {
  const p = UI.state.plan;
  return p && daysBetween(today(), p.fecha) >= 0 ? p.sesiones.filter(s => !s.hecha && daysBetween(s.dia, today()) >= 0) : [];
}
/** Marca sola la sesión del plan que acabas de hacer (un duelo, el repaso…). No guarda: lo hace quien llama. */
function avanzarPlan(tipo, ref) {
  if (!UI.state.plan) return;
  const p = completarSesion(UI.state.plan, tipo, ref, today());
  if (p !== UI.state.plan) { UI.state.plan = p; toast(t('plan.avance'), { ic: 'calendar-check' }); }
}
function sesionTitulo(s) {
  if (s.tipo === 'historia') return t('plan.s.historia', { c: compName(s.ref) });
  if (s.tipo === 'pulir') { const x = UI.state.historias.find(y => y.id === s.ref); return x ? t('plan.s.pulir', { h: x.titulo || t('forja.sinTitulo') }) : t('plan.s.pulirOtra'); }
  if (s.tipo === 'duelo') return t('plan.s.duelo', { r: L(arenaRecruiter(s.ref).nombre) });
  return t('plan.s.' + s.tipo);
}
function abrirSesion(s) {
  if (s.tipo === 'historia') { renderEditor.prefill = { competencias: COMPETENCIA_IDS.includes(s.ref) ? [s.ref] : [] }; go('forja/nueva'); return; }
  if (s.tipo === 'duelo' || s.tipo === 'voz') {
    ARENA.duel = null;
    ARENA.modo = s.tipo === 'voz' ? 'voz' : 'escrito';
    if (s.tipo === 'duelo') ARENA.recruiter = arenaRecruiter(s.ref).id;
    go('arena');
    return;
  }
  go({ pulir: UI.state.historias.some(x => x.id === s.ref) ? 'forja/' + s.ref : 'forja', presentacion: 'presentacion', empresa: 'entrevista', guion: 'guion', salario: 'entrevista', repaso: 'repaso', directo: 'directo' }[s.tipo]);
}

/** Lo que el plan necesita saber de ti: competencias sin cubrir (primero las de la oferta) y borradores por pulir. */
function datosPlan() {
  const hs = UI.state.historias.map(x => ({ x, sc: scoreOf(x) }));
  const con = new Set(hs.flatMap(y => y.x.competencias));
  const e = UI.state.entrevista;
  const pide = e && e.oferta.trim() ? analyzeOffer(e.oferta).competencias.map(c => c.id) : [];
  // Sin oferta, manda lo que más preguntan en tu ruta.
  const veces = {};
  for (const q of [...ROLE_CONTENT[UI.state.perfil.rol].preguntas, ...COMUNES]) for (const c of q.comp) veces[c] = (veces[c] || 0) + 1;
  const orden = [...new Set([...pide, ...COMPETENCIA_IDS.slice().sort((a, b) => (veces[b] || 0) - (veces[a] || 0))])];
  return { faltan: orden.filter(c => !con.has(c)), borradores: hs.filter(y => y.sc.estado === 'borrador').sort((a, b) => b.sc.total - a.sc.total).map(y => y.x.id), jefe: bossUnlocked(UI.state.duelos, UI.state.perfil.rol) };
}
/** Con mayúscula inicial para títulos («Lunes, 28 de diciembre»). */
function diaTitulo(iso, opts) { const s = diaTexto(iso, opts); return s[0].toUpperCase() + s.slice(1); }
function diaTexto(iso, opts = { weekday: 'long', day: 'numeric', month: 'long' }) {
  return new Intl.DateTimeFormat(UI.lang === 'en' ? 'en-GB' : 'es-ES', opts).format(new Date(iso + 'T12:00:00'));
}

VIEWS.plan = view => {
  const plan = UI.state.plan;
  if (!plan) { planNuevo(view); return; }
  const hoy = today();
  const quedan = daysBetween(hoy, plan.fecha);
  const hechas = plan.sesiones.filter(s => s.hecha).length;
  const total = plan.sesiones.length;
  const guardar = p => { UI.state.plan = sanitizePlan(p); saveState(); };
  const e = UI.state.entrevista;
  viewHead(view, { eyebrow: t('nav.plan'), title: quedan < 0 ? t('plan.pasada') : quedan === 0 ? t('plan.esHoy') : t(quedan === 1 ? 'plan.queda1' : 'plan.quedan', { n: quedan }),
    lede: [e && [e.puesto, e.empresa].filter(Boolean).join(' · '), diaTitulo(plan.fecha)].filter(Boolean).join(' · '),
    action: h('div', { class: 'row wrap' },
      h('button', { class: 'btn', type: 'button', id: 'plan-ics', onclick: () => {
        const ev = plan.sesiones.map(s => ({ fecha: s.dia, id: 'plan-' + s.id, titulo: `${sesionTitulo(s)} (${t('plan.min', { n: s.min })})`, detalle: t('plan.d.' + s.tipo) }));
        ev.push({ fecha: plan.fecha, id: 'plan-entrevista', titulo: t('plan.entrevista') + (e && e.empresa ? ' · ' + e.empresa : ''), detalle: e ? e.puesto : '' });
        download(`plan-entrevista-${plan.fecha}.ics`, icsPlan(ev, { nombre: t('plan.titulo'), producto: 'Plan', sello: new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z') }), 'text/calendar;charset=utf-8');
        toast(t('plan.icsOk'), { ic: 'calendar-plus' });
      } }, icon('calendar-plus'), t('plan.ics')),
      h('button', { class: 'btn', type: 'button', id: 'plan-rehacer', onclick: async () => {
        if (quedan >= 0 && hechas && !await confirmDialog({ title: t('plan.rehacerTitulo'), body: t('plan.rehacerCuerpo'), ok: t('plan.rehacer'), danger: true })) return;
        PLAN_F.fecha = quedan >= 0 ? plan.fecha : ''; UI.state.plan = null; saveState(); render();
      } }, icon('rotate-ccw'), t(quedan < 0 ? 'plan.otro' : 'plan.rehacer'))) });
  if (quedan < 0) view.append(h('div', { class: 'callout', id: 'plan-pasado' }, icon('info'), h('p', { text: t('plan.pasadaD') })));
  const atrasadas = quedan < 0 ? [] : plan.sesiones.filter(s => !s.hecha && daysBetween(s.dia, hoy) > 0);
  if (atrasadas.length) view.append(h('div', { class: 'callout warn', id: 'plan-atraso' }, icon('clock'), h('div', { class: 'row spread grow' }, h('p', { text: t('plan.atraso', { n: atrasadas.length }) }),
    h('button', { class: 'btn sm', type: 'button', id: 'plan-aldia', onclick: () => { guardar(ponerAlDia(plan, hoy)); toast(t('plan.alDiaOk'), { ic: 'calendar-check' }); render(); } }, t('plan.alDia')))));

  const dias = diasDelPlan(plan);
  const i = h('i'); i.style.width = Math.round((hechas / total) * 100) + '%';
  const resumen = h('div', { class: 'card stack tight', id: 'plan-resumen' }, h('div', { class: 'row spread small' }, h('span', { text: t('plan.progreso') }), h('b', { class: 'mono', id: 'plan-hechas', text: `${hechas} / ${total}` })),
    h('div', { class: 'bar' + (hechas === total ? ' gold' : ''), role: 'img', 'aria-label': t('plan.progresoAria', { n: hechas, total }) }, i));
  const calendario = h('aside', { class: 'card stack plan-lado', 'aria-label': t('plan.calendario') },
    [...new Set([...dias.map(d => d.dia), plan.fecha].map(d => d.slice(0, 7)))].map(m => mesTarjeta(m, dias, plan.fecha, hoy)));
  const lista = h('div', { class: 'stack', id: 'plan-dias' }, dias.map(d => h('section', { class: 'stack plan-dia' + (d.dia === hoy ? ' hoy' : ''), id: 'dia-' + d.dia, 'aria-labelledby': 'dia-h-' + d.dia },
    h('div', { class: 'row spread' }, h('h2', { id: 'dia-h-' + d.dia, tabindex: '-1' }, diaTitulo(d.dia), d.dia === hoy ? h('span', { class: 'chip st-lista', text: t('plan.hoy') }) : null, d.dia === plan.fecha ? h('span', { class: 'chip', text: t('plan.entrevista') }) : null),
      h('span', { class: 'small muted', text: t('plan.min', { n: d.minutos }) })),
    h('ul', { class: 'tareas' }, d.sesiones.map(s => {
      const cid = 'ses-' + s.id;
      return h('li', { class: 'tarea' + (s.hecha ? ' hecha' : '') },
        h('input', { type: 'checkbox', id: cid, checked: s.hecha, 'aria-describedby': cid + '-d', onchange: ev => {
          guardar({ ...plan, sesiones: plan.sesiones.map(x => (x.id === s.id ? { ...x, hecha: ev.target.checked } : x)) });
          if (ev.target.checked) playSound(UI.state.plan.sesiones.every(x => x.hecha) ? 'star' : 'tick');
          render(); $('#' + cid).focus({ preventScroll: true });
        } }),
        h('span', { class: 'tarea-ic', 'aria-hidden': 'true' }, icon(PLAN_IC[s.tipo])),
        h('div', { class: 'stack tight grow' }, h('label', { for: cid, text: sesionTitulo(s) }), h('p', { class: 'small muted', id: cid + '-d', text: t('plan.d.' + s.tipo) })),
        h('span', { class: 'mono tiny muted', text: t('plan.min', { n: s.min }) }),
        h('button', { class: 'btn sm', type: 'button', 'aria-label': t('plan.irAria', { s: sesionTitulo(s) }), onclick: () => abrirSesion(s) }, t('plan.ir'), icon('arrow-right', 'ic sm')));
    })))));
  view.append(resumen, h('div', { class: 'plan-grid' }, lista, calendario));
};

/** Mes del plan: cada día con sesiones es un botón que lleva a su lista. */
function mesTarjeta(mes, dias, entrevista, hoy) {
  const nombres = Array.from({ length: 7 }, (_, k) => addDays('2026-01-05', k)); // un lunes
  const de = d => dias.find(x => x.dia === d);
  return h('table', { class: 'mes' }, h('caption', { text: diaTitulo(mes + '-15', { month: 'long', year: 'numeric' }) }),
    h('thead', null, h('tr', null, nombres.map(d => h('th', { scope: 'col', abbr: diaTexto(d, { weekday: 'long' }), text: diaTexto(d, { weekday: 'narrow' }) })))),
    h('tbody', null, semanasDelMes(mes).map(sem => h('tr', null, sem.map(d => {
      if (!d) return h('td');
      const x = de(d);
      const cls = 'mes-dia' + (d === entrevista ? ' cita' : x ? (x.hechas === x.sesiones.length ? ' hecho' : ' con') : '') + (d === hoy ? ' hoy' : '');
      const n = String(Number(d.slice(8)));
      return h('td', { 'aria-current': d === hoy ? 'date' : null }, x ? h('button', { class: cls, type: 'button', 'aria-label': t('plan.diaAria', { d: diaTexto(d), n: x.hechas, total: x.sesiones.length }) + (d === entrevista ? '. ' + t('plan.entrevista') : ''), onclick: () => {
        const y = $('#dia-h-' + d); y.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' }); y.focus({ preventScroll: true });
      } }, n) : h('span', { class: cls, text: n }));
    })))));
}

function planNuevo(view) {
  const e = UI.state.entrevista;
  const hoy = today();
  if (!PLAN_F.fecha || daysBetween(hoy, PLAN_F.fecha) < 0) PLAN_F.fecha = proximaEntrevista();
  if (!PLAN_F.empresa) PLAN_F.empresa = UI.state.perfil.empresa;
  viewHead(view, { eyebrow: t('nav.plan'), title: t('plan.titulo'), lede: t('plan.lede') });
  const previa = h('div', { class: 'stack', id: 'plan-previa', 'aria-live': 'polite' });
  const crear = h('button', { class: 'btn primary', type: 'submit', id: 'plan-crear' }, icon('calendar-check'), t('plan.crear'));
  const armar = () => (PLAN_F.fecha ? planEntrevista({ hoy, fecha: PLAN_F.fecha, dias: PLAN_F.dias, empresa: PLAN_F.empresa, ...datosPlan() }) : null);
  const pintar = () => {
    const p = armar();
    crear.disabled = !p;
    if (!p) { rellenarNodo(previa, h('p', { class: 'small muted', text: t(PLAN_F.fecha ? 'plan.fechaPasada' : 'plan.sinFecha') })); return; }
    const ds = diasDelPlan(p);
    const futuro = daysBetween(hoy, ds[0].dia);
    rellenarNodo(previa,
      h('p', { class: 'small' }, h('b', { text: t('plan.previa', { n: p.sesiones.length, max: Math.max(...ds.map(d => d.minutos)) }) }), ' ', futuro > 0 ? t('plan.empieza', { d: diaTexto(ds[0].dia) }) : ''),
      p.recortado ? h('div', { class: 'callout warn', id: 'plan-recortado' }, icon('clock'), h('p', { text: t('plan.recortado', { n: p.dias }) })) : null);
  };
  const seg = (k, opts, txt, label) => h('div', { class: 'seg wide', role: 'group', 'aria-label': label, id: 'plan-' + k }, opts.map(o => h('button', { type: 'button', 'aria-pressed': String(PLAN_F[k] === o), dataset: { v: o }, onclick: ev => {
    PLAN_F[k] = o; $$(`#plan-${k} button`).forEach(b => b.setAttribute('aria-pressed', String(b === ev.currentTarget))); pintar();
  } }, txt(o))));
  const form = h('form', { class: 'card stack', id: 'plan-form', novalidate: true, 'aria-label': t('plan.titulo') },
    h('div', { class: 'form-grid' },
      h('div', { class: 'field' }, h('label', { for: 'plan-fecha', text: t('plan.fecha') }), h('input', { type: 'date', id: 'plan-fecha', min: hoy, value: PLAN_F.fecha, oninput: ev => { PLAN_F.fecha = ev.target.value; pintar(); } })),
      h('div', { class: 'field' }, h('span', { class: 'label', text: t('plan.dias') }), seg('dias', PLAN.duraciones, n => t('plan.nDias', { n }), t('plan.dias')))),
    h('div', { class: 'field' }, h('span', { class: 'label', text: t('plan.empresa') }), seg('empresa', EMPRESAS, x => t('empresa.' + x), t('plan.empresa')), h('p', { class: 'hint', text: t('plan.empresa.d') })),
    previa, h('div', null, crear));
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    const p = armar();
    if (!p) { $('#plan-fecha').focus(); return; }
    UI.state.plan = p;
    // La fecha vale para todo: el guion y el repaso también la usan.
    if (e && !e.fecha) UI.state.entrevista = { ...e, fecha: p.fecha };
    saveState();
    playSound('ok');
    toast(t('plan.creado'), { ic: 'calendar-check' });
    render();
    $('#contenido').focus({ preventScroll: true });
  });
  view.append(form);
  view.append(h('div', { class: 'grid', id: 'plan-reglas' }, ['corto', 'vispera', 'repaso'].map((k, n) => h('div', { class: 'card stack tight' }, h('div', { class: 'row' }, icon(['timer', 'moon', 'brain'][n]), h('h2', { class: 'h3', text: t('plan.regla.' + k) })), h('p', { class: 'small muted', text: t('plan.regla.' + k + '.d') })))));
  pintar();
}
