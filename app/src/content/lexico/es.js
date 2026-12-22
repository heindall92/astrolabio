// Léxico en español para el analizador STAR. Redacción propia.

export const LEX_ES = {
  verbosAccion: [
    'analicé', 'prioricé', 'automaticé', 'escalé', 'negocié', 'diseñé', 'implanté', 'implementé', 'documenté',
    'investigué', 'propuse', 'convencí', 'reduje', 'mejoré', 'detecté', 'corregí', 'coordiné', 'lideré', 'organicé',
    'expliqué', 'presenté', 'construí', 'desarrollé', 'programé', 'configuré', 'revisé', 'audité', 'medí',
    'comparé', 'decidí', 'planifiqué', 'monté', 'creé', 'escribí', 'contacté', 'pregunté', 'aislé', 'contuve',
    'bloqueé', 'reproduje', 'validé', 'probé', 'simplifiqué', 'formé', 'enseñé', 'resolví', 'identifiqué',
    'calculé', 'limpié', 'cuantifiqué', 'recopilé', 'elaboré', 'redacté', 'acordé', 'asumí', 'reorganicé',
    'optimicé', 'migré', 'desplegué', 'parcheé', 'monitoricé', 'correlacioné', 'triagé', 'clasifiqué', 'dividí',
    'delegué', 'pedí', 'llamé', 'reuní', 'preparé', 'entrevisté', 'mapeé', 'rediseñé', 'sustituí', 'eliminé',
    'aprendí', 'estudié', 'practiqué', 'saqué', 'logré', 'conseguí', 'evité', 'recuperé', 'separé', 'retiré', 'reparé', 'aseguré', 'mostré', 'registré', 'filtré', 'integré', 'compré', 'declaré', 'generé', 'aceleré', 'moderé', 'administré', 'demostré', 'abrí', 'cerré', 'informé', 'avisé',
  ],
  // Arranques de frase débiles: describen estados, no acciones.
  arranquesDebiles: ['estuve', 'estaba', 'había', 'hubo', 'se hizo', 'se hicieron', 'tenía', 'era'],
  muletillas: [
    'básicamente', 'un poco', 'cosas', 'algo', 'intenté', 'más o menos', 'digamos', 'o sea', 'en plan',
    'como que', 'bastante', 'varias cosas', 'temas', 'etcétera', 'etc',
  ],
  // Marcas de primera persona del plural (nosotros).
  plural: [
    'nosotros', 'hicimos', 'decidimos', 'analizamos', 'trabajamos', 'logramos', 'conseguimos', 'resolvimos',
    'nuestro equipo', 'el equipo hizo', 'montamos', 'creamos', 'implantamos', 'revisamos', 'detectamos',
    'propusimos', 'planificamos', 'desarrollamos', 'tuvimos', 'fuimos', 'estuvimos', 'pusimos',
  ],
  // Marcas de primera persona del singular además de los verbos de acción.
  singular: ['yo', 'me encargué', 'hice', 'tuve', 'fui', 'puse', 'dije', 'vi', 'traje', 'supe', 'quise', 'pude', 'di'],
  // Palabras terminadas en é/í que no son verbos en primera persona.
  noVerbos: ['qué', 'aquí', 'allí', 'así', 'sí', 'mí', 'ahí', 'café', 'bebé', 'jacuzzi', 'esquí', 'rubí', 'maní', 'josé', 'fue', 'tí', 'ti', 'él', 'hé', 'bambú', 'ok',
    'comité', 'porqué', 'puré', 'chalé', 'carné', 'cliché', 'paté', 'bidé', 'consomé', 'té', 'fé', 'chasis', 'jabalí', 'israelí', 'iraní', 'marroquí', 'colibrí', 'frenesí'],
  // Pasados en primera persona que no describen una acción: no cuentan como verbo de acción.
  verbosFlojos: ['intenté', 'esperé', 'pensé', 'creí', 'sentí', 'quedé', 'necesité', 'empecé', 'comencé', 'llegué', 'pasé', 'dejé', 'dediqué', 'seguí', 'acabé', 'terminé', 'recibí', 'viví', 'conocí', 'nací', 'crecí', 'entendí', 'encontré', 'participé', 'ayudé', 'colaboré'],
  // Palabras en -amos, -emos, -imos que no son verbos.
  noPlural: ['mismos', 'tramos', 'ramos', 'gramos', 'kilogramos', 'miligramos', 'reclamos', 'extremos', 'supremos', 'primos', 'racimos', 'mimos', 'timos', 'limos', 'remos', 'amos', 'sumos', 'vamos', 'digamos'],
  // Cifras escritas con palabras: número + unidad («tres horas») o proporción («a la mitad»).
  numeros: ['dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veinti\\p{L}+', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa', 'cien', 'ciento', 'doscient[oa]s', 'trescient[oa]s', 'quinient[oa]s', 'mil', 'millón', 'millones', 'docenas?', 'decenas?', 'centenar(?:es)?', 'cero'],
  unidades: ['segundos?', 'minutos?', 'horas?', 'días?', 'semanas?', 'meses', 'mes', 'años?', 'euros?', 'por ciento', 'veces', 'puntos?', 'personas?', 'clientes?', 'usuarios?', 'empleados?', 'alumnos?', 'equipos?', 'servidores', 'alertas?', 'incidentes?', 'incidencias?', 'tickets?', 'casos?', 'informes?', 'vulnerabilidades', 'hallazgos?', 'fallos?', 'errores', 'reglas?', 'controles', 'proyectos?', 'pedidos?', 'ventas?', 'quejas?', 'reclamaciones', 'turnos?', 'mesas?', 'paneles', 'despliegues?', 'caídas?', 'no conformidades'],
  proporciones: ['(?:a |por |en )?la mitad', 'el doble', 'el triple', 'un tercio', 'un cuarto', 'dos tercios', 'dupli(?:qué|có|camos|caron)', 'tripli(?:qué|có|camos|caron)', '(?:ningún|ninguna) (?:incidente|incidencia|fallo|error|caída|queja|reclamación|no conformidad)'],
  aprendizaje: ['aprendí', 'la próxima vez', 'ahora siempre', 'desde entonces', 'cambiaría', 'haría distinto', 'me llevé', 'lección'],
};
