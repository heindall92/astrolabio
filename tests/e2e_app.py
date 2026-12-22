"""Pruebas de extremo a extremo de Astrolabio (Playwright, Chromium).
Ejecuta: python3 tests/e2e_app.py  (antes: node app/build.js)"""
import json
import sys
import pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from helpers import (fresh, PERFIL, SPANISH, check, goto, new_page, no_errors, run, settle, story)  # noqa: E402

BUENA = story('h_buena', 'La alerta de las 3:00',
              'Trabajaba de analista junior en un SOC de un banco mediano durante una guardia nocturna, con un único compañero y más de 200 alertas abiertas en la cola.',
              'Tenía que decidir qué alertas atender primero y si alguna justificaba despertar al responsable de incidentes.',
              'Clasifiqué la cola por criticidad del activo y aislé una alerta de inicio de sesión que el sistema marcaba como falso positivo. Correlacioné los registros del proxy y del directorio y detecté que la misma cuenta había entrado desde dos países en diez minutos. Bloqueé la sesión según el procedimiento, avisé al responsable con un resumen de tres líneas y documenté la cronología mientras él llegaba. Después revisé la regla de detección y propuse un umbral nuevo que tuviera en cuenta los viajes imposibles.',
              'Contuvimos el acceso en 18 minutos, antes de cualquier transferencia, y con la regla nueva los falsos positivos de esa familia bajaron un 35 % el mes siguiente.',
              'La próxima vez documentaría la cronología desde el primer minuto: me habría ahorrado media hora en el informe.', ['presion', 'analisis'])


def state(**kw):
    s = {'version': 1, 'perfil': PERFIL, 'historias': [], 'duelos': [], 'xp': 0, 'racha': 0, 'insignias': [], 'historialXp': {}}
    s.update(kw)
    return s


def t_csp(browser):
    pg = new_page(browser)
    goto(pg)
    csp = pg.get_attribute('meta[http-equiv="Content-Security-Policy"]', 'content')
    for d in ["default-src 'none'", "connect-src 'none'", "script-src 'sha256-", "style-src 'sha256-", 'font-src data:', "base-uri 'none'", "form-action 'none'", "object-src 'none'"]:
        check(d in csp, 'falta en la CSP: ' + d)
    check('media-src blob:' in [d.strip() for d in csp.split(';')], 'el audio solo puede venir de la memoria')
    check("'unsafe-inline'" not in csp and "'unsafe-eval'" not in csp, 'CSP con unsafe-*')
    ok = pg.evaluate("() => { try { fetch('https://example.com').catch(() => {}); return true; } catch { return false; } }")
    pg.wait_for_timeout(200)
    check(any('Content Security Policy' in e or 'connect-src' in e for e in pg.errors) or ok, 'fetch no bloqueado')
    pg.errors.clear()
    pg.requests[:] = [u for u in pg.requests if 'example.com' not in u]
    fonts = pg.evaluate("() => document.fonts.check('16px Geist') && document.fonts.check('16px \"Geist Mono\"')")
    check(fonts, 'fuentes incrustadas no cargadas')
    no_errors(pg, 'csp')


def t_wizard(browser):
    pg = new_page(browser)
    goto(pg)
    check(pg.locator('#wiz-next').is_disabled(), 'Siguiente debería estar desactivado sin rol')
    pg.click('label.choice:has(input[value=grc])')
    pg.click('#wiz-next')
    pg.click('label.choice:has(input[value=sin-experiencia])')
    pg.click('#wiz-next')
    pg.click('label.choice:has(input[value=publica])')
    pg.fill('#wiz-nombre', 'Lucía Pérez')
    pg.click('#wiz-next')
    settle(pg)
    check('Lucía' in pg.inner_text('#vh'), 'saludo con el nombre')
    check(pg.inner_text('#avatar') == 'LP', 'iniciales del avatar')
    check('GRC' in pg.inner_text('#pill-profile'), 'píldora de perfil')
    saved = json.loads(pg.evaluate("localStorage.getItem('astrolabio-estado')"))
    check(saved['perfil'] == {'nombre': 'Lucía Pérez', 'rol': 'grc', 'nivel': 'sin-experiencia', 'empresa': 'publica', 'idioma': 'es'}, 'perfil guardado')
    no_errors(pg, 'wizard')


def t_story_crud(browser):
    pg = new_page(browser, state=state())
    goto(pg, 'forja')
    pg.click('text=Nueva historia >> nth=0')
    pg.wait_for_selector('#f-titulo')
    check(pg.inner_text('#score-total') == '0', 'nota inicial 0')
    pg.fill('#f-titulo', BUENA['titulo'])
    for b in 'star':
        pg.fill('#f-' + b, BUENA[b])
    pg.fill('#f-l', BUENA['l'])
    pg.click('label.check:has(input[value=presion])')
    total = int(pg.inner_text('#score-total'))
    check(total >= 90, f'puntuación en vivo alta ({total})')
    check('Brillante' in pg.inner_text('.panel'), 'estado brillante')
    pg.click('#save-story')
    pg.wait_for_selector('#story-list')
    check(pg.locator('#story-list .card').count() == 1, 'una historia en la lista')
    # Editar: añadir un «nosotros» de más y una IP.
    pg.click('#story-list .card')
    pg.wait_for_selector('#f-a')
    pg.fill('#f-a', BUENA['a'] + ' Accedí al servidor 10.20.30.40.')
    tips = pg.inner_text('#tips')
    check('IP real' in tips, 'aviso de IP')
    check('Borrador' in pg.inner_text('.panel'), 'con dato sensible queda en borrador')
    pg.click('#save-story')
    pg.wait_for_function('() => document.body.dataset.route === "forja"')
    pg.wait_for_selector('#story-list')
    # Recargar: persiste.
    fresh(pg, 'forja')
    pg.wait_for_selector('#story-list')
    check('Borrador' in pg.inner_text('#story-list'), 'persistencia tras recargar')
    # Borrar con confirmación (primero cancelar).
    pg.click('#story-list .card')
    pg.click('#delete-story')
    pg.wait_for_selector('#dlg-confirm[open]')
    pg.keyboard.press('Escape')
    check(pg.locator('#dlg-confirm[open]').count() == 0, 'Escape cierra el diálogo')
    check(pg.evaluate('document.activeElement.id') == 'delete-story', 'el foco vuelve al botón')
    pg.click('#delete-story')
    pg.click('#confirm-ok')
    pg.wait_for_selector('.empty')
    check(json.loads(pg.evaluate("localStorage.getItem('astrolabio-estado')"))['historias'] == [], 'historia borrada')
    no_errors(pg, 'crud')


def t_ensayo(browser):
    pg = new_page(browser, state=state())
    goto(pg, 'forja/nueva')
    check(pg.locator('#ensayo-note').is_hidden(), 'sin aviso en historias reales')
    pg.click('label.check:has(input[value=ensayo])')
    check(pg.locator('#ensayo-note').is_visible(), 'aviso de ensayo visible')
    check('historia real' in pg.inner_text('#ensayo-note'), 'texto del aviso')


def t_corrupt(browser):
    pg = new_page(browser)
    pg.add_init_script("localStorage.setItem('astrolabio-estado', '{roto: sí')")
    goto(pg)
    check(pg.locator('#wiz-next').count() == 1, 'con datos rotos arranca el asistente')
    check(pg.evaluate("localStorage.getItem('astrolabio-estado-corrupto')") == '{roto: sí', 'copia de los datos dañados')
    pg2 = new_page(browser, state={'perfil': PERFIL, 'historias': [{'id': '__proto__'}, {'id': 'h_ok', 'titulo': '<img src=x onerror=alert(1)>', 'a': 'x' * 9000, 'competencias': ['nada', 'presion']}], '__proto__': {'polucion': 1}, 'xp': 'mucho'})
    goto(pg2, 'forja')
    check(pg2.locator('#story-list .card').count() == 1, 'solo la historia válida')
    check(pg2.locator('#story-list img').count() == 0, 'el título se pinta como texto')
    check('<img' in pg2.inner_text('#story-list'), 'texto literal')
    check(pg2.evaluate('({}).polucion === undefined'), 'sin contaminación del prototipo')
    no_errors(pg2, 'corrupt')


def t_shell(browser):
    pg = new_page(browser, state=state(historias=[BUENA]))
    goto(pg)
    # Tema
    pg.click('#theme-btn')
    check(pg.get_attribute('html', 'data-theme') == 'dark' and pg.get_attribute('#theme-btn', 'aria-checked') == 'true', 'tema oscuro')
    durs = pg.evaluate("""() => { const s = getComputedStyle(document.querySelector('.card')); return [s.transitionDuration, document.documentElement.classList.contains('theme-fade')]; }""")
    check(durs[1] and '0.32s' in durs[0], f'fundido de tema único: {durs}')
    # Acento
    pg.click('#accent-btn')
    pg.click('#accent-pop .sw-verde')
    check(pg.get_attribute('html', 'data-accent') == 'verde', 'acento verde')
    pg.keyboard.press('Escape')
    check(pg.locator('#accent-pop').is_hidden(), 'Escape cierra el popover')
    # Idioma
    pg.click('#lang-seg [data-lang=en]')
    check(pg.get_attribute('html', 'lang') == 'en' and pg.inner_text('#nav').startswith('Home'), 'interfaz en inglés')
    pg.click('#lang-seg [data-lang=es]')
    # Ayuda con 6 pestañas
    pg.click('#help-btn')
    check(pg.locator('#dlg-help [role=tab]').count() == 6, 'seis pestañas de ayuda')
    pg.click('#tab-metodo')
    check('50–60 %' in pg.inner_text('#help-panel'), 'Método generado con las constantes')
    pg.keyboard.press('ArrowRight')
    check(pg.get_attribute('#tab-recruiters', 'aria-selected') == 'true', 'flechas entre pestañas')
    pg.keyboard.press('Escape')
    # Búsqueda Ctrl K insensible a acentos
    pg.keyboard.press('Control+k')
    pg.wait_for_selector('#search-input')
    pg.fill('#search-input', 'alerta')
    check(pg.locator('#search-results [role=option]').count() >= 1, 'resultados de búsqueda')
    pg.fill('#search-input', 'presion')
    check('presión' in pg.inner_text('#search-results').lower(), 'búsqueda sin tildes')
    pg.keyboard.press('Escape')
    # Atajos
    pg.keyboard.press('2')
    pg.wait_for_selector('#story-list')
    check('#forja' in pg.url, 'atajo 2 abre la Forja')
    # Lateral plegable
    pg.click('#collapse-btn')
    check(pg.get_attribute('#collapse-btn', 'aria-expanded') == 'false', 'lateral plegado')
    no_errors(pg, 'shell')


def t_mobile(browser):
    pg = new_page(browser, width=390, height=844, state=state(historias=[BUENA]))
    goto(pg)
    check(pg.locator('#side').is_hidden(), 'sin lateral en móvil')
    check(pg.locator('#bnav').is_visible(), 'barra inferior visible')
    check(pg.locator('#bnav a, #bnav button').count() == 5, 'cinco botones abajo')
    pg.click('#more-btn')
    pg.wait_for_selector('#dlg-more[open]')
    more = pg.inner_text('#dlg-more')
    for w in ['Progreso', 'Insignias', 'Perfil', 'Ayuda']:
        check(w in more, 'falta en Más: ' + w)
    check(pg.locator('#dlg-more .swatch').count() == 7, 'los 7 acentos en Más')
    pg.click('#dlg-more .sw-rosa')
    check(pg.get_attribute('html', 'data-accent') == 'rosa', 'acento desde Más')
    pg.keyboard.press('Escape')
    sw = pg.evaluate('document.documentElement.scrollWidth')
    check(sw <= 390, f'sin desbordamiento horizontal ({sw})')
    goto(pg, 'forja/' + BUENA['id'])
    sw = pg.evaluate('document.documentElement.scrollWidth')
    check(sw <= 390, f'editor sin desbordamiento ({sw})')
    no_errors(pg, 'mobile')


def t_export_import(browser):
    pg = new_page(browser, state=state(historias=[BUENA]))
    goto(pg, 'perfil')
    with pg.expect_download() as dl:
        pg.click('text=Exportar mis datos')
    data = json.loads(pathlib.Path(dl.value.path()).read_text(encoding='utf-8'))
    check(data['formato'] == 'yrd-ecosistema' and data['tipo'] == 'historias' and data['datos']['historias'][0]['id'] == 'h_buena', 'sobre yrd-ecosistema')
    data['datos']['historias'].append(dict(BUENA, id='h_dos', titulo='Segunda'))
    tmp = pathlib.Path('/tmp/astrolabio-import.json')
    tmp.write_text(json.dumps(data), encoding='utf-8')
    pg.set_input_files('#import-file', str(tmp))
    pg.wait_for_selector('#dlg-confirm[open]')
    pg.click('#confirm-ok')
    pg.wait_for_function('() => document.body.dataset.route === "inicio"')
    goto(pg, 'forja')
    check(pg.locator('#story-list .card').count() == 2, 'importadas dos historias')
    pg.click('#account-btn') if pg.locator('#account-btn').is_visible() else None
    pg.keyboard.press('Escape')
    goto(pg, 'perfil')
    pg.click('#wipe-btn')
    pg.click('#confirm-ok')
    pg.wait_for_selector('#wiz-next')
    no_errors(pg, 'export')


def t_english(browser):
    en_story = story('h_en', 'The night alert', 'I was on a night shift in a bank SOC.', 'I had to triage the queue.', 'I triaged, isolated and blocked the session.', 'Contained in 18 minutes.')
    pg = new_page(browser, state=state(historias=[en_story]), lang='en')
    for route in ['inicio', 'forja', 'forja/h_en', 'forja/nueva', 'perfil', 'privacidad', 'constelacion', 'arena', 'progreso', 'insignias', 'vacante', 'presentacion', 'traductor']:
        goto(pg, route)
        if route == 'vacante':
            pg.click('#vac-ejemplo')
            settle(pg)
        txt = pg.inner_text('body')
        m = SPANISH.search(txt)
        check(not m, f'resto en español en #{route}: «{m.group(0) if m else ""}» … {txt[max(0, (m.start() if m else 0) - 60):(m.end() if m else 0) + 40]!r}')
    pg.click('#help-btn')
    for tab in ['guia', 'metodo', 'recruiters', 'atajos', 'glosario', 'acerca']:
        pg.click('#tab-' + tab)
        txt = pg.inner_text('#help-panel')
        m = SPANISH.search(txt.replace('Ramírez', ''))
        check(not m, f'resto en español en ayuda/{tab}: {m.group(0) if m else ""} … {txt[max(0, (m.start() if m else 0) - 60):(m.end() if m else 0) + 40]!r}')
    no_errors(pg, 'english')


def t_reduced(browser):
    pg = new_page(browser, state=state(historias=[BUENA]), reduced=True)
    goto(pg)
    pg.click('#theme-btn')
    check(not pg.evaluate("document.documentElement.classList.contains('theme-fade')"), 'sin fundido de tema con movimiento reducido')
    no_errors(pg, 'reduced')


def t_constelacion(browser):
    pg = new_page(browser, state=state(historias=[BUENA, dict(BUENA, id='h_dos', titulo='Otra', competencias=['presion'])]))
    goto(pg, 'constelacion')
    check(pg.locator('.sky .star').count() == 3, 'tres estrellas (dos en presión y una en análisis)')
    check(pg.locator('.sky .zone.empty').count() == 10, 'diez constelaciones vacías')
    check('Te faltan' in pg.get_attribute('.sky', 'aria-label'), 'aria-label resumen')
    check(pg.locator('table tbody tr').count() == 12, 'lista equivalente con 12 competencias')
    pg.focus('.sky .star[tabindex="0"]')
    first = pg.evaluate('document.activeElement.dataset.id')
    pg.keyboard.press('ArrowRight')
    second = pg.evaluate('document.activeElement.dataset.id')
    check(first and second and pg.locator('#star-tip').is_visible(), 'flechas entre estrellas y ficha visible')
    pg.keyboard.press('Enter')
    pg.wait_for_selector('#f-titulo')
    check('#forja/' in pg.url, 'Enter abre la historia')
    goto(pg, 'constelacion')
    pg.click('#contenido .card button:has-text("Escribir una historia") >> nth=0')
    pg.wait_for_selector('#f-titulo')
    check(pg.locator('#story-form input[type=checkbox]:checked').count() == 1, 'nueva historia con la competencia que falta')
    box = pg.evaluate("[...document.querySelectorAll('.sky .star .hit')].map(r => r.getBoundingClientRect().width)")
    no_errors(pg, 'constelacion')


def t_contenido(browser):
    pg = new_page(browser, state=state())
    goto(pg, 'forja')
    check(pg.locator('#modelos .card').count() == 3, 'tres historias modelo de la ruta')
    n = int(pg.inner_text('#banco p.small').split()[0])
    check(n >= 25, f'banco con al menos 25 preguntas ({n})')
    pg.select_option('#banco-filtro', 'presion')
    m = int(pg.inner_text('#banco p.small').split()[0])
    check(0 < m < n, 'filtro por competencia')
    pg.click('#modelos .card button >> nth=0')
    pg.wait_for_selector('#f-titulo')
    check(pg.locator('#ensayo-note').is_visible(), 'el modelo se practica como ensayo')
    check(int(pg.inner_text('#score-total')) >= 85, 'el modelo puntúa alto')
    goto(pg, 'forja')
    pg.click('#banco li button >> nth=0')
    pg.wait_for_selector('#pregunta-guia')
    # Búsqueda sin tildes sobre preguntas y glosario
    pg.keyboard.press('Control+k')
    pg.fill('#search-input', 'guardia nocturna')
    pg.fill('#search-input', 'falso positivo')
    txt = pg.inner_text('#search-results').lower()
    check('pregunta' in txt and 'glosario' in txt, 'preguntas y glosario en la búsqueda')
    pg.fill('#search-input', 'estacionalidad')
    check(pg.locator('#search-results [role=option]').count() >= 1, 'glosario de otra ruta')
    pg.fill('#search-input', 'CONVICCION')
    check(pg.locator('#search-results [role=option]').count() >= 1, 'insensible a mayúsculas y tildes')
    pg.keyboard.press('Escape')
    no_errors(pg, 'contenido')


def t_arena(browser):
    pg = new_page(browser, state=state(historias=[BUENA]))
    goto(pg, 'arena')
    check(pg.locator('.rec-card').count() == 7, 'siete recruiters')
    check(pg.is_checked('input[name=historia][value=h_buena]'), 'recomienda la historia que encaja')
    # Duelo ganado con Rita en modo escrito
    pg.check('input[name=recruiter][value=rita]', force=True)
    pg.check('input[name=modo][value=escrito]')
    pg.click('#arena-start')
    pg.wait_for_selector('#arena-answer')
    check(pg.input_value('#a-a').startswith('Clasifiqué'), 'la historia elegida rellena la respuesta')
    pg.click('#arena-send')
    pg.wait_for_selector('#arena-follow')
    check('+' in pg.inner_text('#arena-delta'), 'la convicción sube con una buena historia')
    check(int(pg.get_attribute('[role=meter]', 'aria-valuenow')) > 50, 'medidor de convicción')
    pg.fill('#arena-follow', 'La decisión más difícil fue bloquear la sesión sin confirmación; lo hice porque el riesgo era alto.')
    pg.keyboard.press('Control+Enter')
    pg.wait_for_selector('#arena-veredicto')
    check('Superado' in pg.inner_text('#arena-veredicto'), 'duelo ganado')
    check(pg.locator('#arena-rondas tbody tr').count() == 2, 'una ronda inicial y una repregunta')
    # Al ganar, el recruiter pasa a las condiciones: ronda salarial en dos tiempos.
    check('Hablemos de condiciones' in pg.inner_text('#ronda-arena'), 'la ronda salarial cierra el duelo ganado')
    pg.fill('#ronda-arena-txt', 'Prefiero centrarme en el puesto.')
    pg.click('#ronda-arena-enviar')
    check(pg.locator('#ronda-arena-sigue').count() == 1, 'sin cifra, el recruiter insiste')
    pg.click('#ronda-arena-sigue')
    check('¿Y una cifra concreta?' in pg.inner_text('#ronda-arena-q'), 'la repregunta salarial')
    check(pg.evaluate('document.activeElement.id') == 'ronda-arena-txt', 'el foco vuelve a la respuesta')
    saved = pg.evaluate("() => JSON.parse(localStorage.getItem('astrolabio-estado')).duelos")
    check(len(saved) == 1 and saved[0]['superado'] is True and saved[0]['recruiter'] == 'rita', 'duelo guardado')
    # Duelo perdido contra el Panel de Banca, desde cero, con Alt N
    pg.keyboard.press('Alt+n')
    pg.wait_for_selector('#arena-form')
    pg.check('input[name=recruiter][value=banca]', force=True)
    pg.check('input[name=historia][value=""]')
    pg.click('#arena-start')
    pg.fill('#a-s', 'Estaba en el SOC.')
    pg.fill('#a-a', 'Básicamente nosotros miramos cosas.')
    pg.click('#arena-send')
    for _ in range(4):
        pg.wait_for_selector('#arena-veredicto, #arena-follow')
        if pg.locator('#arena-veredicto').count():
            break
        pg.fill('#arena-follow', 'Pues no sé, lo normal.')
        pg.click('#arena-send')
    pg.wait_for_selector('#arena-veredicto')
    check('No superado' in pg.inner_text('#arena-veredicto'), 'duelo perdido')
    check(pg.locator('#arena-save').count() == 1, 'ofrece guardar la respuesta como historia')
    pg.click('#arena-save')
    pg.wait_for_function('() => document.body.dataset.route === "forja/nueva"')
    check(pg.input_value('#f-s') == 'Estaba en el SOC.', 'la respuesta pasa a la Forja')
    goto(pg, 'arena')
    check(pg.locator('#arena-hist li').count() == 2, 'historial de duelos')
    no_errors(pg, 'arena')


def t_arena_modos(browser):
    pg = new_page(browser, state=state(historias=[BUENA]))
    pg.clock.install()
    goto(pg, 'arena')
    # Alt R: pregunta al azar
    before = pg.input_value('#arena-q')
    for _ in range(6):
        pg.keyboard.press('Alt+r')
        if pg.input_value('#arena-q') != before:
            break
    check(pg.input_value('#arena-q') != before, 'Alt R cambia la pregunta')
    # Contrarreloj: el tiempo agotado responde solo y penaliza
    pg.check('input[name=recruiter][value=manager]', force=True)
    pg.check('input[name=modo][value=contrarreloj]')
    pg.click('#arena-start')
    pg.wait_for_selector('#arena-timer')
    pg.clock.run_for(91000)
    pg.wait_for_selector('#arena-delta')
    pg.click('#arena-quit')
    # Parar el reloj
    pg.click('#arena-start')
    pg.click('#arena-stop-timer')
    check(pg.locator('#arena-timer').count() == 0, 'el reloj se puede parar')
    pg.click('#arena-quit')
    # En voz alta con autoevaluación
    pg.check('input[name=modo][value=voz]')
    pg.click('#arena-start')
    for box in pg.locator('input[name=marca]').all():
        box.check()
    pg.click('#arena-send')
    pg.wait_for_selector('#arena-delta')
    check('+' in pg.inner_text('#arena-delta'), 'autoevaluación completa suma convicción')
    pg.click('#arena-quit')
    # Sorpresa
    pg.check('input[name=modo][value=sorpresa]')
    pg.click('#arena-start')
    pg.wait_for_selector('#arena-answer')
    # La búsqueda lleva a la pregunta en la Arena
    pg.click('#arena-quit')
    goto(pg, 'arena/pregunta/blue-07')
    check(pg.input_value('#arena-q') == 'blue-07', 'enlace directo a una pregunta')
    no_errors(pg, 'modos')



def t_juego(browser):
    pg = new_page(browser, state=state(xp=140, racha=5, ultimoDia='2020-01-01'))
    goto(pg)
    check(pg.inner_text('#stat-racha').strip() == '0', 'la racha caducada se muestra a 0')
    goto(pg, 'forja/nueva')
    pg.fill('#f-titulo', BUENA['titulo'])
    for b in 'star':
        pg.fill('#f-' + b, BUENA[b])
    pg.fill('#f-l', BUENA['l'])
    pg.click('#save-story')
    pg.wait_for_selector('.celebra', state='attached')
    st = pg.evaluate("() => JSON.parse(localStorage.getItem('astrolabio-estado'))")
    check(st['xp'] >= 140 + 10 + 25, 'XP por historia nueva y por estado')
    check(st['racha'] == 1, 'racha empieza en 1')
    check('primera-historia' in st['insignias'] and 'primera-estrella' in st['insignias'], 'insignias conseguidas')
    check(len(st['historialMedia']) == 1, 'nota media guardada por día')
    check('Preseleccionado' in pg.inner_text('#toasts'), 'aviso de rango nuevo')
    goto(pg, 'progreso')
    check('Preseleccionado' in pg.inner_text('#prog-rango'), 'rango en Progreso')
    check(pg.locator('svg.chart').count() == 2, 'gráficos de XP y nota media')
    pg.click('#tabla-xp >> xpath=.. >> summary')
    check(pg.locator('#tabla-xp tbody tr').count() == 14, 'tabla equivalente de 14 días')
    goto(pg, 'insignias')
    check(pg.locator('.badge.got').count() >= 2, 'insignias en oro')
    ganadas = pg.evaluate("() => JSON.parse(localStorage.getItem('astrolabio-estado')).insignias")
    secretas = len([i for i in ganadas if i in ('madrugador', 'hosteleria', 'remontada', 'por-los-pelos')])
    check(pg.locator('.badge.secret').count() == 4 - secretas, 'secretas ocultas hasta conseguirlas')
    check('Insignia secreta' in pg.inner_text('#badges'), 'las secretas no se revelan')
    pg.click('#help-btn')
    pg.click('#tab-metodo')
    check(pg.locator('#ayuda-juego').count() == 1, 'reglas del juego en la ayuda')
    check('+150' in pg.inner_text('#dlg-help'), 'XP de la ayuda desde las constantes')
    pg.keyboard.press('Escape')
    no_errors(pg, 'juego')


def t_jefe(browser):
    d = lambda r, ok=True, ruta='blue': {'fecha': '2026-10-20', 'recruiter': r, 'ruta': ruta, 'conviccion': 80, 'superado': ok, 'modo': 'escrito'}
    pg = new_page(browser, state=state(historias=[BUENA], duelos=[d('rita')]))
    goto(pg, 'arena')
    check(pg.is_disabled('input[name=recruiter][value=subeliston]'), 'el jefe empieza bloqueado')
    check(pg.locator('#jefe-lock').count() == 1, 'explica cómo desbloquearlo')
    goto(pg, 'oferta/blue')
    check(pg.locator('#oferta').count() == 0, 'sin carta antes de vencer al jefe')
    pg.evaluate("""() => { const s = JSON.parse(localStorage.getItem('astrolabio-estado'));
        s.duelos.push({fecha: '2026-10-20', recruiter: 'manager', ruta: 'blue', conviccion: 75, superado: true, modo: 'escrito'});
        localStorage.setItem('astrolabio-estado', JSON.stringify(s)); }""")
    fresh(pg, 'arena')
    check(not pg.is_disabled('input[name=recruiter][value=subeliston]'), 'el jefe se desbloquea')
    pg.evaluate("""() => { const s = JSON.parse(localStorage.getItem('astrolabio-estado'));
        s.duelos.push({fecha: '2026-10-21', recruiter: 'subeliston', ruta: 'blue', conviccion: 77, superado: true, modo: 'escrito'});
        localStorage.setItem('astrolabio-estado', JSON.stringify(s)); }""")
    fresh(pg, 'oferta/blue')
    txt = pg.inner_text('#oferta')
    check('no es una oferta real' in txt.lower() and 'Ana' in txt and '77' in txt, 'carta de oferta marcada como juego')
    check(pg.locator('#oferta-print').count() == 1, 'botón de PDF')
    pg.emulate_media(media='print')
    check(not pg.is_visible('.topbar') and pg.is_visible('#oferta') and not pg.is_visible('#oferta-print'), 'impresión solo de la carta')
    pg.emulate_media(media='screen')
    goto(pg, 'oferta/red')
    check(pg.locator('#oferta').count() == 0, 'la carta es por ruta')
    goto(pg, 'progreso')
    check(pg.locator('#ofertas a').count() == 1, 'enlace a la carta desde Progreso')
    no_errors(pg, 'jefe')



BUENA_EN = story('h_en', 'The access review nobody wanted',
                 'At an insurance company we were preparing the annual audit, and the sales department refused to run the quarterly access review because it took them a whole afternoon.',
                 'I was responsible for getting the control applied before the audit, within six weeks.',
                 'I analysed the permissions of the department and found 40 administrator accounts that nobody used. I scripted a report that pre-filled the review, so managers only had to confirm or reject each line. I met the sales director, showed him the risk with two real examples and agreed a fifteen-minute slot each quarter. I documented the procedure, trained two team leads and scheduled reminders in their calendars.',
                 'The review went from 6 hours to 25 minutes per quarter, we removed 40 unused accounts and the audit closed that control with no findings.',
                 'I learned that a control is accepted faster when it is designed around the time of the people who have to apply it.', ['analisis', 'conflictos'])


def t_ingles_chuleta(browser):
    pg = new_page(browser, state=state(historias=[BUENA, BUENA_EN]))
    goto(pg, 'forja')
    check(pg.locator('.story-card, #story-list > *').count() == 2, 'dos historias')
    # La historia en inglés se puntúa con el analizador inglés aunque el perfil sea español
    goto(pg, 'forja/h_en')
    check(int(pg.inner_text('#score-total')) >= 60, 'analizador inglés por detección de idioma')
    # Entrevista en inglés en la Arena
    goto(pg, 'arena')
    pg.check('#arena-en')
    check(pg.get_attribute('#arena-lemon', 'href') == 'https://heindall92.github.io/lemonbyte/', 'enlace a LemonByte')
    pg.check('input[name=historia][value=h_en]')
    pg.click('#arena-start')
    pg.wait_for_selector('#arena-answer')
    q = pg.inner_text('#arena-pregunta span[lang=en]')
    check(not SPANISH.search(q), 'pregunta en inglés: ' + q)
    check(pg.get_attribute('#arena-say', 'lang') == 'en', 'recruiter marcado como inglés')
    pg.click('#arena-send')
    pg.wait_for_selector('#arena-follow, #arena-veredicto')
    if pg.locator('#arena-follow').count():
        check(not SPANISH.search(pg.inner_text('#arena-pregunta span[lang=en]')), 'repregunta en inglés')
    # Chuleta imprimible
    goto(pg, 'forja')
    pg.click('#chuleta-link')
    pg.wait_for_selector('#chuleta')
    check(pg.locator('.cheat-card').count() == 2, 'chuleta con las historias listas')
    check(pg.is_enabled('#chuleta-print'), 'botón de imprimir')
    pg.emulate_media(media='print')
    check(pg.is_visible('#chuleta') and not pg.is_visible('.topbar') and not pg.is_visible('#chuleta-print'), 'impresión solo de la chuleta')
    pg.emulate_media(media='screen')
    # Acerca de: ecosistema con enlaces comprobados o marcados como pendientes
    pg.click('#help-btn')
    pg.click('#tab-acerca')
    items = pg.locator('#ecosistema > li')
    check(items.count() == 9, 'ecosistema completo')
    for i in range(items.count()):
        li = items.nth(i)
        main = li.locator('a').first
        has_web = main.count() and 'github.io' in (main.get_attribute('href') or '')
        check(has_web or 'pendiente' in li.inner_text().lower(), 'enlace o marca de pendiente: ' + li.inner_text())
    pg.keyboard.press('Escape')
    no_errors(pg, 'ingles')


def t_chuleta_vacia(browser):
    pg = new_page(browser, state=state())
    goto(pg, 'chuleta')
    check(pg.locator('#chuleta-vacia').count() == 1 and pg.is_disabled('#chuleta-print'), 'chuleta vacía')
    no_errors(pg, 'chuleta vacía')



def t_rutas_nuevas(browser):
    for rol, q in (('cloud', 'certificado'), ('dev', 'revisión de código'), ('appsec', 'vulnerabilidad'), ('ia', 'modelo'),
                   ('soporte', 'usuario'), ('pm', 'proyecto'), ('ux', 'diseño'), ('preventa', 'cliente'), ('cambio', 'trabajo anterior')):
        pg = new_page(browser, state=state(perfil=dict(PERFIL, rol=rol)))
        goto(pg, 'forja')
        check(pg.locator('#banco li').count() >= 26, rol + ': banco de preguntas')
        check(q in pg.inner_text('#banco').lower(), rol + ': preguntas propias de la ruta')
        check(pg.locator('#modelos .story-card, #modelos > *').count() >= 1, rol + ': historias modelo')
        goto(pg, 'arena')
        check(pg.locator('#arena-q optgroup').first.get_attribute('label') == pg.evaluate("() => document.querySelector('#pill-profile b').textContent"), rol + ': preguntas de la ruta en la Arena')
        no_errors(pg, rol)
        pg.context.close()
    pg = new_page(browser)
    goto(pg)
    check(pg.locator('label.choice:has(input[name=rol])').count() == 13, 'el asistente ofrece las trece rutas')
    pg.click('label.choice:has(input[value=ia])')
    no_errors(pg, 'asistente')
def t_mobile_estrecho(browser):
    """Con cifras grandes (racha 128, 12 340 XP) nada se sale ni se aplasta en móviles de 320, 360 y 390 px."""
    st = state(historias=[BUENA], xp=12340, racha=128)
    for w in (320, 360, 390):
        pg = new_page(browser, width=w, height=760, state=st)
        for route in ['', 'forja', 'forja/' + BUENA['id'], 'constelacion', 'arena', 'perfil', 'progreso', 'insignias', 'vacante', 'presentacion', 'traductor']:
            goto(pg, route)
            r = pg.evaluate("""(() => { const tb = document.getElementById('topbar').getBoundingClientRect();
              const fuera = [...document.querySelectorAll('#topbar > *')].filter(e => e.offsetParent)
                .filter(e => { const x = e.getBoundingClientRect(); return x.right > tb.right + .5 || x.left < tb.left - .5; }).map(e => e.id || e.className);
              const s = document.getElementById('search-btn').getBoundingClientRect();
              return { sw: document.documentElement.scrollWidth, fuera, buscar: [Math.round(s.width), Math.round(s.height)] }; })()""")
            check(r['sw'] <= w, f'{w}px #{route or "inicio"}: desbordamiento horizontal ({r["sw"]})')
            check(not r['fuera'], f'{w}px #{route or "inicio"}: controles fuera de la barra {r["fuera"]}')
            check(r['buscar'] == [38, 38], f'{w}px: el botón de búsqueda está deformado {r["buscar"]}')
        check(pg.locator('#lang-seg').is_hidden(), 'en móvil el idioma va en «Más», no en la barra')
        pg.context.close()
    pg = new_page(browser, width=390, height=760, state=st)
    goto(pg)
    pg.click('#more-btn')
    pg.wait_for_selector('#dlg-more[open]')
    pg.click('[data-lang-m="en"]')
    check(pg.evaluate('document.documentElement.lang') == 'en', 'idioma desde «Más»')
    check(pg.get_attribute('[data-lang-m="en"]', 'aria-pressed') == 'true' and pg.evaluate('document.activeElement.dataset.langM') == 'en', 'el botón pulsado queda marcado y con el foco')
    check(pg.locator('#dlg-more[open]').count() == 1, 'el menú sigue abierto tras cambiar de idioma')
    no_errors(pg, 'mobile estrecho')


def gold_ratio(pg, selector):
    """Fracción de píxeles dorados (estrella) en la captura real del logo."""
    import base64
    b64 = base64.b64encode(pg.locator(selector).first.screenshot(animations='disabled')).decode()
    return pg.evaluate("""async b64 => {
        const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
        const x = c.getContext('2d'); x.drawImage(img, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data; let g = 0;
        for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] > 150 && d[i + 2] < 170) g++;
        return g / (d.length / 4); }""", b64)


def t_logo(browser):
    """La estrella dorada del logo se ve en todas sus copias (asistente, lateral, Acerca de, carta), claro y oscuro, escritorio y móvil."""
    for theme in ('light', 'dark'):
        for w in (1280, 390):
            pg = new_page(browser, width=w, height=860, theme=theme)
            goto(pg)
            ids = pg.evaluate("() => [...document.querySelectorAll('[id]')].map(e => e.id)")
            check(len(ids) == len(set(ids)), 'ids repetidos: %s' % sorted({i for i in ids if ids.count(i) > 1}))
            trazos = pg.evaluate("() => [...document.querySelectorAll('svg .am-b')].map(p => getComputedStyle(p).stroke)")
            check(len(trazos) >= 1 and all((t != 'none') == (theme == 'dark') for t in trazos),
                  'borde del bocadillo solo en oscuro (%s): %s' % (theme, trazos))
            r = gold_ratio(pg, '#vh .hero-mark, main .hero-mark')
            check(r > 0.03, 'estrella visible en el asistente (%s, %d px): %.3f' % (theme, w, r))
            if w == 1280:
                r = gold_ratio(pg, '.brand svg')
                check(r > 0.03, 'estrella visible en el lateral (%s): %.3f' % (theme, r))
            pg.click('#help-btn')
            pg.click('#tab-acerca')
            pg.wait_for_timeout(400)
            if pg.locator('dialog .hero-mark, [role=dialog] .hero-mark').count():
                r = gold_ratio(pg, 'dialog .hero-mark, [role=dialog] .hero-mark')
                check(r > 0.03, 'estrella visible en Acerca de (%s, %d px): %.3f' % (theme, w, r))
            no_errors(pg, 'logo')


def t_tema_claro(browser):
    """Sin elección guardada, Astrolabio abre siempre en claro, aunque el sistema esté en oscuro."""
    ctx = browser.new_context(viewport={'width': 1280, 'height': 860}, color_scheme='dark')
    pg = ctx.new_page()
    pg.errors = []
    pg.on('pageerror', lambda e: pg.errors.append(str(e)))
    pg.add_init_script('(() => { try { if (!localStorage.getItem("__seed")) { localStorage.setItem("astrolabio-estado", %s); localStorage.setItem("__seed", "1"); } } catch (e) {} })()' % json.dumps(json.dumps(state())))
    goto(pg)
    check(pg.evaluate('document.documentElement.dataset.theme') == 'light', 'con el sistema en oscuro debe abrir en claro')
    check(pg.evaluate('getComputedStyle(document.body).backgroundColor') == 'rgb(243, 245, 247)', 'fondo claro')
    pg.click('#theme-btn')
    check(pg.evaluate('document.documentElement.dataset.theme') == 'dark', 'el interruptor cambia a oscuro')
    fresh(pg)
    check(pg.evaluate('document.documentElement.dataset.theme') == 'dark', 'el oscuro elegido se recuerda')
    pg.click('#theme-btn')
    fresh(pg)
    check(pg.evaluate('document.documentElement.dataset.theme') == 'light', 'y el claro elegido también')
    check(not pg.errors, 'errores: %s' % pg.errors)
    ctx.close()


PITCH = ('Actualmente estoy terminando un máster en ciberseguridad y practico cada semana en laboratorios de análisis de alertas, donde he resuelto más de 40 casos. '
         'Antes trabajé ocho años en hostelería: coordiné un equipo de seis personas en temporada alta, formé a la gente nueva y aprendí a mantener la calma con el local lleno y los clientes esperando. '
         'Esa experiencia me dio una forma de trabajar que ahora aplico en seguridad: priorizar rápido, comunicar con claridad y no perder el detalle cuando hay presión. '
         'En el máster monté un pequeño SOC con Wazuh, escribí reglas de detección y documenté cada incidente como si fuera para un cliente real, con su cronología, las evidencias y las recomendaciones para que no se repitiera. '
         'También preparé una guía de respuesta para ataques de phishing que usaron mis compañeros de promoción. '
         'Busco este puesto porque quiero aportar esa calma y esa forma de trabajar a vuestro equipo de monitorización, y seguir aprendiendo de personas con más experiencia que yo en un entorno real.')


def t_oferta_presentacion(browser):
    """0.8: lector de ofertas, viñetas de CV, «Háblame de ti», preguntas difíciles y traductor, sin red."""
    pg = new_page(browser, state=state(historias=[BUENA]))
    goto(pg, 'vacante')
    pg.click('#vac-analizar')
    check(pg.locator('#vac-res li').count() == 0, 'sin texto no analiza')
    pg.click('#vac-ejemplo')
    settle(pg)
    check(pg.evaluate('document.activeElement.id') == 'vac-res-h', 'el foco va al resultado')
    comps = pg.locator('#vac-comp > li')
    check(comps.count() >= 6, 'competencias detectadas: %d' % comps.count())
    check(pg.locator('#vac-comp > li[data-comp="presion"][data-cov="cubierta"]').count() == 1, 'presión cubierta por la historia')
    check(pg.locator('#vac-comp > li[data-cov="sin"]').count() >= 3, 'competencias sin historia')
    check(pg.locator('#vac-junior').is_visible(), 'aviso de años para un puesto junior')
    check('Splunk' in pg.inner_text('#vac-tec') and 'MITRE ATT&CK' in pg.inner_text('#vac-tec'), 'tecnologías')
    check(pg.locator('#vac-preguntas > li').count() == 5, 'cinco preguntas probables')
    check(pg.locator('#vac-vinetas .cv-card').count() == 1, 'viñetas de la historia que cubre la oferta')
    check(pg.locator('#vac-vinetas .bullets li').count() == 3, 'dos acciones y un resultado')
    pg.fill('#vac-cv', 'Analista junior con Splunk, Linux y redes. Trabajo en equipo. eJPT.')
    pg.click('#vac-comparar')
    check('Splunk' in pg.inner_text('#vac-presentes') and 'QRadar' in pg.inner_text('#vac-faltan'), 'palabras clave del CV')
    # Sin «Recordar», la oferta no se guarda.
    check(pg.evaluate('JSON.parse(localStorage.getItem("astrolabio-estado")).vacante') is None, 'la oferta no se guarda sin pedirlo')
    fresh(pg, 'vacante')
    check(pg.input_value('#vac-texto') == '', 'sin recordar, al volver a abrir no queda la oferta')
    pg.click('#vac-ejemplo')
    pg.check('#vac-recordar')
    fresh(pg, 'vacante')
    check('Analista SOC' in pg.input_value('#vac-texto') and pg.locator('#vac-comp > li').count() >= 6, 'oferta recordada y analizada al volver')
    pg.uncheck('#vac-recordar')
    check(pg.evaluate('JSON.parse(localStorage.getItem("astrolabio-estado")).vacante') is None, 'al desmarcar se borra')
    pg.locator('#vac-comp > li[data-cov="sin"] button').first.click()
    pg.wait_for_function('() => document.body.dataset.route === "forja/nueva"')
    check(pg.locator('#story-form input[type=checkbox]:checked').count() == 1, 'escribir historia precarga la competencia')
    # «Háblame de ti»
    goto(pg, 'presentacion')
    pg.fill('#pres-texto', 'Actualmente soy técnico. Antes estudié.')
    check(int(pg.inner_text('#pres-total')) <= 50, 'una presentación muy corta no pasa del tope')
    pg.fill('#pres-texto', PITCH)
    check(pg.inner_text('#pres-total') == '100', 'presentación completa: %s' % pg.inner_text('#pres-total'))
    pg.click('#pres-guardar')
    fresh(pg, 'presentacion')
    check(pg.input_value('#pres-texto') == PITCH, 'la presentación se guarda')
    check(pg.locator('#dificiles .qlist > li').count() >= 9, 'preguntas difíciles')
    check(pg.locator('#preguntas-tu .qlist > li').count() >= 10, 'preguntas para el entrevistador')
    pg.locator('#dificiles details').first.click()
    # Traductor
    pg.click('#ir-traductor')
    pg.wait_for_function('() => document.body.dataset.route === "traductor"')
    check(pg.locator('#trad-sectores label.choice').count() == 6, 'seis sectores')
    pg.click('label.choice:has(input[value=sanidad])')
    check('Sanidad' in pg.inner_text('#trad-h'), 'cambia de sector')
    pg.locator('#trad-lista button').first.click()
    pg.wait_for_function('() => document.body.dataset.route === "forja/nueva"')
    check('urgencia' in pg.input_value('#f-s'), 'la situación se precarga en la historia')
    no_errors(pg, 'oferta y presentación')


def t_import_blue_jr(browser):
    """Historias de Blue-Jr (otra herramienta del ecosistema): se suman a las tuyas y no se pierde nada."""
    pg = new_page(browser, state=state(historias=[BUENA], xp=120, racha=3))
    goto(pg, 'perfil')
    ejemplo = pathlib.Path(__file__).parent / 'fixtures' / 'historias-blue-jr.json'
    pg.set_input_files('#import-file', str(ejemplo))
    pg.wait_for_selector('#dlg-confirm[open]')
    cuerpo = pg.inner_text('#dlg-confirm')
    check('Blue-Jr' in cuerpo and 'se suman a las tuyas: 2.' in cuerpo, f'el diálogo dice de dónde vienen y cuántas son nuevas: {cuerpo}')
    check('reemplaz' not in cuerpo.lower(), 'no habla de reemplazar')
    pg.click('#confirm-ok')
    pg.wait_for_function('() => document.body.dataset.route === "forja"')
    check(pg.locator('#story-list .card').count() == 3, 'tu historia y las dos de Blue-Jr')
    st = pg.evaluate("JSON.parse(localStorage.getItem('astrolabio-estado'))")
    check([h['id'] for h in st['historias']] == ['h_buena', 'bluejr-t1-01', 'bluejr-t1-02'], 'orden: las tuyas primero')
    check(st['xp'] == 120 and st['racha'] == 3 and st['perfil']['rol'] == PERFIL['rol'], 'XP, racha y perfil intactos')
    # Importar otra vez no duplica ni pisa.
    goto(pg, 'perfil')
    pg.set_input_files('#import-file', str(ejemplo))
    pg.wait_for_function("() => document.querySelector('#toasts').innerText.includes('Ya tenías todas esas historias')")
    check(not pg.locator('#dlg-confirm[open]').count(), 'sin diálogo si no hay nada nuevo')
    st = pg.evaluate("JSON.parse(localStorage.getItem('astrolabio-estado'))")
    check(len(st['historias']) == 3, 'sin duplicados')
    # Un archivo con una historia ilegible: las cifras del diálogo cuadran y se dice cuántas se ignoran.
    datos = json.loads(ejemplo.read_text(encoding='utf-8'))
    datos['datos']['historias'] = [dict(datos['datos']['historias'][0], id='bluejr-otra'), {'id': 'no vale', 'titulo': 'x'}]
    tmp = pathlib.Path('/tmp/astrolabio-blue-jr-mixto.json')
    tmp.write_text(json.dumps(datos), encoding='utf-8')
    pg.set_input_files('#import-file', str(tmp))
    pg.wait_for_selector('#dlg-confirm[open]')
    cuerpo = pg.inner_text('#dlg-confirm')
    check('se suman a las tuyas: 1.' in cuerpo and 'se quedan como están: 0.' in cuerpo and 'no caben: 1.' in cuerpo, f'cifras que cuadran: {cuerpo}')
    pg.keyboard.press('Escape')
    # La historia de Blue-Jr se abre en la Forja con sus cinco bloques y se puntúa.
    goto(pg, 'forja/bluejr-t1-01')
    campos = pg.evaluate("[...document.querySelectorAll('main textarea, main input')].map(e => e.value).join(' ')")
    check('simulador de SOC' in campos and 'Contuve porque' in campos, 'la Forja abre la historia con la situación y tu defensa')
    no_errors(pg, 'import blue-jr')


TESTS = [
    ('logo con la estrella visible', t_logo),
    ('abre siempre en claro aunque el sistema esté en oscuro', t_tema_claro),
    ('CSP, fuentes y cero red', t_csp),
    ('asistente de perfil en 3 pasos', t_wizard),
    ('crear, puntuar, editar, recargar y borrar historia', t_story_crud),
    ('historias de ensayo', t_ensayo),
    ('datos corruptos y saneado', t_corrupt),
    ('shell: tema, acento, idioma, ayuda, Ctrl K, atajos', t_shell),
    ('móvil: barra inferior y Más con acentos', t_mobile),
    ('móvil estrecho: 320–390 px con cifras grandes, idioma en Más', t_mobile_estrecho),
    ('exportar, importar y borrar todo', t_export_import),
    ('importar historias de Blue-Jr sin perder las tuyas', t_import_blue_jr),
    ('inglés sin restos en español', t_english),
    ('movimiento reducido', t_reduced),
    ('constelación accesible con teclado y lista equivalente', t_constelacion),
    ('historias modelo, banco de preguntas y búsqueda', t_contenido),
    ('arena: duelo ganado y duelo perdido', t_arena),
    ('arena: contrarreloj, voz alta, sorpresa y atajos', t_arena_modos),
    ('juego: XP, racha, rango, insignias, Progreso y ayuda', t_juego),
    ('jefe final por ruta y carta de oferta imprimible', t_jefe),
    ('entrevista en inglés, chuleta y ecosistema', t_ingles_chuleta),
    ('chuleta vacía', t_chuleta_vacia),
    ('rutas v1.x y v2.x con contenido propio', t_rutas_nuevas),
    ('0.8: lector de ofertas, CV, «Háblame de ti» y traductor', t_oferta_presentacion),
]

from e2e_guion import TESTS_GUION  # noqa: E402
from e2e_marca import TESTS_MARCA  # noqa: E402
from e2e_ensayo import TESTS_ENSAYO  # noqa: E402
EXTRA_TESTS = globals().get('EXTRA_TESTS', []) + TESTS_GUION + TESTS_MARCA + TESTS_ENSAYO

if __name__ == '__main__':
    extra = globals().get('EXTRA_TESTS', [])
    run(TESTS + extra)
