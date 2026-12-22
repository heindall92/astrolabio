# Seguridad

## Modelo de amenazas

Astrolabio guarda **datos personales**: vivencias laborales que pueden mencionar clientes, compañeros o incidentes. El objetivo es que esos datos no salgan nunca del dispositivo y que un archivo importado no pueda ejecutar código.

| Amenaza | Mitigación |
|---|---|
| Fuga de datos por red | No hay servidor ni analítica. CSP con `connect-src 'none'`: el navegador bloquea cualquier petición. |
| Ejecución de código inyectado (XSS) | Todo el texto del usuario entra al DOM con `textContent`. CSP con `script-src` y `style-src` limitados a los hashes del build; sin `unsafe-inline` ni `unsafe-eval`. |
| JSON importado malicioso | `safeParse` descarta `__proto__`, `constructor` y `prototype`; `sanitizeState` reconstruye campo a campo con límites de longitud y número de elementos. Máximo 5 MB. |
| Datos de clientes en las historias | Detector de IP (v4 y v6), correos, DNI y NIE, dominios internos, CVE y nombres marcados como confidenciales. |
| Datos dañados en `localStorage` | Se guarda una copia aparte (`astrolabio-estado-corrupto`) y la app arranca con un estado vacío. |
| Voz | La grabadora pide el micrófono solo al pulsar el botón y lo suelta al terminar o al cambiar de sección. El audio queda en memoria (`blob:`), no se guarda ni se envía. No se usa el reconocimiento de voz del navegador, que puede mandar audio a servidores externos. |
| Restos tras «Borrar todo» | Se eliminan el estado, los borradores (`astrolabio-borradores`) y la copia de datos dañados, y se cancela cualquier guardado en espera. |

## Política de seguridad de contenido

```
default-src 'none'; script-src 'sha256-…'; style-src 'sha256-…'; font-src data:; img-src data:;
media-src blob:; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'
```

## Informar de una vulnerabilidad

Escribe a yoandyramirezdelgado@gmail.com con los pasos para reproducirla. No abras una incidencia pública.
