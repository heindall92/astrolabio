"""0.11 · Ensayar como en la entrevista real: grabadora, plan, repaso, recruiters nuevos y nada de lo escrito se pierde
(Playwright, Chromium). Se ejecuta dentro de tests/e2e_app.py (EXTRA_TESTS)."""
import datetime
import json
import pathlib
import re
from helpers import SPANISH, URL, check, fresh, goto, new_page, no_errors, settle
from e2e_guion import CV_DIR, base, con_entrevista
from e2e_marca import historia


def dia(n):
    return (datetime.date.today() + datetime.timedelta(days=n)).isoformat()


def estado(pg):
    return json.loads(pg.evaluate("localStorage.getItem('astrolabio-estado')"))


def en_voz(pg, recruiter='rita'):
    goto(pg, 'arena')
    pg.check(f'input[name=recruiter][value={recruiter}]', force=True)
    pg.check('input[name=modo][value=voz]')
    pg.click('#arena-start')
    pg.wait_for_selector('#grabadora')


# Lleva la cuenta de los micrófonos abiertos para comprobar que siempre se sueltan.
ESPIA = """(() => { const o = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); window.__pistas = [];
  navigator.mediaDevices.getUserMedia = async c => { const s = await o(c); window.__pistas.push(...s.getTracks()); return s; }; })()"""
VIVAS = "() => window.__pistas.filter(p => p.readyState === 'live').length"


def t_grabadora(browser):
    pg = new_page(browser, state=base(historias=[historia('h_1', ['presion'])]))
    pg.add_init_script(ESPIA)
    en_voz(pg)
    check(pg.evaluate(VIVAS) == 0, 'el micrófono no se abre solo')
    pg.click('#grab-empezar')
    pg.wait_for_selector('#grab-parar')
    check(pg.evaluate('document.activeElement.id') == 'grab-parar', 'el foco pasa a Terminar')
    pg.wait_for_timeout(5600)
    check(pg.inner_text('#grab-crono').startswith('5'), 'el cronómetro corre')
    pg.click('#grab-parar')
    pg.wait_for_selector('#grab-datos')
    check(pg.evaluate(VIVAS) == 0, 'al terminar se suelta el micrófono')
    check(pg.get_attribute('#grab-audio', 'src').startswith('blob:'), 'el audio está en memoria')
    pg.wait_for_function("() => Number.isFinite(document.querySelector('#grab-audio').duration)")
    pg.evaluate("document.querySelector('#grab-audio').play()")
    pg.wait_for_function("() => document.querySelector('#grab-audio').currentTime > 0.2")
    check(pg.locator('#grab-datos .dato').count() == 4, 'duración, pausas, arranque y ritmo')
    check('solo una parte' in pg.inner_text('#grab-d-ritmo'), 'seis segundos no dan para toda la historia: no inventa un ritmo')
    guardado = pg.evaluate("Object.values(localStorage).join('')")
    check('blob:' not in guardado and 'audio' not in guardado, 'la grabación no se guarda')
    pg.click('#grab-borrar')
    check(pg.locator('#grab-audio').count() == 0 and pg.evaluate('document.activeElement.id') == 'grab-empezar', 'borrar')
    # Irse a media grabación suelta el micrófono.
    pg.click('#grab-empezar')
    pg.wait_for_selector('#grab-parar')
    check(pg.evaluate(VIVAS) == 1, 'grabando')
    pg.evaluate("location.hash = 'inicio'")
    pg.wait_for_function("() => document.body.dataset.route === 'inicio'")
    check(pg.evaluate(VIVAS) == 0, 'cambiar de sección suelta el micrófono')
    no_errors(pg, 'grabadora')


def t_grabadora_sin_permiso(browser):
    pg = new_page(browser, state=base())
    pg.add_init_script("navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('no', 'NotAllowedError'); }")
    goto(pg, 'presentacion')
    pg.click('#grab-empezar')
    pg.wait_for_selector('#grab-error')
    check('permiso' in pg.inner_text('#grab-error'), 'explica cómo activarlo')
    # Y con un navegador que no graba, se dice y se puede seguir.
    pg2 = new_page(browser, state=base())
    pg2.add_init_script('delete window.MediaRecorder')
    goto(pg2, 'presentacion')
    check(pg2.locator('#grab-no').count() == 1 and pg2.locator('#grab-empezar').count() == 0, 'sin grabadora, alternativa')
    no_errors(pg, 'sin permiso')
    no_errors(pg2, 'sin MediaRecorder')


def t_plan(browser):
    pg = new_page(browser, state=con_entrevista(historias=[historia('h_1', ['presion', 'analisis'])]))
    goto(pg, 'plan')
    check(pg.is_disabled('#plan-crear'), 'sin fecha no hay plan')
    pg.fill('#plan-fecha', dia(6))
    pg.click('#plan-dias button[data-v="7"]')
    check(pg.locator('#plan-recortado').count() == 1, 'avisa de que quedan menos días')
    pg.click('#plan-dias button[data-v="5"]')
    pg.click('#plan-empresa button[data-v=publica]')
    pg.click('#plan-crear')
    pg.wait_for_selector('#plan-dias .tarea')
    check('Quedan 6 días' in pg.inner_text('#vh'), 'cuenta atrás')
    s = estado(pg)
    check(s['entrevista']['fecha'] == dia(6), 'la fecha llega a «Preparar entrevista»')
    check(any(x['tipo'] == 'duelo' and x['ref'] == 'publica' for x in s['plan']['sesiones']), 'duelo con el Tribunal')
    # Marcar con teclado, y sobrevive a recargar.
    pg.focus('.tarea input')
    pg.keyboard.press('Space')
    check(pg.inner_text('#plan-hechas').startswith('1 /'), 'una hecha')
    check(pg.evaluate("document.activeElement.type") == 'checkbox', 'el foco no se pierde')
    fresh(pg, 'plan')
    check(pg.locator('.tarea.hecha').count() == 1, 'se guarda')
    # El calendario lleva al día.
    pg.locator('button.mes-dia').last.click()
    check(pg.evaluate('document.activeElement.id') == 'dia-h-' + dia(6), 'el día del calendario enfoca su lista')
    with pg.expect_download() as dl:
        pg.click('#plan-ics')
    ics = pathlib.Path(dl.value.path()).read_bytes().decode('utf-8')
    check(ics.count('BEGIN:VEVENT') == len(s['plan']['sesiones']) + 1 and 'PRODID:-//Astrolabio//Plan//ES' in ics, 'calendario .ics')
    check(all(len(x.encode()) <= 75 for x in ics.split('\r\n')), 'líneas de 75 octetos')
    # «Ir» prepara la sesión.
    pg.locator('.tarea', has_text='Escribe una historia').last.get_by_role('button').click()
    pg.wait_for_selector('#story-form')
    check(pg.locator('#story-form input[type=checkbox]:checked').count() == 1, 'la competencia va marcada')
    no_errors(pg, 'plan')


def t_plan_atrasado(browser):
    ses = [{'id': 's0', 'dia': dia(-2), 'tipo': 'duelo', 'ref': 'rita', 'min': 15, 'hecha': False}, {'id': 's1', 'dia': dia(-1), 'tipo': 'repaso', 'ref': '', 'min': 10, 'hecha': False},
           {'id': 's2', 'dia': dia(0), 'tipo': 'repaso', 'ref': '', 'min': 10, 'hecha': False}, {'id': 's3', 'dia': dia(1), 'tipo': 'repaso', 'ref': '', 'min': 10, 'hecha': False}]
    st = base(historias=[historia('h_1', ['presion'])], plan={'fecha': dia(1), 'dias': 3, 'creado': dia(-2), 'sesiones': ses})
    pg = new_page(browser, state=st)
    goto(pg)
    check(pg.locator('#contenido a[href="#plan"]').first.inner_text().find('Duelo con') > 0, 'Inicio enseña lo que toca hoy')
    goto(pg, 'plan')
    check('mañana' in pg.inner_text('#vh'), 'es mañana')
    pg.click('#plan-aldia')
    check(pg.locator('#plan-atraso').count() == 0, 'al día')
    check([x['id'] for x in estado(pg)['plan']['sesiones'] if x['dia'] == dia(0)] == ['s0', 's2'], 'lo atrasado pasa a hoy sin repetir el repaso')
    # Ganar o perder el duelo marca su sesión.
    en_voz(pg, 'rita')
    for _ in range(4):
        if pg.locator('#arena-veredicto').count():
            break
        pg.click('#arena-send')
        settle(pg)
    pg.wait_for_selector('#arena-veredicto')
    check(estado(pg)['plan']['sesiones'][0]['hecha'] is True, 'el duelo cuenta para el plan')
    no_errors(pg, 'plan atrasado')


def t_repaso(browser):
    pg = new_page(browser, state=base(historias=[historia('h_1', ['presion'])]))
    goto(pg, 'repaso')
    check(pg.locator('.tapada').count() >= 2 and '35' not in pg.inner_text('.ficha-frente'), 'las cifras van tapadas')
    check(pg.locator('#ficha-dorso').count() == 0, 'la respuesta no se ve antes de tiempo')
    pg.keyboard.press('Space')
    pg.wait_for_selector('#ficha-dorso')
    check('35 %' in pg.inner_text('#ficha-dorso'), 'la respuesta entera')
    total = int(re.search(r'/ (\d+)', pg.inner_text('#repaso-caja')).group(1))
    pg.keyboard.press('1')  # no me salía: vuelve al final de la ronda y no cambia de sección
    check(pg.evaluate('document.body.dataset.route') == 'repaso', 'el 1 puntúa, no navega')
    for _ in range(total):
        pg.click('#ficha-ver')
        pg.keyboard.press('3')
    pg.wait_for_selector('#repaso-fin')
    check(pg.evaluate('document.activeElement.id') == 'repaso-fin-h', 'el foco va al resumen')
    r = estado(pg)['repaso']
    check(len(r) == total and all(x['toca'] == dia(1) for x in r.values()), 'todas vuelven mañana')
    fresh(pg, 'repaso')
    check('Hoy no toca ninguna' in pg.inner_text('#repaso-fin'), 'nada pendiente')
    # Sin historias, explica de dónde salen.
    pg2 = new_page(browser, state=base())
    goto(pg2, 'repaso')
    check(pg2.locator('#repaso-vacio').count() == 1, 'vacío')
    no_errors(pg, 'repaso')


def t_callarse(browser):
    pg = new_page(browser, state=base(historias=[historia('h_1', ['presion', 'analisis'])]))
    goto(pg, 'arena')
    pg.check('input[name=recruiter][value=industria]', force=True)
    pg.click('#arena-start')
    pg.click('#arena-send')
    pg.wait_for_selector('#arena-follow')
    pg.fill('#arena-follow', 'A medio escribir')
    pg.click('#lang-seg [data-lang=en]')
    check(pg.input_value('#arena-follow') == 'A medio escribir', 'cambiar de idioma no borra la respuesta')
    pg.click('#lang-seg [data-lang=es]')
    pg.fill('#arena-follow', '  ')
    pg.click('#arena-send')
    settle(pg)
    pg.click('#arena-send')
    pg.wait_for_selector('#arena-veredicto')
    filas = pg.locator('#arena-rondas tbody tr').all_inner_texts()
    check(all('sin responder' in f and '-15' in f for f in filas[1:]), f'callarse resta: {filas}')
    no_errors(pg, 'callarse')


def t_borradores(browser):
    pg = new_page(browser, state=base(historias=[historia('h_1', ['presion'])], baul=[]))
    goto(pg, 'forja/nueva')
    check(pg.locator('#borrador-aviso').count() == 0, 'sin aviso si no hay nada')
    pg.fill('#f-titulo', 'A medias')
    pg.fill('#f-a', 'Aislé el equipo')
    goto(pg)
    fresh(pg, 'forja/nueva')
    check(pg.input_value('#f-a') == 'Aislé el equipo' and pg.locator('#borrador-aviso').count() == 1, 'sobrevive a salir y recargar')
    pg.click('#lang-seg [data-lang=en]')
    check(pg.input_value('#f-titulo') == 'A medias', 'y a cambiar de idioma')
    pg.click('#lang-seg [data-lang=es]')
    # Llegar con una plantilla no pisa lo que había: se guarda aparte y se puede volver.
    goto(pg, 'forja')
    pg.locator('#modelos button').first.click()
    pg.wait_for_selector('#borrador-anterior')
    check(pg.input_value('#f-titulo') != 'A medias', 'la plantilla manda')
    pg.click('#borrador-volver')
    check(pg.input_value('#f-titulo') == 'A medias', 'se vuelve a la anterior')
    pg.click('#save-story')
    pg.wait_for_function("() => !location.hash.startsWith('#forja/nueva')")
    check(pg.evaluate("localStorage.getItem('astrolabio-borradores')") is None, 'al guardar no queda borrador')
    # Editar y cancelar deja la historia como estaba.
    goto(pg, 'forja/h_1')
    pg.fill('#f-titulo', 'Cambiada')
    pg.click('#cancel-story')
    goto(pg, 'forja/h_1')
    check(pg.input_value('#f-titulo') == 'Historia h_1', 'cancelar descarta')
    for ruta, campo in (('baul/nueva/herramienta', '#nota-nombre'), ('candidaturas/nueva', '#cand-empresa')):
        goto(pg, ruta)
        pg.fill(campo, 'Algo')
        fresh(pg, ruta)
        check(pg.input_value(campo) == 'Algo', 'borrador en ' + ruta)
        pg.click('#borrador-descartar')
        check(pg.input_value(campo) == '', 'descartar en ' + ruta)
    no_errors(pg, 'borradores')


def t_sin_perdidas(browser):
    # Un enlace mal cortado no deja la app en blanco.
    pg = new_page(browser, state=base())
    pg.goto(URL + '#%E0%A4%A')
    pg.wait_for_selector('#vh')
    # Generar el guion justo después de escribir.
    goto(pg, 'entrevista')
    pg.fill('#ent-empresa', 'Acme')
    pg.click('#ent-generar')
    pg.wait_for_function("() => document.body.dataset.route === 'guion'")
    check(pg.locator('#guion-vacio').count() == 0, 'lo recién escrito llega al guion')
    goto(pg, 'entrevista')
    pg.fill('#ent-puesto', 'SOC')
    pg.reload()
    pg.wait_for_selector('#ent-puesto')
    check(pg.input_value('#ent-puesto') == 'SOC', 'y sobrevive a recargar al momento')
    # Dos pestañas: guardar en una no borra lo guardado en la otra.
    goto(pg, 'forja/nueva')
    otra = pg.context.new_page()
    otra.goto(URL + '#forja/nueva')
    otra.wait_for_selector('#f-titulo')
    for p, titulo in ((pg, 'Pestaña A'), (otra, 'Pestaña B')):
        p.fill('#f-titulo', titulo)
        p.click('#save-story')
        p.wait_for_function("() => !location.hash.startsWith('#forja/nueva')")
    check(sorted(x['titulo'] for x in estado(pg)['historias']) == ['Pestaña A', 'Pestaña B'], 'están las dos')
    otra.close()
    # Borrar todo no deja nada, ni la copia de datos dañados ni borradores, y nada lo resucita.
    goto(pg, 'entrevista')
    pg.evaluate("localStorage.setItem('astrolabio-estado-corrupto', 'x'); localStorage.setItem('astrolabio-borradores', '{}')")
    pg.fill('#ent-empresa', 'Otra')
    pg.evaluate("location.hash = 'perfil'")
    pg.click('#wipe-btn')
    pg.click('#confirm-ok')
    pg.wait_for_selector('#wiz-next')
    pg.wait_for_timeout(500)
    quedan = pg.evaluate("Object.keys(localStorage).filter(k => /estado|borrador/.test(k))")
    check(quedan == [], f'no queda nada: {quedan}')
    no_errors(pg, 'sin pérdidas')


SOLTAR = """([sel, nombre, b64]) => { const dt = new DataTransfer(); dt.items.add(new File([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], nombre));
  const z = document.querySelector(sel); for (const t of ['dragenter', 'dragover']) z.dispatchEvent(new DragEvent(t, { bubbles: true, cancelable: true, dataTransfer: dt }));
  const encima = z.classList.contains('encima'); z.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); return encima; }"""


def t_zona(browser):
    import base64
    pg = new_page(browser, state=base())
    goto(pg, 'entrevista')
    b64 = base64.b64encode((CV_DIR / 'cv-en.docx').read_bytes()).decode()
    check(pg.evaluate(SOLTAR, ['#cv-subir', 'cv-en.docx', b64]), 'la zona se ilumina al pasar por encima')
    pg.wait_for_selector('#cv-kpis')
    check('cv-en.docx' in pg.inner_text('#cv-archivo'), 'soltar el CV lo lee')
    check(pg.locator('#cv-subir.encima').count() == 0, 'y vuelve a reposo')
    # Soltarlo fuera no saca de la app.
    check(pg.evaluate("""() => { const dt = new DataTransfer(); dt.items.add(new File(['x'], 'x.txt'));
      const e = new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }); document.body.dispatchEvent(e); return e.defaultPrevented; }"""), 'soltar fuera no navega')
    no_errors(pg, 'zona')


def t_tamanos(browser):
    st = con_entrevista(historias=[historia('h_1', ['presion'])])
    pg = new_page(browser, width=768, state=st)
    for w in (768, 820, 1024, 390):
        pg.set_viewport_size({'width': w, 'height': 800})
        for ruta in ('inicio', 'plan', 'repaso', 'entrevista', 'marca', 'forja/nueva'):
            goto(pg, ruta)
            sobra = pg.evaluate('document.documentElement.scrollWidth - innerWidth')
            check(sobra <= 0, f'{ruta} a {w} px se sale {sobra} px')
    # En una ventana baja, Cuenta sigue a la vista y se llega a la última sección.
    pg.set_viewport_size({'width': 1280, 'height': 560})
    goto(pg)
    check(pg.evaluate("document.querySelector('#account-btn').getBoundingClientRect().bottom <= innerHeight"), 'Cuenta visible a 560 px de alto')
    pg.focus('#nav a:last-child')
    check(pg.evaluate("(() => { const a = document.querySelector('#nav a:last-child').getBoundingClientRect(), n = document.querySelector('#nav').getBoundingClientRect(); return a.bottom <= n.bottom + 1; })()"), 'la navegación se desplaza')
    no_errors(pg, 'tamaños')


def t_ensayo_ingles(browser):
    pg = new_page(browser, lang='en', width=390, height=844, state=base(perfil={'nombre': 'Ana', 'rol': 'blue', 'nivel': 'junior', 'empresa': 'industria', 'idioma': 'en'}))
    for ruta in ('plan', 'repaso', 'presentacion'):
        goto(pg, ruta)
        texto = pg.inner_text('#contenido')
        check(not SPANISH.search(texto), f'{ruta}: español en inglés: {SPANISH.search(texto)}')
    goto(pg, 'plan')
    pg.fill('#plan-fecha', dia(3))
    pg.click('#plan-crear')
    pg.wait_for_selector('.tarea')
    texto = pg.inner_text('#contenido')
    check(not SPANISH.search(texto), f'plan creado: español en inglés: {SPANISH.search(texto)}')
    check('The Plant Manager' in texto, 'recruiter de industria')
    no_errors(pg, 'ensayo en inglés')


TESTS_ENSAYO = [
    ('0.11: grabadora en memoria, medidas y micrófono siempre suelto', t_grabadora),
    ('0.11: grabadora sin permiso o sin soporte', t_grabadora_sin_permiso),
    ('0.11: plan con fecha, teclado, calendario y .ics', t_plan),
    ('0.11: plan atrasado, Inicio y duelo que cuenta', t_plan_atrasado),
    ('0.11: repaso espaciado con teclado', t_repaso),
    ('0.11: callarse en la Arena resta', t_callarse),
    ('0.11: los borradores no se pierden', t_borradores),
    ('0.11: guardado inmediato, dos pestañas y borrar todo', t_sin_perdidas),
    ('0.11: soltar el CV en la zona', t_zona),
    ('0.11: tableta y ventanas bajas sin desbordes', t_tamanos),
    ('0.11: inglés en el móvil', t_ensayo_ingles),
]

if __name__ == '__main__':
    from helpers import run
    run(TESTS_ENSAYO)
