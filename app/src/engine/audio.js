// Medida de una grabación de voz: cuánto hablas, cuántas pausas largas haces y a qué ritmo.
// Puro y sin DOM: recibe las muestras de audio (−1…1). No reconoce palabras ni sale nada del dispositivo.
import { GRABACION, RITMO } from './constants.js';

const VENTANA = 0.05; // segundos

function percentil(ordenados, p) { return ordenados.length ? ordenados[Math.min(ordenados.length - 1, Math.floor(p * ordenados.length))] : 0; }

/**
 * Devuelve { duracion, hablado, arranque, pausas, pausaMayor, sinVoz } en segundos.
 * El umbral entre voz y silencio se adapta al ruido de fondo de cada micrófono.
 */
export function medirVoz(muestras, frecuencia) {
  const paso = Math.max(1, Math.round(frecuencia * VENTANA));
  const niveles = [];
  for (let i = 0; i + paso <= muestras.length; i += paso) {
    let suma = 0;
    for (let k = i; k < i + paso; k++) suma += muestras[k] * muestras[k];
    niveles.push(Math.sqrt(suma / paso));
  }
  const duracion = muestras.length / frecuencia;
  const orden = [...niveles].sort((a, b) => a - b);
  const alto = percentil(orden, 0.95);
  if (alto < 0.004) return { duracion, hablado: 0, arranque: 0, pausas: 0, pausaMayor: 0, sinVoz: true };
  const umbral = Math.max(0.003, Math.min(percentil(orden, 0.1) * 3, alto * 0.25));
  const voz = niveles.map(n => n >= umbral);
  const primera = voz.indexOf(true), ultima = voz.lastIndexOf(true);
  let hablado = 0, pausas = 0, pausaMayor = 0, silencio = 0;
  for (let i = primera; i <= ultima; i++) {
    if (!voz[i]) { silencio++; continue; }
    const s = silencio * VENTANA;
    if (s >= GRABACION.pausa) { pausas++; pausaMayor = Math.max(pausaMayor, s); } else hablado += s; // las pausas cortas son parte de hablar
    silencio = 0;
    hablado += VENTANA;
  }
  const r = n => Math.round(n * 10) / 10;
  return { duracion: r(duracion), hablado: r(hablado), arranque: r(primera * VENTANA), pausas, pausaMayor: r(pausaMayor), sinVoz: false };
}

/** Palabras por minuto si se ha contado un texto de «palabras» en «segundos». Con menos de 20 palabras o 5 s no se estima. */
export function ritmoHablado(palabras, segundos) {
  if (!(palabras >= 20) || !(segundos >= 5)) return null;
  const ppm = Math.round(palabras / (segundos / 60));
  if (ppm > RITMO.creible) return { ppm: null, estado: 'parcial' };
  return { ppm, estado: ppm < RITMO.min ? 'lento' : ppm > RITMO.max ? 'rapido' : 'ok' };
}
