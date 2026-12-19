# Tasks: Asistente conversacional opcional

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/assistant.md](contracts/assistant.md).
**Estado**: T001–T019 implementadas; T020 tiene automatización completa y revisión manual pendiente; T021, T029 y T030 completadas para la etapa local. T022 y T023–T028 pendientes. Las tareas B están bloqueadas por evidencia, presupuesto y revisión del proveedor. No se realizaron piloto ni pruebas de modelo. Comprobaciones y limitaciones en `validation.md`.
**Tests**: Necesarios por SC-003/004/005/006/007 y constitución V; no son pruebas de textos o snapshots decorativos.
**Organization**: Trabajo por historia, con fundamentos compartidos y etapa conectada condicional.

## Phase 1: Setup

- [X] T001 Registrar versiones y resultados base de comandos actuales en `specs/002-asistente-conversacional/validation.md`, identificando fallos previos sin adjudicarlos a esta característica; FR-008, SC-004.
- [X] T002 Definir tipos, unión de interpretación y validación de lista permitida en `src/assistant/model.ts` según `contracts/assistant.md`; implementar las definiciones canónicas de `data-model.md`: `AssistantSession.mode`, `AssistantSession.panelOpen`, `AssistantSession.phase`, `AssistantSession.messages`, `AssistantSession.sendCount`, `AssistantSession.activeRequestId`, `AssistantSession.conversationEpoch`, `AssistantSession.baseExplorationRevision`, `AssistantSession.draft`, `AssistantSession.proposal`, `AssistantSession.error`; FR-003/004/011/017/018/019.

## Phase 2: Foundational

- [X] T003 Definir regresiones de equivalencia entre formulario y asistente en `tests/unit/assistant-preparation.test.ts`, cubriendo compañía, edades, grupo, fechas, presupuesto, intención adulta y normalización del borrador; FR-004/005/007/008/011, SC-004.
- [X] T004 Extraer preparación compartida a `src/app/prepare-search.ts` y conectarla en `src/app/exploration-reducer.ts` y `src/app/App.tsx`, conservando reglas y limpieza de feedback/categorías; implementar `PreparedSearchProposal.draft` y `PreparedSearchProposal.preferences` según `data-model.md`; FR-004/005/007/008/011.
- [X] T005 Implementar sesión/revisión separada en `src/assistant/session.ts` y contador de revisión en `src/app/exploration-reducer.ts`; aplicar `AssistantSession.panelOpen`, `AssistantSession.phase`, `AssistantSession.messages`, `AssistantSession.sendCount`, `AssistantSession.activeRequestId`, `AssistantSession.conversationEpoch`, `AssistantSession.baseExplorationRevision`, `AssistantSession.draft`, `AssistantSession.proposal`, `AssistantSession.error` y `PreparedSearchProposal.baseExplorationRevision`, `PreparedSearchProposal.conversationEpoch`, `PreparedSearchProposal.catalogVersion`, `PreparedSearchProposal.temporalContextKey` conforme a `data-model.md`; FR-010/012/017/019.

**Checkpoint**: Normalización y propiedad de campos definidas antes de conectar el chat a resultados.

## Phase 3: User Story 1 — Conversar y llegar a resultados (P1)

**Goal**: Una búsqueda nueva se completa mediante guía local y muestra tarjetas existentes fuera del diálogo.
**Independent Test**: Acceso → guía local → resumen → confirmar → Results → detalle, sin proveedor.

- [X] T006 [US1] Escribir pruebas de contrato local y entrega atómica en `tests/unit/assistant-handoff.test.ts`, con coincidencias, ausencia de coincidencias, borrador inválido y patch prohibido; FR-003/004/007/008/011/018.
- [X] T007 [US1] Implementar guía acotada y preguntas a partir de faltantes en `src/assistant/local-interpreter.ts`; usar `AssistantSession.mode` de `data-model.md` para identificar respuestas predefinidas y derivar texto no admitido a elecciones, sin fingir interpretación libre; FR-003/004/005/014/018.
- [X] T008 [US1] Crear launcher y diálogo `src/ui/AssistantLauncher.tsx` y `src/ui/AssistantPanel.tsx`, enlazar apertura en `src/app/App.tsx` tras gate de acceso; implementar `AssistantSession.panelOpen` según `data-model.md`; FR-001/002/003/009.
- [X] T009 [US1] Integrar preguntas y controles explícitos reutilizables desde `src/ui/Preferences.tsx` en `src/ui/AssistantPanel.tsx`, escribiendo solo en borrador provisional; FR-003/004/005/011.
- [X] T010 [US1] Crear `src/ui/AssistantReview.tsx` con corrección, cancelación y confirmación; implementar `PreparedSearchProposal.changedFields`, `PreparedSearchProposal.preferences` y `AssistantSession.proposal` según `data-model.md`, deshabilitando confirmación inválida; FR-006/007.
- [X] T011 [US1] Conectar confirmación local en `src/app/App.tsx` con preparación, validación, motor y transición `refine`; cerrar diálogo y enfocar encabezado de `src/ui/Results.tsx`; FR-007/008/009, SC-002/004.

**Checkpoint**: Búsqueda nueva independiente del modo conectado. Completar US2/US3 antes del piloto público.

## Phase 4: User Story 2 — Ajustar una exploración (P1)

**Goal**: Usar preferencias activas, revisar ajustes y evitar propuestas obsoletas.
**Independent Test**: Desde resultados pedir cambio, cancelar, editar manualmente, reabrir y confirmar un resumen actualizado.

- [X] T012 [US2] Definir pruebas de edición concurrente, cambios sin coincidencias y conservación de resultados en `tests/unit/assistant-refinement.test.ts`; FR-005/006/008/010/019, SC-003/004.
- [X] T013 [US2] Implementar apertura contextual y rebase explícito en `src/assistant/session.ts`, aplicando `AssistantSession.baseExplorationRevision`, `AssistantSession.draft` y `PreparedSearchProposal.baseExplorationRevision` según `data-model.md`; invalidar aun cuando criteriaKey no cambió; FR-010/019.
- [X] T014 [US2] Integrar refinamientos desde conversación en `src/app/App.tsx`, con preparación compartida, aclaraciones de presupuesto y resets existentes de feedback/categorías, sin mutar al cerrar; FR-005/006/007/008/010.
- [X] T015 [US2] Añadir recorrido desde resultados/detalle/elección y regresiones de volver/restaurar en `tests/e2e/assistant.spec.ts` y composición en `src/app/App.tsx`; FR-008/010, SC-003/004.

## Phase 5: User Story 3 — Control, errores y autonomía local (P1, etapa A)

**Goal**: Mantener acceso, límites y recuperación frente a fallos sin perder resultados.
**Independent Test**: Interrumpir, cerrar, reiniciar, enviar entradas inválidas y completar el flujo sin red con teclado.

- [X] T016 [US3] Crear pruebas de respuestas fuera de orden, cierre, timeout y reinicio en `tests/unit/assistant-session.test.ts`; FR-012/013/017/019, SC-003.
- [X] T017 [US3] Completar cancelación, reintentos, límites y descarte de turnos en `src/assistant/session.ts`; implementar `AssistantSession.activeRequestId`, `AssistantSession.conversationEpoch`, `AssistantSession.sendCount`, `AssistantSession.messages`, `AssistantSession.error` y `AssistantSession.phase` según `data-model.md`; FR-012/013/017/019.
- [X] T018 [US3] Completar derivación a controles nativos y alternativa al formulario en `src/ui/AssistantPanel.tsx` y `src/app/App.tsx`, conservando propiedad de autorizaciones y resultados; FR-002/011/013/018.
- [X] T019 [US3] Ajustar diálogo, safe area, teclado móvil, foco y anuncios accesibles en `src/ui/AssistantPanel.tsx` y `src/styles.css`; comprobar launcher y transición a Results; FR-001/009/016, SC-006.
- [ ] T020 [US3] Completar `tests/e2e/assistant.spec.ts` con red externa bloqueada, recorrido de teclado, límites y cancelaciones, y registrar comprobación manual de zoom/lector de pantalla en `specs/002-asistente-conversacional/validation.md`; FR-011/012/013/014/016/017/019, SC-003/004/005/006.

## Phase 6: Puerta de utilidad y preparación de evaluación

- [X] T021 Preparar 30 casos sintéticos con resultados esperados en `tests/fixtures/assistant-cases.ts` y registrar criterios en `specs/002-asistente-conversacional/validation.md`; separar guía acotada y precisión de un modelo futuro; FR-005/011/018/020, SC-007.
- [ ] T022 Ejecutar piloto de ocho personas y comparación alternada con formulario; registrar métricas agregadas, correcciones y decisión de necesidad en `specs/002-asistente-conversacional/validation.md`; FR-020, SC-001/002. Si no se cumplen umbrales, no iniciar tareas B.

## Phase 7: User Story 3 — Interpretación conectada opcional (P1, etapa B condicional)

**Gate**: T022 con evidencia favorable. T023 resuelve proveedor, hosting, presupuesto diario y tratamiento de datos antes de escribir infraestructura. El desarrollo B es contingente y no forma parte del MVP local.
**Independent Test**: Con servidor habilitado, interpretar corpus y completar búsqueda; con servidor deshabilitado o sin cuota, conservar formulario y guía local identificada.

- [ ] T023 [US3] Evaluar candidatos de modelo con corpus sintético, revisar retención y controles, elegir hosting y fijar presupuesto diario en `specs/002-asistente-conversacional/research.md`; registrar decisión de activación en `specs/002-asistente-conversacional/validation.md`; FR-015/020, SC-007.
- [ ] T024 [US3] Implementar endpoint opcional `server/assistant/interpret.ts` con esquema cerrado, lista de campos, contexto reducido, timeout, límites de tokens, sin herramientas y secretos solo de servidor según `contracts/assistant.md`; FR-004/005/011/013/015/018.
- [ ] T025 [US3] Implementar cuotas de sesión/red, concurrencia y corte diario compartido con reserva/reconciliación en `server/assistant/limits.ts`, más pruebas en `tests/integration/assistant-limits.test.ts`; no registrar cuerpos ni errores externos crudos; FR-015/017/020.
- [ ] T026 [US3] Implementar `src/assistant/http-interpreter.ts` con verificación de respuesta y aborto, reusando `AssistantSession.activeRequestId`, `AssistantSession.conversationEpoch` y `AssistantSession.mode` según `data-model.md`; FR-013/014/019.
- [ ] T027 [US3] Integrar selección explícita de modo, aviso de envío externo, errores y desactivación en `src/ui/AssistantPanel.tsx` y `src/app/App.tsx`, manteniendo `AssistantSession.mode` conforme a `data-model.md`; FR-013/014/015/020.
- [ ] T028 [US3] Ejecutar corpus contra modelo fijado y probar errores, rechazo, salida incompleta y presupuesto en `tests/integration/assistant-http.test.ts`; registrar versión, exactitud, tokens y latencia sin chats reales en `specs/002-asistente-conversacional/validation.md`; FR-013/015/018/019/020, SC-007. No exponer B si falla el umbral.

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T029 Revisar V01–V14, ejecutar comprobaciones de reglas afectadas, build y E2E del alcance efectivamente construido y registrar resultados con limitaciones en `specs/002-asistente-conversacional/validation.md`; FR-001–FR-020, SC-003/004/005/006/007. Marcar B como no aplicable si su puerta sigue cerrada, sin contarlo como aprobado.
- [X] T030 Actualizar `README.md` y `specs/002-asistente-conversacional/quickstart.md` con funcionamiento real, comandos disponibles, modo demo y límites del alcance entregado; FR-014/015/020.

## Dependencies & Execution Order

`T001–T005 → US1 → US2 → US3-A → T021/T022 → decisión B → US3-B → cierre`.

US1 es el primer incremento demostrable; US2 y US3-A completan el MVP local. Cada historia tiene su prueba independiente sobre los fundamentos previos. T029/T030 se ejecutan al cerrar A y se actualizan si posteriormente se entrega B. No se ejecutan tareas B para cumplir formalmente el listado cuando la puerta no se ha abierto.

## Parallel Examples

- US1: después de T005, definir pruebas T006 y trabajar los componentes de T008 en paralelo; integrar después T007/T009/T010/T011 según dependencias. T008 tiene cambios en App y debe coordinarse antes de T011.
- US2: preparar T012 mientras se implementa T013; T014/T015 comparten integración en App y se realizan secuencialmente.
- US3: preparar T016 mientras se revisa UX de T019; T017/T018/T020 dependen de esa definición. En B, pruebas de cuotas y corpus pueden prepararse mientras se construye el endpoint; la ejecución usa servidor ya disponible.

Estos son posibles órdenes de trabajo, no instrucciones de lanzar agentes durante esta evaluación. No hay marcadores [P] en tareas que comparten archivos o dependencias todavía incompletas.

## Implementation Strategy

Entregar primero A con los tres recorridos y validar utilidad. Elegir B por evidencia de lenguaje natural y comprobarla separadamente. Mantener cada tarea desmarcada hasta tener código y evidencia de su alcance; documentación y planificación no cuentan como implementación.
