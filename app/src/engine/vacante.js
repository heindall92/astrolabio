// Lector de ofertas: qué competencias, tecnologías y requisitos pide una oferta, qué historias las
// cubren y qué preguntas son más probables. Reglas locales y explicables, sin IA ni red.
import { VAC_COMPETENCIAS, VAC_TECNOLOGIAS, VAC_MODALIDAD, VAC_IDIOMAS } from '../content/vacante.js';

/** Expresión regular de un término del léxico, sin tildes; «raíz*» admite cualquier final. */
export function vacTermRe(term) {
  const stem = term.endsWith('*');
  const base = foldSameLength(stem ? term.slice(0, -1) : term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\p{L}\\p{N}])${base}${stem ? '[\\p{L}\\p{N}-]*' : ''}(?=$|[^\\p{L}\\p{N}#+])`, 'gu');
}
const RE_CACHE = new Map();
function cachedRe(term) {
  let re = RE_CACHE.get(term);
  if (!re) { re = vacTermRe(term); RE_CACHE.set(term, re); }
  re.lastIndex = 0;
  return re;
}
/** Apariciones de un término en un texto ya pasado por foldSameLength(). Devuelve el texto encontrado. */
export function vacFind(folded, term) {
  return vacSpans(folded, term).map(sp => folded.slice(sp.start, sp.end));
}
/** Posiciones [start, end) de cada aparición de un término. */
export function vacSpans(folded, term) {
  const out = [];
  for (const m of folded.matchAll(cachedRe(term))) {
    const start = m.index + m[1].length;
    out.push({ start, end: m.index + m[0].length });
  }
  return out;
}

/**
 * Minúsculas y sin tildes, conservando la longitud del texto: así una posición encontrada en el
 * texto plegado sirve para recortar el original y mostrar el término tal como lo escribe la oferta.
 */
export function foldSameLength(text) {
  let out = '';
  for (const ch of String(text || '').normalize('NFC')) {
    if (ch.length > 1) { out += ch; continue; }
    const base = ch.normalize('NFD')[0].toLowerCase();
    out += base.length === 1 ? base : ch;
  }
  return out.replace(/\u2019/g, "'");
}

const ANOS_PALABRA = { un: 1, uno: 1, one: 1, dos: 2, two: 2, tres: 3, three: 3, cuatro: 4, four: 4, cinco: 5, five: 5, seis: 6, six: 6, siete: 7, seven: 7, ocho: 8, eight: 8, nueve: 9, nine: 9, diez: 10, ten: 10 };
// La frase habla de la antigüedad de la empresa, no de lo que pide el puesto.
const HABLA_EMPRESA = /\b(?:empresa|compania|grupo|consultora|multinacional|firma|somos|contamos con|trayectoria|company|group|firm|we are|we have|founded|fundada)\b/;
const PIDE = /\b(?:requisit\w*|requiere\w*|pedimos|piden?|pide|buscamos|necesit\w*|minim\w*|al menos|imprescindible|valora\w*|aportar|require\w*|must|need|looking for|at least|minimum|you have|you bring)\b/;

/** Años de experiencia que pide la oferta. En un intervalo («3-5 años») cuenta el mínimo, que es lo que se exige. */
function anosExperiencia(folded) {
  const N = String.raw`(\d{1,2})(?:\s*(?:-|–|a|y|o|to|or|and)\s*\d{1,2})?`;
  const pats = [
    `${N}\\s*\\+?\\s*(?:o mas\\s+)?anos?\\s+(?:de\\s+)?(?:experiencia|exp\\.)`,
    `experiencia\\s+(?:\\p{L}+\\s+){0,3}(?:de\\s+)?(?:al menos\\s+|entre\\s+)?${N}\\s*\\+?\\s*(?:o mas\\s+)?anos?`,
    `(?:al menos|minimo(?: de)?|mas de)\\s+${N}\\s*\\+?\\s+anos?`,
    `${N}\\s*\\+?\\s*(?:or more\\s+)?years?'?\\s+(?:of\\s+)?(?:\\p{L}[\\p{L}-]*\\s+){0,2}experience`,
    `(?:at least|minimum(?: of)?|more than)\\s+${N}\\s*\\+?\\s+years?`,
  ];
  const conCifra = folded.replace(/(?<![\p{L}])(\p{L}+)(?=\s+(?:o mas\s+|or more\s+)?(?:anos?|years?)(?![\p{L}]))/gu, (m, w) => (ANOS_PALABRA[w] ? String(ANOS_PALABRA[w]) : m));
  let max = null;
  for (const frase of conCifra.split(/[.;\n•·]+(?!\d)/)) {
    if (HABLA_EMPRESA.test(frase) && !PIDE.test(frase)) continue;
    for (const p of pats) for (const m of frase.matchAll(new RegExp(p, 'gu'))) {
      const n = Number(m[1]);
      if (n > 0 && n <= 40 && (max === null || n > max)) max = n;
    }
  }
  return max;
}

const NIVEL_IDIOMA = /\b(a1|a2|b1|b2|c1|c2|nativo|bilingue|native|fluent|fluido|alto|avanzado|advanced|intermedio|intermediate|basico|basic)\b/;
const NIVEL_ANTES = new RegExp(NIVEL_IDIOMA.source + '\\s*(?:level\\s*)?(?:de|en|in|of)?\\s*$');
const OTRO_IDIOMA = new RegExp('(?<![\\p{L}])(?:' + Object.values(VAC_IDIOMAS).flat().join('|') + ')(?![\\p{L}])', 'u');

/**
 * Analiza el texto de una oferta. Devuelve:
 * { palabras, competencias: [{ id, terminos, peso }], tecnologias: [etiqueta], anos, idiomas: [{ id, nivel }], modalidad: [] }
 * Las competencias van ordenadas por peso (veces que la oferta las menciona).
 */
export function analyzeOffer(text) {
  const original = String(text || '').normalize('NFC');
  const folded = foldSameLength(original);
  const palabras = (folded.match(/[\p{L}\p{N}]+/gu) || []).length;
  const competencias = [];
  for (const [id, terms] of Object.entries(VAC_COMPETENCIAS)) {
    // Primero las expresiones más largas: «trabajo bajo presión» no cuenta además como «bajo presión».
    const spans = terms.flatMap(term => vacSpans(folded, term)).sort((a, b) => (b.end - b.start) - (a.end - a.start) || a.start - b.start);
    const taken = [];
    for (const sp of spans) if (!taken.some(x => sp.start < x.end && x.start < sp.end)) taken.push(sp);
    if (!taken.length) continue;
    taken.sort((a, b) => a.start - b.start);
    const seen = new Map();
    for (const sp of taken) {
      const key = folded.slice(sp.start, sp.end);
      if (!seen.has(key)) seen.set(key, original.slice(sp.start, sp.end).toLowerCase());
    }
    competencias.push({ id, terminos: [...seen.values()], peso: taken.length });
  }
  competencias.sort((a, b) => b.peso - a.peso);
  const tecnologias = [];
  for (const [label, ...variants] of VAC_TECNOLOGIAS) {
    // «SOC 2» es un marco de auditoría, no un centro de operaciones.
    const donde = label === 'SOC' ? folded.replace(/\bsoc ?2\b/g, ' ') : folded;
    if (variants.some(v => vacFind(donde, v).length)) tecnologias.push(label);
  }
  const idiomas = [];
  for (const [id, terms] of Object.entries(VAC_IDIOMAS)) {
    for (const term of terms) {
      const re = cachedRe(term);
      const m = re.exec(folded);
      if (!m) continue;
      // El nivel es el de este idioma: se busca hasta el siguiente idioma o el fin de la frase, y antes solo si va pegado («nivel B2 de inglés»).
      const cola = folded.slice(m.index + m[0].length, m.index + m[0].length + 60).split(/[.;\n]/)[0].split(OTRO_IDIOMA)[0];
      const antes = folded.slice(Math.max(0, m.index - 30), m.index + m[1].length).match(NIVEL_ANTES);
      const raw = (cola.match(NIVEL_IDIOMA) || antes || [])[1] || null;
      idiomas.push({ id, nivel: raw && /^[abc][12]$/.test(raw) ? raw.toUpperCase() : raw });
      break;
    }
  }
  const sinNegar = folded.replace(/\b(?:no|sin|not|no es|no hay)\s+(?:remoto|teletrabajo|remote|hibrido|hybrid)\b/g, ' ');
  const modalidad = Object.entries(VAC_MODALIDAD).filter(([, terms]) => terms.some(t => vacFind(sinNegar, t).length)).map(([id]) => id);
  return { palabras, competencias, tecnologias, anos: anosExperiencia(folded), idiomas, modalidad };
}

/**
 * Cobertura de las competencias de la oferta con las historias propias.
 * scored: [{ historia, total, estado }]. Estado: 'cubierta' (alguna historia lista o brillante),
 * 'media' (solo borradores) o 'sin' (ninguna historia).
 */
export function offerCoverage(offer, scored) {
  return offer.competencias.map(c => {
    const list = scored.filter(x => x.historia.competencias.includes(c.id)).sort((a, b) => b.total - a.total);
    const estado = !list.length ? 'sin' : list.some(x => x.estado !== 'borrador') ? 'cubierta' : 'media';
    return { id: c.id, peso: c.peso, terminos: c.terminos, estado, historias: list.map(x => x.historia.id) };
  });
}

/** Las preguntas más probables: las que tocan más competencias de la oferta y con más peso. */
export function likelyQuestions(offer, preguntas, n = 5) {
  const peso = Object.fromEntries(offer.competencias.map(c => [c.id, c.peso]));
  return preguntas
    .filter(q => !q.guia)
    .map((q, i) => ({ q, i, s: q.comp.reduce((acc, c) => acc + (peso[c] || 0), 0) }))
    .filter(x => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, n)
    .map(x => x.q);
}

/** Una oferta «junior» que pide tres años o más: conviene contar experiencia equivalente. */
export function juniorMismatch(offer, nivel) {
  return (nivel === 'sin-experiencia' || nivel === 'junior') && offer.anos !== null && offer.anos >= 3;
}
