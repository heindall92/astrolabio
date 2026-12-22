// Plan de estudio para una entrevista con fecha: sesiones cortas repartidas en 3, 5 o 7 días. Puro y determinista.
import { PLAN, EMPRESAS } from './constants.js';
import { addDays, daysBetween } from './progress.js';

/** Qué tipos de sesión hay y cuántos minutos ocupa cada una. */
export const PLAN_MIN = { historia: 25, pulir: 15, presentacion: 15, empresa: 20, guion: 20, duelo: 15, salario: 10, voz: 15, repaso: 10, directo: 15 };
/** Orden en el que tiene sentido hacerlas: primero el material, luego el guion y al final ensayar. */
const FASE = { historia: 0, pulir: 0, empresa: 1, presentacion: 1, guion: 2, salario: 3, duelo: 3, voz: 4 };
/** Recruiter que más se parece a cada tipo de empresa. */
export const RECRUITER_EMPRESA = { consultora: 'manager', tecnologica: 'manager', banca: 'banca', startup: 'startup', publica: 'publica', industria: 'industria' };

/**
 * Crea el plan. datos: { hoy, fecha, dias, empresa, faltan: [competencia], borradores: [idHistoria], jefe }.
 * Devuelve { fecha, dias, creado, sesiones: [{ id, dia, tipo, ref, min, hecha }], recortado } o null si la fecha ya pasó.
 * La víspera no hay nada nuevo: solo repasar y leer el guion. El día de la entrevista, un repaso corto.
 */
export function planEntrevista({ hoy, fecha, dias = 5, empresa = 'consultora', faltan = [], borradores = [], jefe = false }) {
  const quedan = daysBetween(hoy, fecha);
  if (!(quedan >= 0)) return null;
  const n = Math.min(dias, quedan);
  const inicio = addDays(fecha, -n);
  const suyo = RECRUITER_EMPRESA[EMPRESAS.includes(empresa) ? empresa : 'consultora'];
  // Por importancia: con pocos días solo caben las primeras.
  const cola = [
    ['presentacion', ''],
    faltan[0] ? ['historia', faltan[0]] : borradores[0] ? ['pulir', borradores[0]] : null,
    ['duelo', suyo], ['guion', ''],
    faltan[1] ? ['historia', faltan[1]] : null,
    ['empresa', ''], ['duelo', 'rita'], ['salario', ''], ['voz', ''],
    faltan[0] && borradores[0] ? ['pulir', borradores[0]] : borradores[1] ? ['pulir', borradores[1]] : null,
    faltan[2] ? ['historia', faltan[2]] : null,
    suyo !== 'manager' ? ['duelo', 'manager'] : ['duelo', 'startup'],
    jefe ? ['duelo', 'subeliston'] : null,
  ].filter(Boolean);
  const activos = Math.max(0, n - 1); // días antes de la víspera
  const elegidas = cola.slice(0, activos * PLAN.porDia).map((x, i) => ({ tipo: x[0], ref: x[1], i }))
    .sort((a, b) => FASE[a.tipo] - FASE[b.tipo] || a.i - b.i);
  const sesiones = [];
  const poner = (dia, tipo, ref = '') => sesiones.push({ id: `s${sesiones.length}`, dia, tipo, ref, min: PLAN_MIN[tipo], hecha: false });
  for (let d = 0; d < activos; d++) {
    const dia = addDays(inicio, d);
    for (const s of elegidas.slice(d * PLAN.porDia, (d + 1) * PLAN.porDia)) poner(dia, s.tipo, s.ref);
    if (d > 0) poner(dia, 'repaso');
  }
  if (n >= 1) { const vispera = addDays(fecha, -1); if (n === 1) poner(vispera, 'presentacion'); poner(vispera, 'directo'); poner(vispera, 'repaso'); }
  poner(fecha, 'repaso');
  return { fecha, dias: n, creado: hoy, sesiones, recortado: n < dias };
}

/** Días del plan en orden, con sus sesiones: [{ dia, sesiones, minutos, hechas }]. */
export function diasDelPlan(plan) {
  const mapa = new Map();
  for (const s of plan.sesiones) { if (!mapa.has(s.dia)) mapa.set(s.dia, []); mapa.get(s.dia).push(s); }
  return [...mapa.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([dia, sesiones]) => ({ dia, sesiones, minutos: sesiones.reduce((t, s) => t + s.min, 0), hechas: sesiones.filter(s => s.hecha).length }));
}

/** Semanas (lunes a domingo) del mes «AAAA-MM»: matriz de fechas AAAA-MM-DD, con null fuera del mes. */
export function semanasDelMes(mes) {
  const [a, m] = mes.split('-').map(Number);
  const total = new Date(Date.UTC(a, m, 0)).getUTCDate();
  const hueco = (new Date(Date.UTC(a, m - 1, 1)).getUTCDay() + 6) % 7;
  const celdas = [...Array(hueco).fill(null), ...Array.from({ length: total }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`)];
  while (celdas.length % 7) celdas.push(null);
  return Array.from({ length: celdas.length / 7 }, (_, i) => celdas.slice(i * 7, i * 7 + 7));
}

/** Lleva a hoy las sesiones que se quedaron sin hacer en días pasados. Los repasos no se acumulan: con uno al día basta. */
export function ponerAlDia(plan, hoy) {
  if (daysBetween(hoy, plan.fecha) < 0) return plan;
  const sesiones = [];
  let repasoHoy = plan.sesiones.some(s => s.tipo === 'repaso' && s.dia === hoy);
  for (const s of plan.sesiones) {
    if (s.hecha || daysBetween(s.dia, hoy) <= 0) { sesiones.push(s); continue; }
    if (s.tipo === 'repaso') { if (repasoHoy) continue; repasoHoy = true; }
    sesiones.push({ ...s, dia: hoy });
  }
  return { ...plan, sesiones };
}

/** Marca como hecha la primera sesión pendiente de ese tipo (y ref, si se da) hasta el día de hoy. Devuelve el plan, nuevo si cambió. */
export function completarSesion(plan, tipo, ref, hoy) {
  const i = plan.sesiones.findIndex(s => !s.hecha && s.tipo === tipo && (!ref || s.ref === ref) && daysBetween(s.dia, hoy) >= 0);
  return i < 0 ? plan : { ...plan, sesiones: plan.sesiones.map((s, k) => (k === i ? { ...s, hecha: true } : s)) };
}
