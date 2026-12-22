// Repaso espaciado (#repaso): tarjetas con tus cifras y tus frases clave, sacadas de tus historias reales.

const REP = { cola: null, vista: false, hechas: 0, dia: '', falladas: new Set() };

function tarjetasHoy() {
  return repasoPendiente(tarjetasRepaso(UI.state.historias, (UI.state.perfil && UI.state.perfil.idioma) || 'es'), UI.state.repaso, today());
}

VIEWS.repaso = view => {
  const todas = tarjetasRepaso(UI.state.historias, UI.state.perfil.idioma || 'es');
  viewHead(view, { eyebrow: t('nav.repaso'), title: t('repaso.titulo'), lede: t('repaso.lede') });
  if (!todas.length) {
    view.append(h('div', { class: 'empty', id: 'repaso-vacio' }, icon('brain', 'ic lg'), h('h2', { text: t('repaso.vacioTitulo') }), h('p', { class: 'muted', text: t('repaso.vacio') }), h('a', { class: 'btn primary', href: '#forja' }, icon('hammer'), t('inicio.ir.forja'))));
    return;
  }
  const porId = new Map(todas.map(x => [x.id, x]));
  if (!REP.cola || REP.dia !== today()) Object.assign(REP, { cola: tarjetasHoy().map(x => x.id), vista: false, hechas: 0, dia: today(), falladas: new Set() });
  REP.cola = REP.cola.filter(id => porId.has(id));
  const caja = h('div', { class: 'stack', id: 'repaso-caja' });
  view.append(caja);
  const live = h('p', { class: 'sr-only', 'aria-live': 'polite', id: 'repaso-live' });
  view.append(live);

  const pintar = foco => {
    const c = porId.get(REP.cola[0]);
    if (!c) { fin(); if (foco) $('#repaso-fin-h').focus(); return; }
    const total = REP.hechas + REP.cola.length;
    const i = h('i'); i.style.width = Math.round((REP.hechas / total) * 100) + '%';
    rellenarNodo(caja,
      h('div', { class: 'stack tight' }, h('div', { class: 'row spread small' }, h('span', { text: t('repaso.quedan', { n: REP.cola.length }) }), h('span', { class: 'mono', text: `${REP.hechas} / ${total}` })), h('div', { class: 'bar', role: 'img', 'aria-label': t('repaso.quedan', { n: REP.cola.length }) }, i)),
      h('article', { class: 'card stack ficha', id: 'ficha', dataset: { tipo: c.tipo } },
        h('div', { class: 'row spread' }, h('span', { class: 'chip' }, icon({ cifra: 'target', accion: 'zap', cierre: 'lightbulb' }[c.tipo], 'ic sm'), t('repaso.tipo.' + c.tipo)), h('a', { class: 'small', href: '#forja/' + c.historia, text: c.titulo || t('forja.sinTitulo') })),
        h('h2', { class: 'ficha-q', id: 'ficha-q', tabindex: '-1', text: t('repaso.q.' + c.tipo) }),
        c.frente ? h('p', { class: 'ficha-frente', lang: c.idioma }, c.frente.split(/(____)/).map(x => (x === '____' ? h('span', { class: 'tapada' }, h('span', { class: 'sr-only', text: t('repaso.hueco') })) : x))) : null,
        REP.vista
          ? [h('div', { class: 'ficha-dorso', id: 'ficha-dorso' }, h('p', { class: 'eyebrow', text: t('repaso.respuesta') }), h('p', { lang: c.idioma, text: c.dorso })),
            h('div', { class: 'row notas', role: 'group', 'aria-label': t('repaso.como') }, ['mal', 'regular', 'bien'].map((n, k) => h('button', { class: 'btn' + (n === 'bien' ? ' primary' : ''), type: 'button', id: 'nota-' + n, 'aria-keyshortcuts': String(k + 1), onclick: () => puntuar(c, n) }, icon({ mal: 'x', regular: 'minus', bien: 'check' }[n]), t('repaso.nota.' + n), h('kbd', { class: 'desk-only', text: String(k + 1) }))))]
          : h('div', null, h('button', { class: 'btn primary', type: 'button', id: 'ficha-ver', 'aria-keyshortcuts': 'Space', onclick: ver }, icon('eye'), t('repaso.ver')))));
    if (foco) (REP.vista ? $('#nota-bien') : $('#ficha-ver')).focus();
  };
  const ver = () => { REP.vista = true; pintar(true); live.textContent = porId.get(REP.cola[0]).dorso; };
  const puntuar = (c, nota) => {
    if (nota === 'mal') REP.falladas.add(c.id);
    // Acertarla después de haberla fallado en la misma ronda no la aleja: vuelve mañana.
    const r = programarRepaso(UI.state.repaso[c.id], c, nota === 'bien' && REP.falladas.has(c.id) ? 'regular' : nota, today(), proximaEntrevista());
    UI.state.repaso = { ...UI.state.repaso, [c.id]: r };
    REP.cola.shift();
    if (nota === 'mal') REP.cola.push(c.id); else REP.hechas++; // la que falla vuelve al final de la ronda
    REP.vista = false;
    if (!REP.cola.length) avanzarPlan('repaso');
    // Tarjetas de historias borradas: fuera.
    UI.state.repaso = Object.fromEntries(Object.entries(UI.state.repaso).filter(([id]) => porId.has(id)));
    saveState();
    playSound(nota === 'mal' ? 'tick' : 'ok');
    pintar(true);
    live.textContent = nota === 'mal' ? t('repaso.vuelve') : t('repaso.toca', { d: fmtDate(r.toca) });
  };
  VIEWS.repaso.tecla = k => { const c = porId.get(REP.cola[0]); if (!c) return false; if (k === ' ' && !REP.vista) ver(); else if (REP.vista && '123'.includes(k)) puntuar(c, ['mal', 'regular', 'bien'][Number(k) - 1]); else return false; return true; };

  function fin() {
    const prox = todas.map(x => UI.state.repaso[x.id]).filter(Boolean).map(x => x.toca).sort()[0];
    rellenarNodo(caja, h('div', { class: 'empty', id: 'repaso-fin' }, icon('circle-check', 'ic lg'), h('h2', { id: 'repaso-fin-h', tabindex: '-1', text: t(REP.hechas ? 'repaso.finTitulo' : 'repaso.nadaTitulo') }),
      h('p', { class: 'muted', text: (REP.hechas ? t('repaso.fin', { n: REP.hechas }) + ' ' : '') + (prox ? t('repaso.proximo', { d: fmtDate(prox) }) : '') }),
      h('div', { class: 'row' }, UI.state.plan ? h('a', { class: 'btn', href: '#plan' }, icon('calendar-days'), t('nav.plan')) : null, h('a', { class: 'btn', href: '#arena' }, icon('swords'), t('nav.arena')))));
  }
  pintar(false);
};

document.addEventListener('keydown', e => {
  if (document.body.dataset.route !== 'repaso' || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || !VIEWS.repaso.tecla) return;
  if (e.key === ' ' && /^(BUTTON|A|INPUT)$/.test(document.activeElement.tagName)) return; // el espacio ya pulsa el botón enfocado
  if (VIEWS.repaso.tecla(e.key)) e.preventDefault();
});
