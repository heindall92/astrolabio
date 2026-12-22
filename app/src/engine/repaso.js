// Repaso espaciado de las cifras y las frases clave de cada historia. Las tarjetas salen de tus historias:
// no se guardan, solo se guarda cuándo toca cada una. Puro y sin DOM.
import { REPASO } from './constants.js';
import { cifras, detectLanguage } from './analyzer.js';
import { addDays, daysBetween } from './progress.js';

function frases(texto) { return String(texto || '').split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(Boolean); }
/** Huella corta del texto: si cambias la frase, la tarjeta vuelve a empezar. */
function huella(s) { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x * 33) ^ s.charCodeAt(i)) >>> 0; return x.toString(36); }

/** La frase con cada cifra tapada. */
export function taparCifras(frase, idioma = 'es', tapa = '____') {
  let out = '', i = 0;
  for (const c of cifras(frase, idioma)) { out += frase.slice(i, c.start) + tapa; i = c.end; }
  return out + frase.slice(i);
}

/**
 * Tarjetas de tus historias reales: [{ id, historia, titulo, idioma, tipo, frente, dorso, h }].
 * tipo «cifra»: la frase con el dato tapado. tipo «accion»: cómo empieza lo que hiciste. tipo «cierre»: lo que aprendiste.
 */
export function tarjetasRepaso(historias, idioma = 'es') {
  const out = [];
  for (const st of historias) {
    if (st.tipo === 'ensayo') continue;
    const lang = detectLanguage(st) || idioma;
    const suyas = [];
    const poner = (tipo, k, frente, dorso) => suyas.push({ id: `${st.id}.${k}`, historia: st.id, titulo: st.titulo, idioma: lang, tipo, frente, dorso, h: huella(dorso) });
    frases(st.r).filter(f => cifras(f, lang).length).slice(0, 2).forEach((f, i) => poner('cifra', 'c' + i, taparCifras(f, lang), f));
    const a = frases(st.a)[0];
    if (a) poner('accion', 'a', '', a);
    const l = frases(st.l)[0];
    if (l) poner('cierre', 'l', '', l);
    out.push(...suyas.slice(0, REPASO.porHistoria));
  }
  return out;
}

/** Tarjetas que tocan hoy: las nuevas y las vencidas, las más atrasadas primero. */
export function repasoPendiente(tarjetas, estado, hoy) {
  const vale = t => { const e = estado[t.id]; return e && e.h === t.h ? e : null; };
  return tarjetas.filter(t => { const e = vale(t); return !e || daysBetween(e.toca, hoy) >= 0; })
    .sort((a, b) => ((vale(a) || {}).toca || '0').localeCompare((vale(b) || {}).toca || '0'));
}

/**
 * Siguiente repaso de una tarjeta. nota: 'mal' (vuelve a la primera caja), 'regular' (mañana, misma caja) o 'bien' (sube de caja).
 * Con una entrevista a la vista, la tarjeta vuelve a tocar como tarde la víspera.
 */
export function programarRepaso(previo, tarjeta, nota, hoy, entrevista = '') {
  const caja0 = previo && previo.h === tarjeta.h ? previo.caja : -1;
  const caja = nota === 'mal' ? 0 : nota === 'regular' ? Math.max(0, caja0) : Math.min(REPASO.dias.length - 1, caja0 + 1);
  let toca = addDays(hoy, nota === 'bien' ? REPASO.dias[caja] : 1);
  if (entrevista) {
    const vispera = addDays(entrevista, -1);
    if (daysBetween(hoy, vispera) >= 1 && daysBetween(vispera, toca) > 0) toca = vispera;
  }
  return { caja, toca, h: tarjeta.h };
}
