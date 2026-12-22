<p align="center">
  <img src="docs/img/logo.svg" width="128" height="128" alt="Logo de Astrolabio: una estrella de cuatro puntas dentro de un bocadillo de diálogo"/>
</p>

<h1 align="center">Astrolabio</h1>

<p align="center">
  <b>Cuenta tu historia. Gana la entrevista.</b><br/>
  <i>Tell your story. Win the interview.</i>
</p>

<p align="center">
  <a href="https://heindall92.github.io/astrolabio/"><img alt="Probar demo en vivo" src="https://img.shields.io/badge/Probar%20demo-en%20vivo-1a4fe0?style=for-the-badge"/></a>
</p>

<p align="center">
  Laboratorio-juego, gratuito y de código abierto, para preparar entrevistas laborales con el <b>método STAR</b> (Situación, Tarea, Acción, Resultado).
  Funciona en el navegador, sin cuentas y sin servidor: <b>las historias nunca salen del dispositivo</b>.
</p>

<p align="center">
  <a href="LICENSE"><img alt="Licencia GPLv2" src="https://img.shields.io/badge/LICENCIA-GPLv2-4169A1?style=flat"/></a>
  <img alt="Versión 0.11.0" src="https://img.shields.io/badge/versi%C3%B3n-0.11.0-1a4fe0?style=flat"/>
  <img alt="axe-core: 0 infracciones" src="https://img.shields.io/badge/axe--core-0%20infracciones-2E8B57?style=flat"/>
  <img alt="Interfaz ES/EN" src="https://img.shields.io/badge/UI-ES%20%2F%20EN-2E8B57?style=flat"/>
  <img alt="Iconos Lucide" src="https://img.shields.io/badge/iconos-Lucide-F56565?style=flat"/>
  <img alt="Cero red" src="https://img.shields.io/badge/red-cero%20peticiones-0B1024?style=flat"/>
</p>

<p align="center">
  <img src="docs/img/forja-light.png" alt="La Forja: banco de historias STAR con su estado y su puntuación" width="880"/>
</p>

> **Estado:** versión 0.11.0 publicada: **[abrir Astrolabio](https://heindall92.github.io/astrolabio/)**. Funciona en el navegador y tus historias no salen de él.

## Novedades de la 0.11 · Ensayar como en la entrevista real

La 0.11 convierte lo que ya has escrito en ensayo: te dice qué hacer cada día hasta la entrevista, te deja oírte y te repasa las cifras que se olvidan con los nervios.

- **Plan con fecha.** Pones el día de la entrevista y recibes de 3 a 7 días de sesiones cortas, una hora al día como mucho: las competencias que te faltan, el duelo con el recruiter de ese tipo de empresa, el guion y el repaso. La víspera no trae nada nuevo. Se marca con casillas, se mueve lo atrasado a hoy y se descarga en `.ics` para tu calendario.
- **Grabadora que no sale de la pestaña.** En la Arena en voz alta y en «Háblame de ti» te grabas y te escuchas. Mide la duración, las pausas largas y lo que tardas en empezar, y estima el ritmo. El audio vive en memoria: ni se guarda, ni se envía, ni se transcribe.
- **Repaso espaciado.** Tarjetas sacadas de tus historias reales con la cifra tapada. Lo que fallas vuelve pronto; lo que sabes, cada vez más tarde, y todo vuelve a salir como tarde la víspera.
- **Dos recruiters nuevos.** El Tribunal (sector público) y la Jefa de Planta (industria), con sus pesos y sus propias repreguntas.
- **Suelta tu CV.** Una zona para arrastrarlo en «Preparar entrevista», y otras iguales para importar tus copias.
- **Lo que escribes no se pierde.** Los editores recuperan lo que dejaste a medias, y dos pestañas abiertas ya no se pisan.
- **Un analizador más justo.** «Cumplimos la ISO 27001» ya no cuenta como resultado medible y «en tres horas» sí. En la Arena, callarse ante una repregunta resta.

<p align="center">
  <img src="docs/img/plan-light.png" alt="Plan para la entrevista: sesiones por día con casillas, minutos y calendario del mes" width="880"/>
</p>

## Novedades de la 0.10 · Tu marca fuera de la entrevista

La 0.10 lleva el mismo mensaje de la entrevista a LinkedIn, al CV y a lo que publicas, y ordena tus candidaturas. Junta en Astrolabio lo mejor de `ai-job-search-es`, del mismo autor.

- **Kit de LinkedIn:**
  - tres titulares dentro del límite del editor (220 caracteres);
  - un «Acerca de» que abre con tu frase y lleva los logros de tu CV tal cual, con lo que se ve antes de «ver más» resaltado;
  - las palabras clave que piden tus ofertas y faltan en tu perfil;
  - el mensaje para pedir una recomendación.
- **CV de tareas a resultados.** Cada viñeta se revisa con la fórmula XYZ (verbo de acción, cifra y cómo). Te propone el verbo («Administración de…» → «Administré…»), pero nunca un número. Una ficha de fechas con mes y año sirve para que el CV, los formularios y LinkedIn digan lo mismo.
- **Bóveda de historias.** Seis historias que cubren competencias distintas, cada una con «úsala para…»: las preguntas para las que es la mejor, sin repetir ninguna.
- **Field Notes.** Una nota del Baúl cada dos semanas convertida en borrador de post, con tu cifra como gancho. Una revisión te avisa de lo que suena genérico, del cebo, de los hashtags de más o de los huecos sin completar. El calendario se descarga en `.ics` (RFC 5545). Tú publicas: no se envía nada.
- **Candidaturas.** Estado, prioridad, próximo paso y seguimiento, con avisos de lo que te toca mover. Se importan y se exportan en el formato de `ai-job-search-es` (`ajs-candidaturas`), y desde cada una se prepara la entrevista.

<p align="center">
  <img src="docs/img/marca-light.png" alt="Tu marca: titulares de LinkedIn con su límite y «Acerca de» generado con tu frase y los logros del CV" width="880"/>
</p>

## Novedades de la 0.9 · De tu CV al guion en directo

La 0.9 te acompaña el día de la entrevista. Subes tu CV, contestas unas preguntas y te llevas lo que vas a decir, ordenado por tipo de pregunta, con un modo para leerlo en una videollamada.

- **Tu CV, leído en el navegador.** PDF (de Word, Google Docs, LibreOffice o «Imprimir en PDF»), DOCX, ODT o texto, con un lector propio sin librerías ni red. Saca tus experiencias con fechas, los años, el puesto actual, las tecnologías, las certificaciones y los logros con cifra. Si el PDF está cifrado o escaneado, te lo dice.
- **Baúl de notas.** Formularios para guardar lo que sabes: herramientas (tu EDR o tu XDR: qué es en una frase, qué hiciste y una cifra), conceptos explicados para negocio y para un técnico, proyectos, certificaciones, la empresa que investigas e ideas sueltas.
- **Marca personal.** Tu ventaja del 10 %, tu punto de vista, tu frase y tu hilo conductor: el mismo mensaje en el CV, en LinkedIn y en la entrevista.
- **Preparar entrevista.** Cuatro pasos: la entrevista (quién te entrevista: RR. HH., perfil técnico, dirección o panel), tu CV, la oferta y unas preguntas de apoyo. El guion sale por tipo de pregunta:
  - saludo y «Háblame de ti», puntuado con el mismo analizador;
  - motivación, experiencia y técnicas, con tus notas del Baúl;
  - situaciones STAR, con tus historias;
  - difíciles, salario y tus preguntas;
  - cierre.

  Lo que falta queda **[entre corchetes]**: no inventa nada.
- **Las dudas que va a tener quien te entrevista.** Si la oferta pide más años o un nivel de idioma que tu CV no muestra, la respuesta ya está preparada.
- **«¿Cuáles son tus expectativas salariales?» en dos tiempos.** Primero no te cierras a una banda y preguntas la del puesto. Si insisten, das un rango con argumento, de tu objetivo (nunca tu mínimo) a tu ancla, como mucho un 20 % de ancho, en bruto y con las pagas. La **ronda salarial** te puntúa y repregunta «¿Y una cifra concreta?», también al ganar un duelo en la Arena. Astrolabio no propone salarios: solo usa tus cifras. En España, la respuesta por si te preguntan cuánto cobrabas: desde el 19-11-2026 no pueden hacerlo (Ley 3/2023 de Empleo, art. 5 g, en la redacción del [Real Decreto-ley 39/2026](https://www.boe.es/eli/es/rdl/2026/11/17/39)).
- **Posibles preguntas**, cada una con su porqué (la oferta, tu CV, tu Baúl o «casi siempre») y un enlace a tu respuesta.
- **Guion en directo.** Un teleprompter para videollamadas:
  - salto al tipo de pregunta con las teclas 1 a 0;
  - palabras clave para mirar de un vistazo, o el texto completo avanzando a las palabras por minuto que elijas;
  - opción de dejarlo cerca de la cámara, pantalla completa y cronómetro por respuesta.

  Con movimiento reducido avanza línea a línea.

<p align="center">
  <img src="docs/img/guion-light.png" alt="Tu guion: «Háblame de ti» generado con el CV y la marca personal, y la navegación por tipo de pregunta" width="880"/>
</p>

## Novedades de la 0.8 · Del filtro a la entrevista

La 0.8 cubre el tramo anterior a la entrevista: leer la oferta, ajustar el CV y preparar las preguntas que más cuestan.

- **Lector de ofertas.** Pegas una oferta y ves qué competencias pide (con sus frases literales), qué tecnologías y certificaciones, cuántos años, qué idiomas y qué modalidad. Lo cruza con tus historias y te avisa si un puesto junior pide tres años o más.
- **Tu CV frente a la oferta.** Las palabras clave que faltan en tu CV y viñetas sacadas de tus propias historias, con verbo de acción y cifra. No promete pasar ningún filtro automático.
- **Las cinco preguntas más probables** para esa oferta, listas para practicar en la Arena o responder con una historia.
- **«Háblame de ti».** La presentación de 60 a 90 segundos puntuada en vivo, las preguntas difíciles con su guía y diez preguntas para hacer tú al final.
- **Traductor de experiencia.** Cómo contar en una entrevista técnica lo que aprendiste en hostelería, comercio, docencia, logística, sanidad o administración.
- La app **abre siempre en tema claro**; el oscuro se elige con el interruptor y se recuerda.
- **Historias de [Blue-Jr](https://github.com/heindall92/Blue-Jr)** (0.8.2). El simulador de SOC exporta cada ticket que cierras, con tu defensa de la decisión, como historia STAR. Al importarla en Perfil se **suma** a tus historias: no se reemplaza nada y, si ya la tenías, se queda la tuya.

<p align="center">
  <img src="docs/img/vacante-light.png" alt="Lector de ofertas: competencias que pide la oferta, cobertura con tus historias y años de experiencia" width="880"/>
</p>

## Índice

- [Novedades de la 0.11](#novedades-de-la-011--ensayar-como-en-la-entrevista-real)
- [Novedades de la 0.10](#novedades-de-la-010--tu-marca-fuera-de-la-entrevista)
- [Novedades de la 0.9](#novedades-de-la-09--de-tu-cv-al-guion-en-directo)
- [Novedades de la 0.8](#novedades-de-la-08--del-filtro-a-la-entrevista)
- [Cómo se usa](#cómo-se-usa)
- [Mapa mental](#mapa-mental)
- [Capturas](#capturas)
- [El analizador STAR](#el-analizador-star)
- [Arranque rápido](#arranque-rápido)
- [Arquitectura](#arquitectura)
- [Calidad](#calidad)
- [Seguridad y privacidad](#seguridad-y-privacidad)
- [Lo siguiente](#lo-siguiente)
- [Historial de versiones](#historial-de-versiones)
- [Contribuidores](#contribuidores)
- [Licencia y aviso de independencia](#licencia-y-aviso-de-independencia)

## Cómo se usa

1. **Perfil.** Un asistente de tres pasos: ruta (13 rutas profesionales, desde Red Team, GRC y Cloud hasta Desarrollo, Soporte IT o Cambio de carrera), nivel (sin experiencia, junior, mid o senior) y tipo de empresa e idioma de la entrevista.
2. **Forja.** Escribe una vivencia real en cuatro bloques (y un quinto opcional, lo aprendido). El analizador la puntúa de 0 a 100 mientras escribes y explica cada corrección.
3. **Constelación.** Cada historia es una estrella y cada competencia, una constelación: se ve al momento qué te falta.
4. **Arena.** Duelos contra recruiters con carácter que repreguntan según lo que falte en tu respuesta.
5. **Informe.** Qué funcionó, qué faltó, la frase que conviene reescribir y la historia que mejor encaja.

Y para una oferta concreta:

- **Preparar entrevista.** Sube tu CV, pega la oferta, marca quién te entrevista y contesta las preguntas de apoyo. **Tu guion** te da lo que vas a decir por tipo de pregunta y las posibles preguntas; **Guion en directo** lo enseña como un teleprompter durante la videollamada.
- **Plan.** La fecha de la entrevista convertida en sesiones cortas, con calendario para llevarte.
- **Repaso.** Tus cifras y tus frases clave en tarjetas que vuelven cuando toca.
- **Tu marca.** LinkedIn, CV de resultados, bóveda de historias y plan Field Notes, todo a partir de tu CV, tu marca y tu Baúl.
- **Candidaturas.** Cada oferta con su estado y su seguimiento; se importan de `ai-job-search-es`.
- **Baúl.** Tu marca personal y tus notas de herramientas, conceptos, proyectos, certificaciones y empresas. El guion las usa para responder con tus datos.
- **Oferta.** Pegas el texto de una oferta y Astrolabio saca las competencias, tecnologías, años de experiencia, idiomas y modalidad que pide. Lo cruza con tus historias (cubierta, a medias o sin historia), te da las cinco preguntas más probables, compara tu CV con las palabras clave de la oferta y genera viñetas de CV a partir de tus historias. Sin IA: reglas y un léxico propio en español e inglés. La oferta no se guarda salvo que lo pidas.
- **Háblame de ti.** La presentación de 60 a 90 segundos, puntuada en vivo: ahora, antes (con una cifra) y por qué este puesto. Junto a ella, las preguntas difíciles con su guía (sobrecualificación, cambio de sector, por qué dejaste tu trabajo, dónde te ves en cinco años) y diez preguntas para hacer tú al final.
- **Traductor.** Si vienes de hostelería, comercio, docencia, logística, sanidad o administración, cómo contar lo que ya sabes hacer en una entrevista técnica, con un botón para convertirlo en historia.

> «No estás solo. Tu experiencia vale aunque venga de unas prácticas, un CTF, un máster, un voluntariado o un trabajo de hostelería. Aquí aprendes a contarla».

## Mapa mental

```mermaid
mindmap
  root((Astrolabio))
    Perfil
      Rol
      Nivel
      Empresa
      Idioma
    Forja
      Editor STAR-L
      Puntuación en vivo
      Datos sensibles
      Real o ensayo
    Constelación
      12 competencias
      Lista equivalente
    Arena
      7 recruiters
      Convicción
      Repreguntas
      Informe del duelo
    Juego
      XP y rachas
      Rangos
      Insignias
```

```mermaid
flowchart LR
  P[Perfil] --> F[Forja]
  F --> C[Constelación]
  C --> A[Arena]
  A --> I[Informe]
  I -->|reescribe| F
  I --> X[XP, rangos e insignias]
```

## Capturas

| | Claro | Oscuro | Móvil |
|---|---|---|---|
| **Asistente** | <img src="docs/img/asistente-light.png" width="300" alt="Asistente de perfil, tema claro"/> | <img src="docs/img/asistente-dark.png" width="300" alt="Asistente de perfil, tema oscuro"/> | |
| **Inicio** | <img src="docs/img/inicio-light.png" width="300" alt="Inicio, tema claro"/> | <img src="docs/img/inicio-dark.png" width="300" alt="Inicio, tema oscuro"/> | <img src="docs/img/inicio-movil.png" width="140" alt="Inicio en móvil"/> |
| **Forja** | <img src="docs/img/forja-light.png" width="300" alt="Forja, tema claro"/> | <img src="docs/img/forja-dark.png" width="300" alt="Forja, tema oscuro"/> | <img src="docs/img/forja-movil.png" width="140" alt="Forja en móvil"/> |
| **Editor STAR** | <img src="docs/img/editor-light.png" width="300" alt="Editor con puntuación en vivo, tema claro"/> | <img src="docs/img/editor-dark.png" width="300" alt="Editor con puntuación en vivo, tema oscuro"/> | <img src="docs/img/editor-movil.png" width="140" alt="Editor en móvil"/> |
| **Plan** | <img src="docs/img/plan-light.png" width="300" alt="Plan para la entrevista: sesiones por día con casillas y calendario del mes, tema claro"/> | <img src="docs/img/plan-dark.png" width="300" alt="Plan, tema oscuro"/> | <img src="docs/img/plan-movil.png" width="140" alt="Plan en móvil"/> |
| **Repaso** | <img src="docs/img/repaso-light.png" width="300" alt="Repaso: tarjeta con las cifras de una historia tapadas, tema claro"/> | <img src="docs/img/repaso-dark.png" width="300" alt="Repaso, tema oscuro"/> | <img src="docs/img/repaso-movil.png" width="140" alt="Repaso en móvil"/> |
| **Grabadora** | <img src="docs/img/grabadora-light.png" width="300" alt="Grabadora en la Arena: duración, pausas, arranque y ritmo de la respuesta, tema claro"/> | <img src="docs/img/grabadora-dark.png" width="300" alt="Grabadora, tema oscuro"/> | <img src="docs/img/grabadora-movil.png" width="140" alt="Grabadora en móvil"/> |
| **Preparar entrevista** | <img src="docs/img/entrevista-light.png" width="300" alt="Preparar entrevista: tu CV leído en el navegador con años, puestos, tecnologías y logros, tema claro"/> | <img src="docs/img/entrevista-dark.png" width="300" alt="Preparar entrevista, tema oscuro"/> | <img src="docs/img/entrevista-movil.png" width="140" alt="Preparar entrevista en móvil"/> |
| **Tu guion** | <img src="docs/img/guion-light.png" width="300" alt="Tu guion por tipo de pregunta, con «Háblame de ti» generado, tema claro"/> | <img src="docs/img/guion-dark.png" width="300" alt="Tu guion, tema oscuro"/> | <img src="docs/img/guion-movil.png" width="140" alt="Tu guion en móvil"/> |
| **Guion en directo** | <img src="docs/img/directo-light.png" width="300" alt="Guion en directo: teleprompter con tipos de pregunta, velocidad y cronómetro, tema claro"/> | <img src="docs/img/directo-dark.png" width="300" alt="Guion en directo, tema oscuro"/> | <img src="docs/img/directo-movil.png" width="140" alt="Guion en directo en móvil"/> |
| **Baúl** | <img src="docs/img/baul-light.png" width="300" alt="Baúl: marca personal y formularios de notas, tema claro"/> | <img src="docs/img/baul-dark.png" width="300" alt="Baúl, tema oscuro"/> | <img src="docs/img/baul-movil.png" width="140" alt="Baúl en móvil"/> |
| **Tu marca** | <img src="docs/img/marca-light.png" width="300" alt="Tu marca: titulares y «Acerca de» de LinkedIn con su límite de caracteres, tema claro"/> | <img src="docs/img/marca-dark.png" width="300" alt="Tu marca, tema oscuro"/> | <img src="docs/img/marca-movil.png" width="140" alt="Tu marca en móvil"/> |
| **Candidaturas** | <img src="docs/img/candidaturas-light.png" width="300" alt="Candidaturas: seguimientos pendientes, estados y tarjetas importadas de ai-job-search-es, tema claro"/> | <img src="docs/img/candidaturas-dark.png" width="300" alt="Candidaturas, tema oscuro"/> | <img src="docs/img/candidaturas-movil.png" width="140" alt="Candidaturas en móvil"/> |
| **Constelación** | <img src="docs/img/constelacion-light.png" width="300" alt="Constelación, tema claro"/> | <img src="docs/img/constelacion-dark.png" width="300" alt="Constelación, tema oscuro"/> | <img src="docs/img/constelacion-movil.png" width="140" alt="Constelación en móvil"/> |
| **Arena** | <img src="docs/img/arena-light.png" width="300" alt="Arena, tema claro"/> | <img src="docs/img/arena-dark.png" width="300" alt="Arena, tema oscuro"/> | <img src="docs/img/arena-movil.png" width="140" alt="Arena en móvil"/> |
| **Progreso** | <img src="docs/img/progreso-light.png" width="300" alt="Progreso, tema claro"/> | <img src="docs/img/progreso-dark.png" width="300" alt="Progreso, tema oscuro"/> | <img src="docs/img/progreso-movil.png" width="140" alt="Progreso en móvil"/> |
| **Oferta** | <img src="docs/img/vacante-light.png" width="300" alt="Lector de ofertas: competencias, cobertura con tus historias y años que pide, tema claro"/> | <img src="docs/img/vacante-dark.png" width="300" alt="Oferta, tema oscuro"/> | <img src="docs/img/vacante-movil.png" width="140" alt="Oferta en móvil"/> |
| **Háblame de ti** | <img src="docs/img/presentacion-light.png" width="300" alt="Presentación Háblame de ti con puntuación en vivo, tema claro"/> | <img src="docs/img/presentacion-dark.png" width="300" alt="Háblame de ti, tema oscuro"/> | <img src="docs/img/presentacion-movil.png" width="140" alt="Háblame de ti en móvil"/> |
| **Traductor** | <img src="docs/img/traductor-light.png" width="300" alt="Traductor de experiencia por sector, tema claro"/> | <img src="docs/img/traductor-dark.png" width="300" alt="Traductor, tema oscuro"/> | <img src="docs/img/traductor-movil.png" width="140" alt="Traductor en móvil"/> |
| **Insignias** | <img src="docs/img/insignias-light.png" width="300" alt="Insignias, tema claro"/> | <img src="docs/img/insignias-dark.png" width="300" alt="Insignias, tema oscuro"/> | <img src="docs/img/insignias-movil.png" width="140" alt="Insignias en móvil"/> |
| **Perfil** | <img src="docs/img/perfil-light.png" width="300" alt="Perfil, tema claro"/> | <img src="docs/img/perfil-dark.png" width="300" alt="Perfil, tema oscuro"/> | <img src="docs/img/perfil-movil.png" width="140" alt="Perfil en móvil"/> |
| **Ayuda · Método** | <img src="docs/img/ayuda-light.png" width="300" alt="Centro de ayuda, pestaña Método STAR, tema claro"/> | <img src="docs/img/ayuda-dark.png" width="300" alt="Centro de ayuda, tema oscuro"/> | <img src="docs/img/ayuda-movil.png" width="140" alt="Centro de ayuda en móvil"/> |

Las capturas se regeneran con `python3 docs/capturas.py`.

## El analizador STAR

Local, determinista, sin IA y con reglas explicables. Todas las cifras viven en [`app/src/engine/constants.js`](app/src/engine/constants.js) y la pestaña **Método STAR** de la ayuda se genera a partir de ellas.

| Criterio | Puntos | Regla |
|---|---|---|
| Reparto S/T/A/R | 25 | S 15–20 %, T 10–15 %, **A 50–60 %**, R 15–20 % de las palabras (margen de 7 puntos) |
| Duración | 10 | 150–350 palabras ≈ 1–2,5 min a 140 palabras por minuto |
| «Yo» en la acción | 20 | ≥ 60 % de verbos en primera persona del singular |
| Resultado medible | 20 | Una cifra, un porcentaje, un tiempo o un antes y después |
| Verbos de acción | 10 | ≥ 3 verbos de acción distintos y pocos arranques débiles («estuve», «había») |
| Sin muletillas | 10 | Se tolera una; después resta |
| Aprendizaje | 5 | Cierre con lo aprendido (STAR-L) |

**Datos sensibles:** IP, correos, dominios internos, CVE y nombres que marques como confidenciales restan 10 puntos cada uno (hasta 20) y dejan la historia en *Borrador*. Los umbrales de *Lista* y *Brillante* suben con el nivel del perfil.

```mermaid
flowchart TD
  H[Historia S·T·A·R·L] --> R[Reparto] & D[Duración] & Y[Yo / nosotros] & C[Cifra] & V[Verbos] & M[Muletillas] & L[Aprendizaje]
  H --> S{¿Datos sensibles?}
  R & D & Y & C & V & M & L --> P[Puntuación 0–100]
  S -->|sí| B[Borrador y aviso]
  P --> E{Umbral del nivel}
  E --> E1[Borrador] & E2[Lista] & E3[Brillante]
```

## Arranque rápido

```bash
git clone https://github.com/heindall92/astrolabio.git && cd astrolabio
npm ci                                   # lucide-static y Fontsource (solo para el build)
node app/build.js                        # genera dist/index.html
open dist/index.html                     # o xdg-open: funciona con file:// y sin conexión
```

## Arquitectura

JavaScript sin framework. `app/build.js` concatena los módulos, incrusta fuentes e iconos, calcula la CSP por hashes y escribe **un único HTML autónomo** (`dist/index.html`) más una versión sin `<head>` para incrustar (`dist/artifact/astrolabio.html`).

```mermaid
flowchart LR
  subgraph src[app/src]
    I18N[i18n es/en] --> UI
    CONT[content: competencias, recruiters, preguntas, léxico] --> ENG
    ENG[engine: analyzer, score, sanitize…<br/>puro y sin DOM] --> UI[ui: shell, perfil, forja, ayuda…]
  end
  V[vendor: Geist, Sora, 177 iconos Lucide, logo] --> B
  src --> B[app/build.js]
  B --> D[dist/index.html<br/>CSP por hashes]
  B --> A[dist/artifact/astrolabio.html]
  D --> LS[(localStorage<br/>astrolabio-estado)]
```

## Calidad

| Prueba | Cifra |
|---|---|
| Motor, contenido e i18n (`node --test`) | 241 pruebas |
| Extremo a extremo (Playwright) | 45 flujos |
| Accesibilidad (axe-core, WCAG 2.2 AA) | 4 barridos (claro y oscuro, 1280 y 390 px), 0 infracciones |

```bash
./run_tests.sh   # build + dist al día + motor + e2e + axe; falla si algo falla
```

## Seguridad y privacidad

- Sin servidor, sin cuentas, sin analítica. CSP con `connect-src 'none'`: la app no puede hacer peticiones.
- Todo el texto del usuario entra al DOM como texto, nunca como HTML.
- El JSON importado pasa por `safeParse` y se reconstruye campo a campo con límites.
- Las historias de otra herramienta del ecosistema (sobre `yrd-ecosistema`, tipo `historias`, con otro `app`) se suman con `mergeStories`: nunca sustituyen tus datos ni pisan una historia que ya tengas.
- El CV se lee en el navegador con un lector propio (sin librerías ni red), con límite de 10 MB, de 40 MB descomprimidos y de objetos por PDF: un archivo malicioso no puede bloquear la página. Se guarda su texto, nunca el archivo, y «Borrar esta entrevista» lo quita.
- La grabadora solo abre el micrófono cuando pulsas el botón y lo suelta al terminar o al cambiar de sección. El audio queda en memoria (`media-src blob:`) y nunca se guarda ni se envía.
- «Borrar todo» quita también los borradores y la copia de datos dañados, si la había.
- El texto de una oferta y tu CV del lector de ofertas se quedan en memoria y se borran al cerrar la pestaña, salvo que marques «Recordar esta oferta».
- Detalle en [SECURITY.md](SECURITY.md).

## Lo siguiente

- **1.0 · Lanzamiento con personas reales**, instalable y sin conexión. Después, modo orientador, variantes para Latinoamérica e IA opcional con tu propia clave.

## Historial de versiones

- **0.11.0** · Ensayar como en la entrevista real: grabadora que no sale de la pestaña, plan con fecha y calendario .ics, repaso espaciado de tus cifras, recruiters de sector público e industria, zona para soltar el CV y borradores que no se pierden
- **0.10.0** · Tu marca fuera de la entrevista: kit de LinkedIn, CV de tareas a resultados (fórmula XYZ y fechas), bóveda de seis historias con «úsala para…», plan Field Notes con calendario .ics y candidaturas que van y vuelven con ai-job-search-es
- **0.9.0** · De tu CV al guion en directo: lector de CV en PDF, DOCX y ODT sin red, Baúl de notas, marca personal, preparar entrevista, guion por tipo de pregunta, pregunta salarial en dos tiempos con ronda en la Arena y Ley 3/2023, posibles preguntas y teleprompter
- **0.8.3** · Importar de Blue-Jr: el diálogo cuadra sus cifras y dice cuántas historias se ignoran por ilegibles
- **0.8.2** · Historias de Blue-Jr: los tickets del simulador de SOC llegan como historias STAR y se suman a las tuyas; importar de otra herramienta del ecosistema ya no reemplaza nada
- **0.8.1** · README: novedades de la 0.8 arriba, historial ordenado por versión y comprobación en la CI de que el README está al día
- **0.8.0** · Del filtro a la entrevista: lector de ofertas, viñetas de CV, «Háblame de ti», preguntas difíciles, preguntas para el entrevistador y traductor de experiencia; la app abre siempre en tema claro
- **0.7.4** · `npm test` en Node 22, vista previa con imagen al compartir el enlace y roadmap de crecimiento
- **0.7.3** · Logo: borde fino del bocadillo en el tema oscuro
- **0.7.2** · Logo: la estrella vuelve a verse en todas las copias, también en el móvil
- **0.7.1** · Móvil estrecho: barra superior que cabe con cifras grandes, idioma en «Más» y rejillas sin desbordes
- **0.7.0** · Rutas Soporte IT, Proyectos y Agile, UX/UI, Preventa técnica y Cambio de carrera
- **0.6.0** · Rutas Sistemas y Cloud, Desarrollo, AppSec y DevSecOps, e IA y ML
- **0.5.0** · Analizador en inglés con detección de idioma, entrevista en inglés, chuleta imprimible y ecosistema en «Acerca de»
- **0.4.0** · Juego completo: XP, meta diaria, rachas, seis rangos, 34 insignias (4 secretas), jefe final por ruta y carta de oferta
- **0.3.0** · Arena: cinco recruiters, convicción, repreguntas, informe y modos escrito, voz alta, contrarreloj y sorpresa
- **0.2.0** · Constelación de competencias, banco de 104 preguntas, historias modelo y búsqueda
- **0.1.0** · Cimientos: perfil, Forja, motor STAR, shell completo y ayuda

Detalle en [CHANGELOG.md](CHANGELOG.md) y plan completo en [ROADMAP.md](ROADMAP.md).

## Contribuidores

| | |
|---|---|
| <img src="https://github.com/heindall92.png" width="64" height="64" alt="Avatar de heindall92"/> | **Yoandy Ramírez Delgado** ([@heindall92](https://github.com/heindall92)) · autor y mantenedor |

¿Quieres ayudar? Lee [CONTRIBUTING.md](CONTRIBUTING.md).

## Licencia y aviso de independencia

[GPLv2](LICENSE). Fuentes Geist, Geist Mono y Sora bajo licencia OFL (vía Fontsource); iconos [Lucide](https://lucide.dev) bajo licencia ISC.

> Astrolabio no está afiliado ni respaldado por Amazon ni por ninguna empresa citada. Los nombres de principios y competencias se usan solo como referencia.
