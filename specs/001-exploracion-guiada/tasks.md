# Tasks: Descubrir y elegir un parche en Cartago

**Input**: Documentos de diseño de `specs/001-exploracion-guiada/`.
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/recommendation-engine.md`, `contracts/guided-exploration-ui.md`, `quickstart.md` y `.specify/memory/constitution.md`.
**Tests**: Incluidas por los escenarios y SC-003/SC-007 de la spec, el plan y el principio V de la constitución. Escribir las pruebas de reglas antes de su implementación y exigir que pasen antes de integrar las reglas en la UI. Las pruebas automatizadas no sustituyen el ensayo con participantes.
**Organization**: Cinco historias P1, en el orden de `spec.md`. La infraestructura y las reglas de seguridad compartidas anteceden a las historias; cada fase declara su comprobación independiente.

## Format: `[ID] [P?] [Story] Description`

- `[P]` permite trabajar en archivos diferentes después de completar las dependencias indicadas; no implica ejecutar simultáneamente tareas que editan el mismo archivo.
- `[US1]`–`[US5]` identifican las historias de la spec. Setup, fundamentos y cierre transversal no llevan etiqueta de historia.
- Cada enlace `Entity.field` apunta a la sección que define ese campo en `data-model.md`, fuente canónica de sus restricciones. No redefinirlas en las tareas.

## Path Conventions

Proyecto npm único en la raíz; aplicación en `src/`, conversión en `scripts/` y pruebas en `tests/`. Las rutas son relativas a la raíz del repositorio. `docs/Catalogo_Demo_Cartago.csv` es la fuente única; `src/catalog/generated/catalog.json` se genera y no se edita manualmente. Fixtures y harness son exclusivos de pruebas.

## Phase 1: Setup — infraestructura del proyecto

**Purpose**: Preparar la SPA y sus comandos locales conforme a `plan.md` y R1/R8 de `research.md`.

- [X] T001 Inicializar `package.json`, `package-lock.json` y `.nvmrc` con Node 24 LTS, npm y las versiones de React, TypeScript, Vite, plugin React, Vitest y Playwright acordadas en `plan.md`; añadir tipos de Node 24 y `csv-parse` de preparación, fijar resoluciones y declarar los scripts de `quickstart.md`, incluidos `catalog:build`, `predev`, `pretest` y `prebuild`.
- [X] T002 [P] Configurar TypeScript estricto y Vite en `tsconfig.json` y `vite.config.ts`, y crear `index.html` y `src/main.tsx` para una SPA local con React, CSS nativo y fuentes del sistema, siguiendo la estructura de `plan.md`.
- [X] T003 [P] Configurar `vitest.config.ts` para ejecutar `tests/unit/` y `tests/integration/` con `vitest run` en Node, excluyendo las pruebas de navegador y manteniendo el dominio independiente del DOM.
- [X] T004 [P] Configurar `playwright.config.ts` para Chromium, servidor local, fixtures controladas y comprobación del paquete con preview; separar el servidor de desarrollo necesario para el harness del recorrido sobre producción según `quickstart.md`.
- [X] T005 Documentar preparación, generación del catálogo, comandos de prueba/build/preview y recursos descargados solo durante preparación en `README.md`, enlazando `specs/001-exploracion-guiada/quickstart.md`; comprobar la coherencia con los scripts de `package.json`.

**Checkpoint**: Configuración y comandos definidos; los archivos funcionales y el catálogo se completan en la fase siguiente. T002, T003 y T004 pueden avanzar en paralelo después de T001; T005 espera sus decisiones.

## Phase 2: Foundational — prerrequisitos compartidos

**Purpose**: Crear tipos, datos y reglas de elegibilidad seguras reutilizadas por todas las historias. La disponibilidad y la autorización adulta se comprueban desde el primer resultado; las historias posteriores incorporan sus controles y escenarios completos.

**Blocking**: Completar esta fase antes de integrar historias. Mantener el dominio libre de React, DOM, IO y reloj global; recibir catálogo y contexto explícitos según `contracts/recommendation-engine.md`.

- [X] T006 Definir en `src/domain/model.ts` los tipos de catálogo, horarios, preferencias, edades, autorización adulta, contexto, sesión, recomendación y resultado de `data-model.md`; representar sus uniones y desconocidos sin convertir `null` en `false` o cero, y exponer las firmas de `contracts/recommendation-engine.md` para los módulos posteriores.
- [X] T007 Escribir en `tests/unit/normalize-catalog.test.ts` y `tests/fixtures/catalog.ts` las pruebas de importación: 22 IDs únicos, 19 recurrentes —18 generales y una íntima— y tres eventos; comillas/listas/vacíos del CSV, desconocidos, duplicados, precios invertidos, duración inválida y horarios incoherentes, con diagnósticos y rechazo del catálogo base inválido según `quickstart.md`.
- [X] T008 Crear `scripts/build-catalog.mjs` para leer `docs/Catalogo_Demo_Cartago.csv` con `csv-parse`, conservar valores desconocidos, producir `src/catalog/generated/catalog.json` de forma reproducible y hacer fallar la preparación si el catálogo base no cumple la integridad acordada; compartir la validación con `src/catalog/normalize.ts`, sin mantener dos fuentes ni reglas divergentes.
- [X] T009 Implementar `normalizeCatalog` en `src/catalog/normalize.ts`, resolviendo diagnósticos y exclusión de filas inválidas conforme a [CatalogSnapshot.version](data-model.md#1-catalogsnapshot), [CatalogSnapshot.city](data-model.md#1-catalogsnapshot), [CatalogSnapshot.dataMode](data-model.md#1-catalogsnapshot), [CatalogSnapshot.source](data-model.md#1-catalogsnapshot), [CatalogSnapshot.experiences](data-model.md#1-catalogsnapshot), [CatalogSnapshot.diagnostics](data-model.md#1-catalogsnapshot), [Experience.id](data-model.md#2-experience), [Experience.title](data-model.md#2-experience), [Experience.description](data-model.md#2-experience), [Experience.category](data-model.md#2-experience), [Experience.city](data-model.md#2-experience), [Experience.locationLabel](data-model.md#2-experience), [Experience.dataMode](data-model.md#2-experience), [Experience.companies](data-model.md#2-experience), [Experience.groupMin](data-model.md#2-experience), [Experience.groupMax](data-model.md#2-experience), [Experience.minAge](data-model.md#2-experience), [Experience.primaryIntent](data-model.md#2-experience), [Experience.secondaryIntents](data-model.md#2-experience), [Experience.energy](data-model.md#2-experience), [Experience.interaction](data-model.md#2-experience), [Experience.durationMinutes](data-model.md#2-experience), [Experience.priceMin](data-model.md#2-experience), [Experience.priceMax](data-model.md#2-experience), [Experience.currency](data-model.md#2-experience), [Experience.priceBasis](data-model.md#2-experience), [Experience.noAlcohol](data-model.md#2-experience), [Experience.stepFree](data-model.md#2-experience), [Experience.indoors](data-model.md#2-experience), [Experience.kind](data-model.md#2-experience), [Experience.schedule](data-model.md#2-experience), [Experience.audienceAgeBands](data-model.md#2-experience), [Experience.discoveryScope](data-model.md#2-experience) y [Experience.status](data-model.md#2-experience); respetar también las definiciones de horarios de T012.
- [X] T010 Ejecutar la conversión y las pruebas de T007 para generar `src/catalog/generated/catalog.json`; verificar los 22 registros válidos y cero diagnósticos del catálogo base y dejar la comprobación de integridad en `tests/integration/catalog-build.test.ts`, incluido el fallo del comando ante una fuente inválida temporal de prueba.
- [X] T011 Escribir en `tests/unit/availability.test.ts` y `tests/fixtures/temporal-context.ts` pruebas de intervalos recurrentes y fechados del contrato del motor: límites de franja, duración completa, cierre exacto, medianoche, fecha local, contexto inyectado y conservación de segundos en Ahora; impedir disponibilidad confirmada cuando faltan datos esenciales.
- [X] T012 Implementar el cálculo puro de disponibilidad en `src/domain/availability.ts` y sus tipos en `src/domain/model.ts` según [RecurrentSchedule.weekdays](data-model.md#recurrentschedule), [RecurrentSchedule.opensMinute](data-model.md#recurrentschedule), [RecurrentSchedule.closesMinute](data-model.md#recurrentschedule), [EventSchedule.startsAt](data-model.md#eventschedule), [EventSchedule.endsAt](data-model.md#eventschedule), [TemporalContext.referenceInstant](data-model.md#4-temporalcontext), [TemporalContext.timeZone](data-model.md#4-temporalcontext), [TemporalContext.offsetMinutes](data-model.md#4-temporalcontext) y [TemporalContext.mode](data-model.md#4-temporalcontext); aplicar las reglas temporales completas de `contracts/recommendation-engine.md`, sin sustituir eventos por horario semanal ni consultar la zona o el reloj global del equipo.
- [X] T013 Escribir en `tests/unit/eligibility.test.ts` la matriz de elegibilidad de `contracts/recommendation-engine.md`: compañía/tamaño, edad mínima conocida, presupuesto individual/grupal sin redondeo previo, gratis frente a desconocido, condiciones `true`/`false`/`null`, duración/disponibilidad, tipo/estado y alcance adulto; incluir refinamientos que nunca recuperan un candidato excluido.
- [X] T014 Implementar `evaluateEligibility` en `src/domain/eligibility.ts` usando T012 y filtros conjuntivos antes de cualquier afinidad; devolver intervalo/costo o motivos con campos. Resolver las reglas de [Experience.groupMin](data-model.md#2-experience), [Experience.groupMax](data-model.md#2-experience), [Experience.minAge](data-model.md#2-experience), [Experience.priceMin](data-model.md#2-experience), [Experience.priceMax](data-model.md#2-experience), [Experience.priceBasis](data-model.md#2-experience), [Experience.noAlcohol](data-model.md#2-experience), [Experience.stepFree](data-model.md#2-experience), [Experience.indoors](data-model.md#2-experience), [Experience.status](data-model.md#2-experience), [Experience.discoveryScope](data-model.md#2-experience) y [AdultChoice.everyoneAdultConfirmed](data-model.md#3-searchpreferences); denegar ramas adultas sin elección y confirmación vigentes según el contrato, aunque la entrada esté confirmada.
- [X] T015 Crear la composición con catálogo/contexto inyectables en `src/app/App.tsx` y la entrada normal en `src/main.tsx`; preparar `tests/e2e/harness.html` y `tests/e2e/harness.tsx` con una lista cerrada de fixtures/contextos de `tests/fixtures/`. Mantener el harness exclusivo del servidor local de pruebas y fuera de las entradas y recursos del build de producción, sin panel ni selector de fixtures en la aplicación de demo.

**Checkpoint**: Pasan normalización, integridad, disponibilidad y elegibilidad antes de conectar recomendaciones a la UI. Las fixtures no modifican el CSV, el JSON base ni sesiones de otras pruebas. Con T006 listo, las parejas T007→T009, T011→T012 y T013→T014 se pueden preparar en ramas de trabajo separadas, coordinando `model.ts`; T014 espera T012 y T015 espera el catálogo validado.

## Phase 3: User Story 1 — Expresar un plan posible (Priority: P1)

**Goal**: Entrar como organizador adulto, expresar condiciones válidas, revisar un resumen editable y llegar a resultados básicos sin cuenta ni consulta libre. El motor compartido se implementa aquí por ser la primera historia que necesita resultados.

**Independent Test**: Completar una búsqueda familiar con menores, fecha, franja, tiempo y presupuesto; comprobar resumen y elegibilidad de las opciones mostradas sin abrir detalles. Recorrer cada rescate de intención hasta resultados reales.

### Tests for User Story 1

- [X] T016 [P] [US1] Escribir en `tests/unit/validate-preferences.test.ts` los escenarios 1.1–1.5 y FR-001–010 aplicables: confirmación de entrada, compañía/tamaño, edades colectivas iguales/invertidas/incompletas/negativas/no enteras, organizador participante, omisión individual, rescate de intención, fecha/franja/duración y presupuesto/condiciones; comprobar errores por campo y ausencia de búsqueda parcial.
- [X] T017 [P] [US1] Escribir en `tests/unit/exploration-entry.test.ts` las transiciones entrada→preferencias→resumen, conservación de datos compatibles y corrección de errores de la historia 1; comprobar que cambiar entre edades individuales y colectivas no inventa una respuesta ni una confirmación.
- [X] T018 [P] [US1] Escribir en `tests/unit/ranking.test.ts` las pruebas de puntuación, desempate por ID independiente del locale, ausencia de afinidad inventada y variedad por categorías de `contracts/recommendation-engine.md`; el público orientativo nunca debe convertirse en veto de acceso.
- [X] T019 [P] [US1] Escribir en `tests/unit/recommend.test.ts` las pruebas del contrato `recommend`: entradas inválidas, catálogo vacío, sin coincidencias, conjuntos de cinco/dos/una opciones elegibles, máximo de tres distintas, determinismo de orden/intervalos/razones y desconocidos explícitos; incluir presupuesto grupal no divisible, gratis y variantes por cada condición.

### Implementation for User Story 1

- [X] T020 [US1] Implementar `validatePreferences` y sus tipos en `src/domain/validate-preferences.ts` y `src/domain/model.ts` conforme a [SearchPreferences.organizerAdultConfirmed](data-model.md#3-searchpreferences), [SearchPreferences.company](data-model.md#3-searchpreferences), [SearchPreferences.groupSize](data-model.md#3-searchpreferences), [SearchPreferences.age](data-model.md#3-searchpreferences), [SearchPreferences.intent](data-model.md#3-searchpreferences), [SearchPreferences.adultChoice](data-model.md#3-searchpreferences), [SearchPreferences.dateMode](data-model.md#3-searchpreferences), [SearchPreferences.selectedDate](data-model.md#3-searchpreferences), [SearchPreferences.slot](data-model.md#3-searchpreferences), [SearchPreferences.exactStartMinute](data-model.md#3-searchpreferences), [SearchPreferences.maxDurationMinutes](data-model.md#3-searchpreferences), [SearchPreferences.budget](data-model.md#3-searchpreferences), [SearchPreferences.requiredConditions](data-model.md#3-searchpreferences), [SearchPreferences.experienceKind](data-model.md#3-searchpreferences), [SearchPreferences.preferredEnergy](data-model.md#3-searchpreferences), [SearchPreferences.preferredInteraction](data-model.md#3-searchpreferences), [SoloAge.minKnown](data-model.md#3-searchpreferences), [CollectiveAge.menor](data-model.md#3-searchpreferences) y [CollectiveAge.mayor](data-model.md#3-searchpreferences); aplicar los mapeos del rescate, la validación temporal y los errores estables del contrato del motor.
- [X] T021 [US1] Implementar las transiciones iniciales del reducer en `src/app/exploration-reducer.ts`, usando `validatePreferences` para confirmar o corregir respuestas y preservando las compatibles; resolver [ExplorationSession.phase](data-model.md#5-explorationsession), [ExplorationSession.draft](data-model.md#5-explorationsession) y [ExplorationSession.preferences](data-model.md#5-explorationsession), sin almacenamiento persistente ni reloj implícito.
- [X] T022 [US1] Implementar afinidad, desempates y diversidad en `src/domain/ranking.ts` conforme al contrato del motor y R5 de `research.md`, usando solo candidatos ya elegibles; resolver [Experience.primaryIntent](data-model.md#2-experience), [Experience.secondaryIntents](data-model.md#2-experience), [Experience.energy](data-model.md#2-experience), [Experience.interaction](data-model.md#2-experience), [Experience.audienceAgeBands](data-model.md#2-experience), [SearchPreferences.preferredEnergy](data-model.md#3-searchpreferences) y [SearchPreferences.preferredInteraction](data-model.md#3-searchpreferences), sin mostrar puntuaciones ni introducir azar.
- [X] T023 [US1] Implementar `recommend` en `src/domain/recommend.ts` componiendo validación, elegibilidad y ranking en ese orden; construir salidas y hechos de encaje según [Recommendation.experienceId](data-model.md#6-recommendation-y-diagnósticos), [Recommendation.proposedStart](data-model.md#6-recommendation-y-diagnósticos), [Recommendation.proposedEnd](data-model.md#6-recommendation-y-diagnósticos), [Recommendation.pricePerPerson](data-model.md#6-recommendation-y-diagnósticos), [Recommendation.groupTotal](data-model.md#6-recommendation-y-diagnósticos), [Recommendation.reasons](data-model.md#6-recommendation-y-diagnósticos), [Recommendation.unknownFields](data-model.md#6-recommendation-y-diagnósticos), [Recommendation.illustrative](data-model.md#6-recommendation-y-diagnósticos) y [SearchOutcome.unchanged](data-model.md#6-recommendation-y-diagnósticos), respetando las variantes de `SearchOutcome` y el texto de respaldo del contrato cuando no hay afinidad verificable.
- [X] T024 [P] [US1] Implementar `src/ui/Entry.tsx` con confirmación adulta sin preselección, Cartago fija, identificación de demo y paso a preferencias según `contracts/guided-exploration-ui.md`; la declaración inicial solo habilita la entrada a la exploración.
- [X] T025 [US1] Implementar compañía, tamaño y edades en `src/ui/Preferences.tsx` con etiquetas/agrupaciones accesibles y errores vinculados; representar los campos de edad apropiados a cada compañía y conservar solo respuestas compatibles, sin pedir género, nacimiento ni edades por integrante.
- [X] T026 [US1] Añadir en `src/ui/Preferences.tsx` las intenciones, el rescate «descansar/activarme/probar algo nuevo/variedad», presupuesto por persona y condiciones excluyentes con «Sin preferencias adicionales» según los contratos; una intención adulta pendiente de rama/confirmación debe impedir enviar una búsqueda incompleta.
- [X] T027 [US1] Añadir los controles base de fecha, franja y duración en `src/ui/Preferences.tsx`, conectados al contexto inyectado y la validación canónica; mostrar la fecha concreta y ofrecer corrección explícita sin sustituir silenciosamente una respuesta inválida. US3 completa los atajos temporales, la hora exacta y el filtro de tipo.
- [X] T028 [US1] Integrar Entry, Preferences, reducer, resumen editable y una presentación básica en `src/app/App.tsx` y `src/ui/Results.tsx`; llamar al único motor `recommend` para mostrar opciones elegibles y sus estados de salida, sin abrir detalles. Mostrar Cartago, reloj de demo, restricciones vigentes y fecha concreta; enfocar errores al envío inválido y permitir editar conservando datos válidos según la historia 1.6 y el contrato UI.
- [X] T029 [US1] Implementar y ejecutar `tests/e2e/express-plan.spec.ts` con los seis escenarios de la historia 1: entrada bloqueada, composiciones/edades, búsqueda familiar, cada rescate hasta resultados reales y edición del resumen; verificar elegibilidad sin abrir detalles, recorrido por teclado y recuperación de errores conservando datos válidos.

**Checkpoint**: US1 funciona de entrada a resultados básicos con el único motor seguro y determinista; su aceptación no depende de completar comparación detallada, refinamientos ni cierre.

## Phase 4: User Story 2 — Comparar opciones que sí puedo realizar (Priority: P1)

**Goal**: Completar las tarjetas comparables y el detalle opcional, explicando desconocidos y recuperación específica ante ausencia de oferta.

**Independent Test**: Inyectar búsquedas válidas y catálogos mixtos mediante el harness; comprobar candidatos compatibles, incompatibles y desconocidos, costos, razones y estados sin coincidencias, sin completar el formulario ni usar refinamientos.

### Tests for User Story 2

- [X] T030 [US2] Escribir `tests/e2e/compare-options.spec.ts` con los seis escenarios de la historia 2 y las matrices de `quickstart.md`: precio grupal de AC01, edad mínima de CT16, condiciones afirmativas/negativas/desconocidas, variedad, ausencia de oferta, catálogo vacío y detalle/regreso; ejecutar al completar T031–T034 y contrastar elegibilidad mediante el dominio, no exigir que todo elegible aparezca entre los tres primeros.

### Implementation for User Story 2

- [X] T031 [US2] Implementar las tarjetas comparables de `src/ui/Results.tsx` con nombre, actividad/ambiente, lugar de muestra, duración, precio individual y total aplicable, horario/fecha, intervalo propuesto, condiciones, razones verificables y datos desconocidos; mantener visibles la identificación de demo y el resumen editable, sin porcentajes ni afirmaciones de disponibilidad real.
- [X] T032 [US2] Consolidar la actualización y presentación de lotes en `src/app/App.tsx` y `src/app/exploration-reducer.ts`, resolviendo [ExplorationSession.criteriaKey](data-model.md#5-explorationsession), [ExplorationSession.seenIds](data-model.md#5-explorationsession) y [ExplorationSession.currentResults](data-model.md#5-explorationsession); mantener clave canónica y añadir vistos solo al mostrarse, nunca durante un cálculo que no llega a pantalla, preparando la continuidad de US4 sin duplicar el motor integrado por US1.
- [X] T033 [US2] Implementar los estados de entrada inválida, sin coincidencias y catálogo vacío en `src/ui/Results.tsx` y su integración en `src/app/App.tsx`; explicar restricciones y proponer cambios realizables que solo se aplican al elegirlos, sin relajar filtros automáticamente ni confundir catálogo vacío con agotamiento de alternativas.
- [X] T034 [US2] Implementar detalle opcional y regreso al mismo lote en `src/ui/ExperienceDetail.tsx`, `src/app/App.tsx` y `src/app/exploration-reducer.ts`, resolviendo [ExplorationSession.activeExperienceId](data-model.md#5-explorationsession); conservar resumen, criterios y resultados, mostrar datos ilustrativos y reservar la elección/cierre para US5.

**Checkpoint**: US2 presenta entre cero y tres opciones elegibles con todos los datos y razones para comparar, permite recuperación específica y conserva el lote al volver del detalle. Ejecutar su suite de navegador y las regresiones del motor de US1.

**Evidencia HU2 — 2026-12-19**: `npm test`: 186 pruebas, nueve archivos, sin fallos; incluye cuatro pruebas nuevas de clave canónica, registro de vistos al presentar, invalidación y continuidad del detalle. `npm run test:e2e`: 24 pruebas Chromium, sin fallos (11 de HU2 y 13 regresiones); sus servidores ejecutan `npm run build`, incluido typecheck. Casos: AC01 40.000/70.000, CT16 0–55/6–55, cada condición true/false/null, precios desconocidos/parciales/gratis y grupal no divisible, variedad, lotes 1/2/3, recuperación explícita, catálogo vacío/inutilizable, determinismo y detalle/regreso. Capturas en `test-results/compare-options-*/`: resultados a 320 px y detalle con ampliación CSS al 200 %, revisados sin desbordamiento horizontal; teclado, foco visible y controles ≥44 px comprobados. Contraste de los colores de texto existentes sobre blanco: mínimo 7,71:1. La ampliación CSS no sustituye la revisión de zoom nativo ni el ensayo con adultos de la validación transversal. No se ejecutan T035 ni fases posteriores.

## Phase 5: User Story 3 — Encontrar algo para el día y la franja elegidos (Priority: P1)

**Goal**: Completar los controles temporales y distinguir actividades/eventos con disponibilidad reproducible en Cartago.

**Independent Test**: Con el instante de demo `2027-01-16T18:00:00-05:00`, variar fecha, franja, hora y estado de los tres eventos usando búsquedas/fixtures directas; comprobar intervalos y exclusiones sin ejecutar refinamientos ni cierre.

### Tests for User Story 3

- [X] T035 [US3] Crear variantes controladas en `tests/fixtures/events.ts` para los escenarios temporales de `quickstart.md`: EV01/EV02/EV03, eventos cancelados/comenzados/vencidos/de otra fecha, medianoche, segundos de Ahora y catálogos mixtos o con un tipo vacío; mantener intacto `docs/Catalogo_Demo_Cartago.csv`.
- [X] T036 [P] [US3] Escribir en `tests/unit/event-availability.test.ts` los casos temporales de aceptación sobre T012/T014: CT03 a 19:00 frente a 19:30, EV01 20:00–21:30 sin hora frente a inicio exacto 19:00/Ahora 18:00, inicio 20:00 frente a 20:00:01, EV02 familiar, hoy+7 frente a hoy+8, fin justo en medianoche frente a cruce y errores por horario incompleto; corregir el dominio si una prueba detecta divergencia del contrato.
- [X] T037 [P] [US3] Escribir `tests/e2e/time-and-kind.spec.ts` para recorrer los escenarios de la historia 3, límites temporales y FR-021 con las fixtures de T035; ejecutar contextos de navegador en distintas zonas horarias y verificar iguales fecha/intervalos locales, conservación de respuestas al filtrar y un máximo de tres resultados.
- [X] T038 [US3] Completar Hoy, Mañana, Elegir día, Ahora y hora exacta opcional en `src/ui/Preferences.tsx`, usando los valores canónicos de [SearchPreferences.dateMode](data-model.md#3-searchpreferences), [SearchPreferences.selectedDate](data-model.md#3-searchpreferences), [SearchPreferences.slot](data-model.md#3-searchpreferences), [SearchPreferences.exactStartMinute](data-model.md#3-searchpreferences) y [SearchPreferences.maxDurationMinutes](data-model.md#3-searchpreferences); mostrar fecha/franja/momento de demo concretos y errores corregibles cuando una edición invalida la hora.
- [X] T039 [US3] Añadir Todos/Actividades/Eventos en `src/ui/Preferences.tsx` y diferenciar horario recurrente de fecha/intervalo de evento en `src/ui/Results.tsx` y `src/ui/ExperienceDetail.tsx`, conforme a [SearchPreferences.experienceKind](data-model.md#3-searchpreferences) y [Experience.kind](data-model.md#2-experience); usar el mismo motor y el mismo estado vacío de US2 para un tipo sin oferta.
- [X] T040 [US3] Integrar cambios temporales y filtro de tipo en `src/app/App.tsx` y `src/app/exploration-reducer.ts`, conservando respuestas compatibles y revalidando las dependientes con el contexto de búsqueda inmutable; ejecutar T036/T037 y comprobar que ningún modo temporal desplaza una hora exacta, pierde segundos de Ahora o cambia por la zona del dispositivo.

**Checkpoint**: US3 completa los controles temporales sobre las reglas compartidas y pasa los escenarios de actividades/eventos del catálogo y sus variantes.

## Phase 6: User Story 4 — Afinar sin repetir la búsqueda (Priority: P1)

**Goal**: Ajustar preferencias, expresar rechazo y explorar alternativas conservando el contexto y explicando el agotamiento.

**Independent Test**: Inyectar una sesión con resultados; registrar «precio», editar el tope, refinar energía/interacción, rechazar/retirar una categoría, pedir alternativas y volver del detalle. Comprobar la matriz de invalidación y reinicio sin recorrer entrada ni elección adulta.

### Tests for User Story 4

- [X] T041 [P] [US4] Escribir en `tests/unit/exploration-refinement.test.ts` la matriz de transiciones de `data-model.md` y del contrato UI: cambios principales frente a energía/interacción y duración/hora/tipo, rechazo/retiro de categoría, clave canónica, vistos, invalidación de detalle/elección, conservación al volver, agotamiento, restauración explícita y borrado total al reiniciar o recargar.
- [X] T042 [P] [US4] Escribir `tests/e2e/refine-exploration.spec.ts` con los cinco escenarios de la historia 4: motivo precio y acceso al criterio, afinidad sin saltar filtros, exclusión explícita de categoría, alternativas sin repetir y recuperación ante agotamiento, detalle/regreso y nueva búsqueda.
- [X] T043 [US4] Implementar la matriz completa de invalidación y retroalimentación en `src/app/exploration-reducer.ts`, resolviendo [ExplorationSession.feedback](data-model.md#5-explorationsession), [ExplorationSession.rejectedCategories](data-model.md#5-explorationsession), [ExplorationSession.criteriaKey](data-model.md#5-explorationsession) y [ExplorationSession.seenIds](data-model.md#5-explorationsession); distinguir los cambios que limpian rechazos de los que los conservan, revocar elecciones incompatibles y no convertir la retroalimentación en un perfil persistente.
- [X] T044 [US4] Añadir Más tranquilo/Más animado y Afinar la experiencia en `src/ui/Results.tsx`, conectados a `src/domain/recommend.ts`: Por mi cuenta, Interactuar durante la actividad y cambio explícito a intención romántica según el contrato; revalidar toda elegibilidad y explicar un resultado sin cambios mediante [SearchOutcome.unchanged](data-model.md#6-recommendation-y-diagnósticos), sin inferir coqueteo.
- [X] T045 [US4] Añadir Qué no te convenció en `src/ui/Results.tsx`, con motivos precio/ambiente/tipo/horario y acceso a revisar el criterio relacionado; excluir una categoría solo tras rechazo explícito, ofrecer retirar ese rechazo y anunciar los cambios sin aplicar una relajación oculta.
- [X] T046 [US4] Implementar Algo diferente, agotamiento y restauración explícita de opciones previas en `src/domain/recommend.ts` y `src/ui/Results.tsx`, usando los vistos de la misma combinación normalizada; no repetir resultados como si fueran nuevos ni confundir agotamiento con ausencia inicial de candidatos.
- [X] T047 [US4] Integrar refinamientos, edición, detalle/regreso y Nueva búsqueda en `src/app/App.tsx`; preservar lote/contexto al volver, reiniciar las alternativas al cambiar criterios y borrar respuestas, ajustes, motivos, exclusiones y elección al reiniciar. Ejecutar T041/T042 y las regresiones del motor para demostrar que todo refinamiento mantiene los filtros estrictos.

**Checkpoint**: La historia 4 conserva lo compatible, invalida lo dependiente y permite continuar o reiniciar sin respuestas ocultas ni alternativas fingidas.

## Phase 7: User Story 5 — Elegir conscientemente una experiencia adulta y cerrar (Priority: P1)

**Goal**: Solicitar ramas adultas solo mediante una elección específica válida y cerrar visualmente la experiencia elegida como demostración.

**Independent Test**: Inyectar búsquedas romántica, íntima de pareja adulta y social para coquetear; comprobar exclusiones sin consentimiento, con consentimiento y tras introducir menores/cambiar compañía. Elegir una opción y verificar el cierre de demo sin operación externa.

### Tests for User Story 5

- [X] T048 [P] [US5] Escribir en `tests/unit/adult-consent.test.ts` pruebas de validación, elegibilidad y reducer para la historia 5.1–5.5: romance/variedad/interacción no habilitan ramas, confirmaciones independientes, intimidad de pareja de dos, compañías admitidas para coqueteo, cambios que revocan consentimiento y limpieza de retroalimentación adulta asociada; incluir los escenarios AC01/EV03 y controles de `quickstart.md`.
- [X] T049 [P] [US5] Escribir `tests/e2e/adult-choice-and-close.spec.ts` con los seis escenarios de la historia 5: rama y confirmación sin preselección, búsquedas adultas válidas, regreso/cambio de rama, aparición de menores y cambio de compañía, elección visual y aviso de cierre sin reserva, pago, contacto ni disponibilidad real.
- [X] T050 [US5] Completar las transiciones de rama/confirmación y su revocación en `src/domain/validate-preferences.ts` y `src/app/exploration-reducer.ts`, resolviendo [SearchPreferences.adultChoice](data-model.md#3-searchpreferences) y [AdultChoice.everyoneAdultConfirmed](data-model.md#3-searchpreferences); conectar la elegibilidad ya protegida de T014 y limpiar resultados, detalle, elección y retroalimentación adulta incompatible sin autorizar otra rama por arrastre.
- [X] T051 [US5] Implementar en `src/ui/Preferences.tsx` la elección explícita Intimidad con mi pareja/Conocer personas y coquetear y la confirmación de todos adultos, con disponibilidad y errores según el contrato UI; mantener separadas las intenciones romántica/adulta y la declaración inicial, y devolver a una intención válida mediante elección del usuario cuando una edición invalida la rama.
- [X] T052 [US5] Implementar `src/ui/ChoiceConfirmation.tsx` con identificación visible de experiencia elegida, Cartago y datos de muestra, aclaración inequívoca de elección de demo y acción para nueva búsqueda; conservar los avisos en detalle/cierre sin enlaces comerciales ni controles de reserva, pago o contacto.
- [X] T053 [US5] Conectar Elegir este parche y cierre en `src/ui/ExperienceDetail.tsx`, `src/app/App.tsx` y `src/app/exploration-reducer.ts`, resolviendo [ExplorationSession.selectedExperienceId](data-model.md#5-explorationsession); registrar únicamente la elección visual de una opción vigente, ejecutar T048/T049 y verificar su invalidación al editar y su borrado al reiniciar.

**Checkpoint**: Pasan consentimiento, revocaciones y cierre; todas las historias P1 están integradas y la elección se comprende como demostración.

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Verificar el recorrido completo, autonomía local, accesibilidad y metas de producto con evidencia trazable.

- [X] T054 [P] Escribir `tests/e2e/accessibility.spec.ts` y `tests/e2e/local-demo.spec.ts` para recorrer las cinco historias, errores y estados vacíos a 320 px, comprobar teclado/foco/nombres accesibles/controles, y registrar o bloquear solicitudes externas durante el uso local; probar el paquete de producción, confirmar ausencia del harness/fixtures de prueba y que recargar reinicia la sesión sin depender de almacenamiento persistente.
- [X] T055 Aplicar la skill `ui-ux-pro-max` al diseño/revisión final de `src/styles.css` y los componentes de `src/ui/`, según el principio II de `.specify/memory/constitution.md`; asegurar una columna, progreso textual, etiquetas, foco visible, región de estado, errores enlazados, controles y contraste de FR-020, y recursos locales. Ajustar los componentes solo donde la revisión o las pruebas aporten evidencia.
- [X] T056 Ejecutar la secuencia de `specs/001-exploracion-guiada/quickstart.md` —preparación limpia con `npm ci`, instalación de Chromium, `npm test`, `npm run build`, `npm run test:e2e` y preview— y registrar comandos, versiones, resultados, integridad del catálogo y medición orientativa del motor en `specs/001-exploracion-guiada/validation.md`; añadir regresión si se corrige una recomendación incorrecta.
- [ ] T057 Verificar manualmente zoom real al 200 %, contraste, 320 px, teclado, foco y recuperación de errores/ausencia de resultados en todos los pasos, usando la skill `ui-ux-pro-max` y el procedimiento de `specs/001-exploracion-guiada/quickstart.md`; registrar navegador, dimensiones, zoom, evidencia por pantalla y limitaciones en `specs/001-exploracion-guiada/validation.md`, sin equiparar automatización con conformidad completa de FR-020/SC-007.
- [ ] T058 Preparar y realizar, con coordinación humana, el ensayo de cinco adultos de Cartago descrito en `specs/001-exploracion-guiada/quickstart.md`; registrar de forma anónima autonomía/tiempos, distinción demo-reserva, razón/relevancia y recuperación ante ausencia de oferta en `specs/001-exploracion-guiada/validation.md`, evaluando SC-001/002/004/005. Si faltan participantes, dejar la tarea pendiente y documentar el bloqueo sin inventar resultados ni declarar aprobados esos criterios.
- [X] T059 Consolidar en `specs/001-exploracion-guiada/validation.md` la cobertura FR-001–021 y SC-001–007 con referencias a pruebas/fixtures y evidencia manual, comprobar la constitución y el recorrido de demo de principio a fin, y actualizar `README.md` y `specs/001-exploracion-guiada/quickstart.md` si la ejecución cambió; distinguir aprobaciones, hipótesis medidas, pendientes y limitaciones antes de entregar.

## Dependencies & Execution Order

### Phase Dependencies

- Setup: T001 → T002/T003/T004 → T005.
- Fundamentos: T006 → pruebas e implementaciones de catálogo, tiempo y elegibilidad; T007 precede T008/T009, T008/T009 preceden T010, T011 precede T012 y T012/T013 preceden T014. T015 usa los tipos, el catálogo validado y las configuraciones de prueba. Toda la fase bloquea la integración de historias.
- En cada historia, preparar primero las pruebas indicadas; ejecutar las pruebas de reglas y corregirlas antes de integrar reglas en la UI. Las pruebas de navegador se ejecutan con la implementación de su historia disponible.
- El cierre transversal requiere las cinco historias. T054 puede escribirse antes de T055; T056 espera las correcciones de T055, T057 usa el build verificado y T059 espera la evidencia disponible de T056–T058. T058 sigue pendiente si no se pudo realizar el ensayo.

### User Story Dependencies

```text
Setup → Fundamentos → US1 → US2 → US3 → US4 → US5 → Validación transversal
```

- US1 usa tipos, validación y elegibilidad compartidos; implementa el motor compartido y su prueba independiente llega a resultados sin necesitar detalle ni cierre.
- US2 integra la entrada de US1; reutiliza el motor único de US1; sus pruebas pueden suministrar preferencias válidas directamente para aislar la presentación y el detalle.
- US3 usa el formulario de US1 y los resultados/detalle de US2; los cálculos temporales seguros ya existen en fundamentos. No posponer su aplicación hasta esta fase.
- US4 usa el flujo y los controles completados por US1–US3; sus pruebas parten de sesiones con resultados y verifican transiciones sin repetir el recorrido de entrada.
- US5 usa la revocación de feedback/alternativas de US4 y el detalle de US2; la denegación de acceso adulto sin consentimiento ya rige desde fundamentos.
- El orden de integración es deliberadamente secuencial porque las historias comparten `Preferences.tsx`, `Results.tsx`, `App.tsx` y el reducer. Las pruebas independientes no significan ausencia de dependencias de implementación.

### Within Each User Story

Pruebas → tipos/validación o reglas afectadas → estado → componentes → integración → ejecución independiente y regresiones. No debilitar restricciones para completar un escenario; usar las variantes controladas de `quickstart.md` cuando corresponda.

### Parallel Opportunities

Tras T001: T002/T003/T004 en archivos distintos. Con fundamentos completos, las parejas de pruebas T016/T017, T018/T019, T036/T037 —después de T035—, T041/T042 y T048/T049 son paralelizables. T024 puede desarrollarse separado de los controles de preferencias una vez acordado el reducer inicial. T054 permite preparar las pruebas transversales mientras se revisa el CSS de T055.

No ejecutar simultáneamente implementaciones que editen `model.ts`, `Preferences.tsx`, `Results.tsx`, `App.tsx` o `exploration-reducer.ts`. Los ejemplos describen oportunidades de implementación para el trabajo posterior.

## Parallel Example: User Story 1

Después de fundamentos, preparar T016/T017 (validación y entrada) y T018/T019 (ranking y contrato del motor) en archivos de prueba diferentes. T022 precede T023 por la composición del motor. Con T021 acordado, T024 en `src/ui/Entry.tsx` puede avanzar separado de T025–T027 en `src/ui/Preferences.tsx`; integrar todo en T028 y ejecutar T029.

## Parallel Example: User Story 2

T030 prepara `tests/e2e/compare-options.spec.ts` antes de completar la UI. Con el contrato de tarjetas acordado y T032 resuelto, la presentación de T031 en `src/ui/Results.tsx` y la parte visual del detalle de T034 en `src/ui/ExperienceDetail.tsx` pueden avanzar en archivos separados; serializar sus integraciones en `App.tsx` y el reducer. Ejecutar T030 al finalizar T031–T034.

## Parallel Example: User Story 3

Completar las fixtures T035; después preparar T036 en `tests/unit/event-availability.test.ts` y T037 en `tests/e2e/time-and-kind.spec.ts` en paralelo. Los controles T038/T039 y su integración T040 avanzan en orden por compartir componentes.

## Parallel Example: User Story 4

Preparar simultáneamente T041 en `tests/unit/exploration-refinement.test.ts` y T042 en `tests/e2e/refine-exploration.spec.ts`; implementar T043 antes de conectar T044–T047. Serializar T044/T045/T046 porque modifican `Results.tsx`.

## Parallel Example: User Story 5

Preparar simultáneamente T048 en `tests/unit/adult-consent.test.ts` y T049 en `tests/e2e/adult-choice-and-close.spec.ts`. Tras fijar las transiciones de T050, los componentes de T051 y T052 pueden desarrollarse en archivos distintos antes de la integración T053.

## Implementation Strategy

### Primer hito: User Story 1

Completar Setup y fundamentos, implementar US1 y verificar entrada, preferencias, resumen y resultados básicos reales. Es el primer hito revisable; la entrega de demo todavía requiere comparación/detalle, controles temporales completos, continuidad, consentimiento y cierre.

### MVP demostrable

Las cinco historias son P1 y pertenecen al alcance acordado. Completar US1–US5 y las verificaciones de la fase final para la demo: preferencias → resultados compatibles → fecha/tipo correctos → refinamiento/continuidad → elección de demo. No declarar una entrega aceptada mientras falten comprobaciones exigidas o participantes para los SC correspondientes.

### Entrega incremental

Después de cada historia, ejecutar su criterio independiente y las regresiones de reglas afectadas; conservar un build local reproducible. US2 aporta comparación, US3 completa la selección temporal, US4 continuidad y recuperación, y US5 consentimiento/cierre. Mantener el catálogo, los contratos y el dominio como fuentes únicas compartidas.

## Notes

- Total: **59 tareas**; Setup **5**, fundamentos **10**, US1 **14**, US2 **5**, US3 **6**, US4 **7**, US5 **6**, cierre transversal **6**.
- Hay **15 tareas marcadas `[P]`**, además de oportunidades condicionadas descritas por fase. La ejecución paralela siempre respeta sus prerrequisitos y la propiedad de archivos.
- Todas las tareas comienzan sin marcar. No se ha implementado la aplicación ni ejecutado su suite al generar este documento.
- La evidencia de aceptación pertenece a `validation.md`; los tiempos objetivo y las métricas con participantes continúan siendo metas hasta observarlos.
