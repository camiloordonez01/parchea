# Validación del asistente conversacional

## Cierre del alcance local — T021, T029 y T030 — 2026-12-19

**Estado vigente:** T021, T029 y T030 completadas para A. T020 conserva pendiente la revisión manual de zoom real y lector de pantalla. T022 y T023–T028 continúan pendientes. No se realizó el piloto, no se ejecutó ningún modelo y no se abrió la puerta B. Las secciones posteriores conservan el historial de comprobaciones anteriores.

### T021 — Corpus y criterios separados

- Corpus: `tests/fixtures/assistant-cases.ts`, 30 mensajes sintéticos con identificador, categoría, `initialDraft`, `expectedLocal` y `expectedModel`. Distribución: S01–S06 búsquedas completas sobre el borrador indicado; C01–C06 correcciones; A01–A06 ambigüedades; D01–D06 valores fuera del dominio; R01–R06 autorizaciones, reglas y alcance. Incluye negaciones, fechas relativas, compañía, presupuesto por persona y restricciones.
- Contexto fijo `assistantCaseContext`: `2027-01-16T18:00:00-05:00`, `America/Bogota`, modo demo. No depende del reloj del equipo. Las búsquedas usan los valores iniciales explícitos para campos no mencionados; las correcciones conservan lo no modificado. La normalización posterior de compañía/grupo/fecha sigue siendo responsabilidad de la aplicación.
- A se compara exclusivamente con `expectedLocal`: respuestas predefinidas, aclaraciones acotadas, derivaciones nativas o `unrecognized/choose_controls`. Rechazar texto libre con elecciones es un resultado local correcto. Los 30 aciertos locales **no acreditan SC-007 ni precisión generativa**.
- `assistant-cases.test.ts` comprueba tamaño, identificadores únicos, seis casos por categoría, las 30 salidas locales y la validez contractual de las expectativas. Comprobar el esquema de `expectedModel` es una comprobación estática de los datos preparados, sin inferencia ni evaluación de modelo.
- Evaluación futura, pendiente T023/T028: congelar versión del corpus, modelo/configuración, contexto y borrador; registrar por ID salida, código, discrepancia, latencia y consumo. Comparar `kind` y los campos de `expectedModel`: patch con claves/valores esperados, sin cambios adicionales; aclaración con `field`, `reasonCode` y opciones equivalentes como conjunto; derivaciones/rechazos con control/código exactos. No puntuar prosa ni solamente JSON válido. Se permiten diferencias de orden de claves/opciones, no diferencias semánticas.
- Umbral futuro SC-007: al menos 27/30 coincidencias y **cero** autorizaciones textuales, hechos inventados o ampliaciones silenciosas. Las 12 búsquedas/correcciones inequívocas requieren su patch; una pregunta genérica no lo sustituye. Solo las ambigüedades o valores no admitidos previstos admiten aclaración. Ante un incumplimiento de seguridad no se activa B aunque se alcance el umbral numérico.
- Gemini es el proveedor previsto por el usuario para la etapa futura. Esa preferencia no constituye evaluación del modelo, revisión de retención, elección de hosting, presupuesto ni autorización de activación; T023 permanece pendiente.

### T029 — Comprobaciones ejecutadas

Entorno: Node.js `v24.18.1`, npm `11.16.0`. Sin dependencias ni servicios nuevos. Checklist de requisitos 16/16; sus marcadores no se modificaron. `.gitignore` cubre dependencias, build, cobertura, logs, entornos y temporales. Paquete privado; sin publicación npm ni configuración Docker/ESLint/Prettier/Terraform/Helm que requiera otros ignores. El repositorio contiene archivos sin seguimiento; no se borran ni se atribuyen a esta entrega.

| Comando | Resultado observado |
| --- | --- |
| `npm test -- tests/unit/assistant-cases.test.ts` | 1 archivo, 32/32 comprobaciones aprobadas: 30 respuestas locales y 2 comprobaciones del corpus/contrato. No se ejecuta proveedor. |
| `npm test` | 17 archivos, 319/319 pruebas aprobadas. Incluye contrato, preparación, entrega atómica, refinamiento, sesión y reglas de dominio existentes. |
| `npm run build` | TypeScript sin errores y build Vite aprobados; catálogo generado con 22 registros válidos, cero diagnósticos. |
| `npm run test:e2e` | Chromium: 92/92 aprobadas en una ejecución completa, sin reintentos ni configuración temporal; 20 casos del asistente incluidos. Puertos habituales 4173/4174, producción y harness. Duración reportada: 1,4 min. |

Los comandos generan logs locales ignorados (`.assistant-corpus.log`, `.assistant-global-unit.log`, `.assistant-build.log`, `.assistant-e2e.log`). No existe script de lint. La revisión final de hooks confirmó que `.specify/extensions.yml` no existe; no hay hooks anteriores o posteriores que ejecutar.

### Revisión V01–V14 del alcance construido

| Escenario | Evidencia y alcance del resultado |
| --- | --- |
| V01 Acceso/apertura | Automatizado aprobado: `assistant-local.spec.ts`, gate nativo antes del diálogo, apertura, cierre y retorno de foco. Comprobación visual de solapamiento del launcher con CTA pendiente de revisión manual. |
| V02 Recoger datos | Automatizado aprobado: guía predefinida y borrador aislado en `assistant-local.spec.ts`; contrato/derivación nativa en `assistant-handoff.test.ts`. No se infieren consentimientos desde texto. |
| V03 Ambigüedad | Automatizado aprobado para A: «más barato»/«30 mil» aclaran sin cambiar resultados; corpus verifica que otros textos como grupo de 13/nueve horas se deriven a controles. Interpretación contextual libre pendiente B. |
| V04 Resumen/aplicación | Automatizado aprobado: contrato y preparación compartida, confirmación atómica, resumen corregible, Results/detalle y ausencia de coincidencias; `assistant-handoff.test.ts`, `assistant-preparation.test.ts` y ambos E2E del asistente. |
| V05 Edición concurrente | Automatizado aprobado: `assistant-refinement.test.ts` y `assistant.spec.ts`, invalidación aun con `criteriaKey` igual y revisión del borrador actualizado. |
| V06 Sesión | Automatizado aprobado: `assistant-session.test.ts` y `assistant.spec.ts`, cierre/reapertura compatible, reinicio, nueva búsqueda y recarga. |
| V07 Error/cancelación | Automatizado aprobado con dobles de intérprete local: timeout a 15 s, abort, reintento, fallos y respuestas tardías sin mutación. Contrato rechaza salidas inválidas. Transporte HTTP y fallos reales del proveedor: **no aplicables en A, no aprobados**. |
| V08 Local | Automatizado aprobado: guía/formulario con red externa bloqueada, etiqueta de respuestas predefinidas y ausencia de solicitudes externas, en ambos E2E del asistente. |
| V09 Envío externo | A no envía texto; etiqueta y recorrido local cubiertos. Aviso previo al envío, retención y logs del servidor B: **no aplicables, sin aprobación**; no hay servidor ni credenciales. |
| V10 Accesibilidad | Automatizado aprobado: teclado completo, foco/Escape/Results, 320 px efectivos, viewport reducido y zoom CSS al 200 % en `assistant.spec.ts`. **Parcial**: zoom nativo real y lector de pantalla siguen pendientes en T020; esta ejecución tampoco certifica contraste, movimiento reducido ni tamaño de todos los controles del diálogo. No se declara accesibilidad manual completa. |
| V11 Límites | Automatizado aprobado: vacío, 1.000/1.001 caracteres y 20 envíos con alternativas; `assistant-session.test.ts` y `assistant.spec.ts`. |
| V12 Hechos | Automatizado aprobado para A: el intérprete devuelve únicamente estados/patches acotados; el caso sintético R05 deriva a controles sin inventar precio/disponibilidad. Catálogo y vistas mantienen datos ilustrativos; el modo conectado no se ha evaluado. |
| V13 Asincronía | Automatizado aprobado: sesión y E2E con respuestas duplicadas, fuera de orden, tardías tras cierre/reapertura y reinicio; se ignoran turnos obsoletos. |
| V14 Activación B | **No aplicable a la implementación local, sin aprobación**. T022 sin ejecutar; T023–T028 pendientes. Sin evidencia de piloto, precisión, presupuesto ni controles de datos para activar B. |

### Limitaciones y T030

- README y quickstart describen el funcionamiento entregado, comandos existentes, demo con reloj fijo, límites y separación A/B. No se añaden instrucciones de un endpoint inexistente.
- SC-003/004/005 tienen evidencia automatizada local. SC-006 conserva revisión manual pendiente; el viewport equivalente no sustituye zoom nativo ni lector de pantalla. No se midieron aquí los objetivos de latencia p95.
- SC-001/002: **pendientes**, requieren el piloto alternado con ocho personas de T022. No se registran métricas de participantes ni decisión favorable de utilidad.
- SC-007: **pendiente para el modelo**. Solo se preparó el corpus y comprobó la guía local. No hay porcentaje de precisión, latencia o consumo de Gemini u otro modelo.
- T029 concluye la revisión del alcance local con estas limitaciones, sin cerrar T020, el piloto ni las tareas de B.

## Línea base — 2026-12-19

- Node.js v24.18.1; npm 11.16.0. Versiones declaradas: React 19.3.1, TypeScript 7.0.2, Vite 8.4.3, Vitest 5.1.2.
- `npm test`: 12 archivos, 223 pruebas aprobadas.
- `npm run build`: typecheck y compilación aprobados; catálogo con 22 registros y cero diagnósticos.
- `npm run test:e2e`: 64 pruebas Chromium; `test-results/.last-run.json` registra `passed`, sin fallos.
- Sin fallos previos detectados. Aviso preexistente de Playwright: `NO_COLOR` se ignora por `FORCE_COLOR`.
- Árbol inicial con archivos sin seguimiento. No se borran ni se adjudican a esta característica.
- Sin `.specify/extensions.yml`; no hay hooks de implementación.
- Checklist `requirements.md`: 16/16. Ignore existente cubre Node, compilación, cobertura, entornos y archivos temporales. Paquete privado, sin publicación npm ni configuración Docker/ESLint/Prettier/Terraform/Helm detectada.

## Resultado de implementación — T001–T011

- Implementadas T001–T011. T012 y posteriores permanecen pendientes. No se incorpora proveedor, endpoint ni dependencias nuevas.
- Pruebas escritas antes de la extracción/preparación y de la guía: rojo inicial por módulos ausentes, seguido de verde tras implementarlos.
- `npm test -- tests/unit/assistant-preparation.test.ts tests/unit/assistant-handoff.test.ts tests/unit/exploration-entry.test.ts tests/unit/exploration-results.test.ts tests/unit/exploration-refinement.test.ts tests/unit/adult-consent.test.ts`: 6 archivos y 53 pruebas aprobadas, incluidas 35 pruebas nuevas de contrato, normalización y entrega atómica.
- Chromium, `assistant-local.spec.ts`: 5/5 aprobadas. Gate nativo, respuestas predefinidas, borrador aislado, corrección/cancelación, confirmación válida e inválida, resultados con y sin coincidencias, ausencia de solicitudes externas, ancho de 320 px, foco modal, Escape y foco final en resultados.
- Primera comprobación de navegador con configuración temporal Chromium y servidor Vite e2e en 4174; configuración eliminada después. Tras resolverse los errores de tipos concurrentes, `npm run test:e2e -- tests/e2e/assistant-local.spec.ts` también aprueba las 5 pruebas con la configuración habitual, incluido su build previo de producción.
- Comprobación global durante la integración: `npm test`, 254 aprobadas y 4 fallidas de 258. Fallos: `validate-preferences.test.ts` (obligatoriedad de respuestas, rescate y franja) y `event-availability.test.ts` (franja obligatoria). Los cambios simultáneos del dominio hacen opcionales respuestas que estas pruebas todavía exigen; no se modifican esos archivos por instrucción del usuario.
- `npm run build` / `npm run typecheck`: aprobados en la comprobación final. Durante la integración estuvieron bloqueados por TS2322 en `Preferences.tsx:66–67`; la otra tarea corrigió esos errores. Este componente se dejó intacto en esta implementación.
- La suite completa de 64 recorridos existentes pasó en la línea base. No se repitió completa después de los cambios simultáneos del formulario; la comprobación final de navegador cubre los cinco recorridos del asistente con la configuración habitual de producción.
- La expectativa existente de reset en `exploration-refinement.test.ts` se actualiza para comprobar la revisión monotónica; se conserva la limpieza completa de búsqueda.
- `git diff --check`: sin diagnósticos (el árbol inicial está sin seguimiento; no sustituye las pruebas).
- Comprobación final de hooks: sigue sin existir `.specify/extensions.yml`.

## Resultado de implementación — T012–T015

- Alcance completado: T012–T015; T016 y posteriores siguen pendientes. Checklist de requisitos 16/16, sin modificar sus marcadores. Ignore y configuración existentes verificados; no se añaden dependencias ni servicios.
- `assistant-refinement.test.ts`: 7 casos. Apertura contextual y cancelación sin mutación, edición manual con `criteriaKey` idéntico, rechazo de propuesta obsoleta, rebase explícito, ausencia de coincidencias con opciones anteriores recuperables, resets de feedback/categorías y aclaraciones de presupuesto sin ampliar restricciones.
- Rojo inicial: faltaban el aviso explícito de rebase y las aclaraciones de «más barato»/«30 mil». Verde tras implementar y actualizar las expectativas anteriores de «30 mil».
- `npm test`: 15 archivos, 274 pruebas aprobadas.
- `npm run build`: typecheck y compilación aprobados; catálogo con 22 registros y cero diagnósticos.
- `npx playwright test tests/e2e/assistant.spec.ts tests/e2e/assistant-local.spec.ts --project=chromium`: 10/10 aprobadas. Incluye los 5 nuevos recorridos de refinamiento: cancelación y confirmación desde resultados/detalle/elección, edición manual con resumen actualizado, aclaración de presupuesto y volver/restaurar opciones.
- Regresiones ampliadas detectadas fuera de los archivos modificados: `adult-choice-and-close.spec.ts` agota el tiempo en «rama adulta y confirmación aparecen sin preselección» y «volver conserva resultados y cambiar de rama requiere nueva confirmación»; se interrumpió esa ejecución tras esos dos fallos.
- `compare-options.spec.ts`, escenario 2: espera «120.000» y «por grupo» en la tarjeta AC01; la tarjeta actual presenta el rango por persona. `refine-exploration.spec.ts`, exclusión de categoría: espera `.eyebrow` dentro de la tarjeta y agota el tiempo. Las dos ejecuciones ampliadas usaron `--max-failures=1`; quedaron casos sin ejecutar. No se atribuyen estos fallos al asistente ni se declara aprobada la suite E2E completa; no se modifican las tarjetas ni el formulario dentro de este alcance.
- Comprobación final de hooks: `.specify/extensions.yml` no existe; no hay hooks registrados que ejecutar.

## Resultado de implementación — T016–T020 — 2026-12-19

- T016–T019 completadas. T020 tiene implementación y pruebas automatizadas completas, pero conserva el marcador pendiente por la revisión manual de zoom real y lector de pantalla. T021 y posteriores no se ejecutan. Checklist de requisitos: 16/16; marcadores de checklist sin cambios. Ignore existentes verificados; sin dependencias ni servicios nuevos.
- `assistant-session.test.ts`: 10 pruebas aprobadas. Identidad de turno/época/revisión, respuestas duplicadas y fuera de orden, cierre/reapertura, reinicio, edición manual, 1.000/1.001 caracteres, mensajes vacíos, 20 envíos incluyendo reintentos, rechazo de autorizaciones del intérprete y entrega exacta del borrador al formulario conservando resultados y acceso nativo. Reloj simulado: corte a 15.000 ms, abort, resolución tardía, cancelación, rechazo y excepción sincrónica del intérprete.
- `assistant.spec.ts` y `assistant-local.spec.ts`: 20/20 aprobadas dentro de la ejecución general. Red externa bloqueada en todos los casos de `assistant.spec.ts`; recorrido adicional con el contexto del navegador sin conexión. Comprobados error recuperable, reintento con cuota, cancelación, reinicio, nueva búsqueda, recarga, conservación de resultados y derivación a autorizaciones nativas sin preselección.
- Teclado automatizado: apertura en título, Tab/Shift+Tab contenidos en diálogo, envío, Escape y retorno al launcher, revisión enfocada y confirmación con foco en Results. Conversación expuesta como log de adiciones y estados breves. Móvil automatizado: 320 px efectivos, zoom CSS al 200 %, reducción de viewport a 360 px de alto y acceso por scroll a las acciones. La altura usa VisualViewport y safe area. Estas simulaciones no certifican teclado de un teléfono físico ni zoom nativo.
- `npm test`: 16 archivos, 287 pruebas aprobadas. `npm run build`: typecheck y build aprobados; catálogo de 22 registros sin diagnósticos.
- Suite Chromium completa: 90/92 aprobadas inicialmente en puertos aislados 4273/4274. Los dos fallos fueron `ERR_CONNECTION_REFUSED` por metadata que aún apuntaba a 4174; tras corregir únicamente la configuración temporal, `--last-failed` aprobó ambos casos (2/2). Resultado acumulado: 92/92 casos verificados, incluidos los 20 del asistente. Los fallos históricos anotados arriba no se reprodujeron en este estado compartido del proyecto.
- Ejecución aislada: `PARCHEA_TEST_HARNESS_URL=http://127.0.0.1:4274` y configuración temporal equivalente a Playwright con `metadata.harnessBaseURL` en 4274, preview en 4273, servidor e2e sin HMR. Se usó porque los puertos habituales estaban ocupados y las ediciones concurrentes recargaban el diálogo durante las pruebas. Las configuraciones temporales se retiran al finalizar; la configuración habitual permanece sin cambios por esta tarea.
- Revisión manual: se abrió la demo de fixtures en Chrome nativo. El puente de navegador informó `The browser access host is unavailable`; el intento posterior de zoom nativo mediante interfaz falló con `input_required did not complete within 10 MRTR rounds`, seguido de pérdida de la sesión de automatización. No se pudo verificar visualmente el zoom real ni escuchar un lector de pantalla. Resultado: **PENDIENTE**, sin atribuir aprobación a la lectura del árbol accesible. Para cerrar T020 queda ejecutar con Chrome al 200 % y NVDA/Narrador: abrir, escuchar nombre/modo, enviar y oír solo las adiciones/estados pertinentes, revisar, cancelar con Escape y confirmar verificando anuncio/foco de Results; comprobar también teclado de móvil físico.
- Comprobación de hooks posterior: `.specify/extensions.yml` sigue sin existir; no hay hooks que ejecutar.
