// 0.11: grabadora, plan, repaso y los fallos del analizador que se corrigieron con ella.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../app/src/engine/index.js';
import { BUENAS } from './fixtures/historias.js';

// ---------- Analizador ----------
const base = { titulo: '', s: '', t: '', a: '', r: '', l: '' };
const dice = (r, idioma = 'es') => E.measurable(r, idioma).ok;
test('una norma, un año, una versión o un CVE no son un resultado medible', () => {
  for (const r of ['Cumplimos la ISO 27001.', 'Lo cerramos en 2024.', 'Migramos a Windows 11.', 'Parcheamos CVE-2024-3400.']) assert.equal(dice(r), false, r);
});
test('una cantidad escrita con letra sí lo es', () => {
  for (const r of ['Lo resolví en tres horas.', 'Redujimos las alertas a la mitad.', 'Ahorramos diez mil euros.', 'Bajaron un 35 %.', 'Pasó de 40 a 12 minutos.']) assert.equal(dice(r), true, r);
  for (const r of ['I fixed it in three hours.', 'We cut alerts by half.', 'It went from 40 to 12 minutes.']) assert.equal(dice(r, 'en'), true, r);
  assert.equal(dice('We met ISO 27001 in 2024.', 'en'), false);
});
test('«nosotros» se detecta también por la terminación del verbo', () => {
  const nos = E.firstPerson('Configuramos el SIEM y escalamos el caso.', 'es');
  const yo = E.firstPerson('Configuré el SIEM y escalé el caso.', 'es');
  assert.ok(nos.plural === 2 && yo.plural === 0, JSON.stringify([nos, yo]));
});
test('un DNI solo avisa si su letra es correcta', () => {
  const tipos = s => E.sensitive({ ...base, a: s }).map(x => x.tipo);
  assert.ok(tipos('El usuario 12345678Z entró.').includes('dni'));
  assert.ok(!tipos('El usuario 12345678A entró.').includes('dni'));
});

// ---------- Lector de ofertas ----------
test('los años que pide la oferta: rango, letra y sin confundir la edad de la empresa', () => {
  const anos = s => E.analyzeOffer(s).anos;
  assert.equal(anos('Se requieren 3-5 años de experiencia en SOC.'), 3);
  assert.equal(anos('Mínimo 2 años en un puesto similar.'), 2);
  assert.equal(anos('Buscamos a alguien con tres años de experiencia.'), 3);
  assert.equal(anos('Somos una empresa con 25 años de experiencia en el sector.'), null);
});

// ---------- Voz ----------
const HZ = 8000;
/** Señal de prueba: tramos [segundos, amplitud] con un ruido de fondo suave y repetible. */
function senal(...tramos) {
  const out = [];
  let semilla = 7;
  for (const [s, amp] of tramos) for (let i = 0; i < s * HZ; i++) {
    semilla = (semilla * 1103515245 + 12345) & 0x7fffffff;
    out.push(amp * Math.sin(i * 0.15) + 0.002 * (semilla / 0x7fffffff - 0.5));
  }
  return Float32Array.from(out);
}
test('mide lo que hablas, cuánto tardas en empezar y las pausas largas', () => {
  const m = E.medirVoz(senal([2, 0], [5, 0.3], [2.5, 0], [4, 0.3], [0.5, 0], [3, 0.3], [2, 0]), HZ);
  assert.ok(Math.abs(m.duracion - 19) < 0.11);
  assert.ok(Math.abs(m.arranque - 2) < 0.11, 'arranque ' + m.arranque);
  assert.equal(m.pausas, 1, 'la pausa de medio segundo es parte de hablar');
  assert.ok(Math.abs(m.pausaMayor - 2.5) < 0.11, 'pausa ' + m.pausaMayor);
  assert.ok(Math.abs(m.hablado - 12.5) < 0.21, 'hablado ' + m.hablado);
});
test('un micrófono silenciado se reconoce y una grabación vacía no rompe nada', () => {
  assert.equal(E.medirVoz(new Float32Array(HZ * 3), HZ).sinVoz, true);
  assert.equal(E.medirVoz(new Float32Array(0), HZ).sinVoz, true);
});
test('hablar sin ninguna pausa no se confunde con silencio', () => {
  const m = E.medirVoz(senal([6, 0.3]), HZ);
  assert.equal(m.sinVoz, false);
  assert.ok(m.hablado > 5.8, String(m.hablado));
});
test('el ritmo se estima en palabras por minuto y calla con muestras pequeñas', () => {
  assert.deepEqual(E.ritmoHablado(280, 120), { ppm: 140, estado: 'ok' });
  assert.equal(E.ritmoHablado(200, 60).estado, 'rapido');
  assert.deepEqual(E.ritmoHablado(182, 6), { ppm: null, estado: 'parcial' });
  assert.equal(E.ritmoHablado(80, 60).estado, 'lento');
  assert.equal(E.ritmoHablado(10, 60), null);
  assert.equal(E.ritmoHablado(200, 2), null);
});

// ---------- Plan ----------
const HOY = '2026-12-01';
const plan = o => E.planEntrevista({ hoy: HOY, fecha: '2026-12-08', dias: 7, empresa: 'banca', faltan: ['etica', 'equipo', 'presion'], borradores: ['h_1'], ...o });
test('el plan cabe en una hora al día y nunca pasa de tres sesiones', () => {
  for (const dias of E.PLAN.duraciones) for (const empresa of E.EMPRESAS) for (const faltan of [[], ['etica'], ['etica', 'equipo', 'presion']]) {
    const p = plan({ dias, empresa, faltan });
    for (const d of E.diasDelPlan(p)) assert.ok(d.minutos <= 60 && d.sesiones.length <= 3, `${dias} ${empresa} ${d.dia}: ${d.minutos}`);
    assert.equal(new Set(p.sesiones.map(s => s.id)).size, p.sesiones.length);
  }
});
test('la víspera no trae nada nuevo y el día de la entrevista solo se repasa', () => {
  const p = plan();
  const dia = d => p.sesiones.filter(s => s.dia === d).map(s => s.tipo);
  assert.deepEqual(dia('2026-12-07'), ['directo', 'repaso']);
  assert.deepEqual(dia('2026-12-08'), ['repaso']);
  assert.equal(p.sesiones[0].dia, '2026-12-01');
});
test('cada tipo de empresa ensaya primero con su recruiter', () => {
  for (const [empresa, rec] of [['banca', 'banca'], ['publica', 'publica'], ['industria', 'industria'], ['startup', 'startup']]) {
    const p = plan({ empresa, dias: 3 });
    assert.equal(p.sesiones.find(s => s.tipo === 'duelo').ref, rec);
  }
});
test('con poco tiempo se ajusta y avisa; con la fecha pasada no hay plan', () => {
  const p = plan({ fecha: '2026-12-03', dias: 7 });
  assert.ok(p.recortado && p.dias === 2 && p.sesiones.every(s => s.dia >= HOY));
  assert.deepEqual(plan({ fecha: '2026-12-02' }).sesiones.map(s => s.tipo), ['presentacion', 'directo', 'repaso', 'repaso']);
  assert.deepEqual(plan({ fecha: HOY }).sesiones.map(s => s.tipo), ['repaso']);
  assert.equal(plan({ fecha: '2026-11-30' }), null);
});
test('ponerse al día trae lo atrasado a hoy, conserva lo hecho y no acumula repasos', () => {
  const p = plan();
  p.sesiones[0].hecha = true;
  const q = E.ponerAlDia(p, '2026-12-04');
  assert.ok(q.sesiones.every(s => s.hecha || s.dia >= '2026-12-04'));
  assert.equal(q.sesiones[0].dia, HOY);
  assert.equal(q.sesiones.filter(s => s.tipo === 'repaso' && s.dia === '2026-12-04').length, 1);
});
test('completar una sesión marca la primera pendiente y no toca las futuras', () => {
  const p = plan();
  const futuro = p.sesiones.find(s => s.tipo === 'duelo' && s.dia > HOY);
  assert.equal(E.completarSesion(p, 'duelo', futuro.ref, HOY), p);
  const q = E.completarSesion(p, 'duelo', futuro.ref, futuro.dia);
  assert.equal(q.sesiones.filter(s => s.hecha).length, 1);
});
test('el mes empieza en lunes y tiene todos sus días', () => {
  const s = E.semanasDelMes('2026-02');
  assert.equal(s.flat().filter(Boolean).length, 28);
  assert.equal(s[0].indexOf('2026-02-01'), 6, 'el 1 de febrero de 2026 es domingo');
});
test('el plan guardado se valida: sesiones desconocidas, repetidas o con fecha rara, fuera', () => {
  const p = plan();
  assert.deepEqual(E.sanitizePlan(JSON.parse(JSON.stringify(p))), p);
  const malo = { ...p, sesiones: [{ id: 'a', dia: HOY, tipo: 'constructor' }, { id: 'b', dia: 'ayer', tipo: 'voz' }, { id: 'c', dia: HOY, tipo: 'voz', ref: '<b>', min: 999, hecha: 'sí' }, { id: 'c', dia: HOY, tipo: 'voz' }] };
  assert.deepEqual(E.sanitizePlan(malo).sesiones, [{ id: 'c', dia: HOY, tipo: 'voz', ref: '', min: E.PLAN_MIN.voz, hecha: false }]);
  for (const x of [null, [], 'x', { fecha: HOY }, { fecha: 'x', sesiones: [] }]) assert.equal(E.sanitizePlan(x), null);
});

// ---------- Repaso ----------
const H = { id: 'h_1', tipo: 'real', titulo: 'SOC', ...BUENAS.blue };
test('las tarjetas tapan la cifra y guardan la frase entera en el dorso', () => {
  const ts = E.tarjetasRepaso([H]);
  const c = ts.find(x => x.tipo === 'cifra');
  assert.ok(c && c.frente.includes('____') && !/\d+ ?%/.test(c.frente), c && c.frente);
  assert.ok(BUENAS.blue.r.includes(c.dorso));
  assert.ok(ts.length <= E.REPASO.porHistoria);
});
test('las historias de ensayo no generan tarjetas: no son datos tuyos', () => {
  assert.deepEqual(E.tarjetasRepaso([{ ...H, tipo: 'ensayo' }]), []);
});
test('acertar aleja la tarjeta, fallar la devuelve al día siguiente y editar la historia la reinicia', () => {
  const [c] = E.tarjetasRepaso([H]);
  let e = null;
  const saltos = [];
  let hoy = HOY;
  for (let i = 0; i < 6; i++) { e = E.programarRepaso(e, c, 'bien', hoy); saltos.push(E.daysBetween(hoy, e.toca)); hoy = e.toca; }
  assert.deepEqual(saltos, [1, 2, 4, 7, 14, 14]);
  assert.equal(E.repasoPendiente([c], { [c.id]: e }, HOY).length, 0);
  assert.equal(E.repasoPendiente([c], { [c.id]: e }, e.toca).length, 1);
  assert.equal(E.programarRepaso(e, c, 'mal', hoy).caja, 0);
  assert.equal(E.repasoPendiente([{ ...c, h: 'otra' }], { [c.id]: e }, HOY).length, 1);
});
test('con entrevista a la vista, todo vuelve a tocar como tarde la víspera', () => {
  const [c] = E.tarjetasRepaso([H]);
  const e = E.programarRepaso({ caja: 3, toca: HOY, h: c.h }, c, 'bien', HOY, '2026-12-06');
  assert.equal(e.toca, '2026-12-05');
});
test('el repaso guardado se valida y no admite claves peligrosas', () => {
  const r = E.sanitizeRepaso(JSON.parse('{"h_1.c0":{"caja":99,"toca":"2026-12-01","h":"abc"},"__proto__":{"caja":1,"toca":"2026-12-01","h":"a"},"x":{"caja":1},"h_1.a":{"caja":1,"toca":"hoy","h":"a"}}'));
  assert.deepEqual(r, { 'h_1.c0': { caja: 4, toca: '2026-12-01', h: 'abc' } });
});
test('plan y repaso sobreviven a exportar e importar', () => {
  const p = plan();
  const s = E.sanitizeState(JSON.parse(JSON.stringify({ ...E.emptyState(), plan: p, repaso: { 'h_1.a': { caja: 1, toca: HOY, h: 'zz' } } })), { competencias: [] });
  assert.deepEqual(s.plan, p);
  assert.equal(s.repaso['h_1.a'].caja, 1);
});
