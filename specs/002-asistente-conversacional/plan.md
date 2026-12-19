# Implementation Plan: Asistente conversacional opcional

**Branch**: Sin rama creada; `setup-plan` identifica la característica como `002-asistente-conversacional`.
**Date**: 2026-12-19 | **Spec**: [spec.md](spec.md)
**Status**: Diseño y evaluación; ninguna funcionalidad implementada en esta entrega.

## Summary

La propuesta es viable: la conversación recoge o ajusta preferencias y la app sigue calculando y mostrando recomendaciones. Su valor esperado es ayudar a quien no sabe cómo expresar su búsqueda; falta comprobar que reduzca fricción respecto del formulario.

El recorrido será: botón flotante → conversación → resumen editable → «Mostrar resultados» → cierre del panel y resultados habituales. No se mostrarán tarjetas alternativas dentro del chat. No se harán reservas ni elecciones automáticas.

Se recomienda avanzar en dos etapas: A, guía local claramente identificada para validar experiencia; B, interpretación de texto con IA externa opcional, condicionada a evidencia de utilidad. A no ofrece comprensión libre equivalente a B: acepta elecciones y ejemplos acotados y explica sus límites. La solicitud de evaluar esta idea no se toma como evidencia de utilidad validada.

## Technical Context

**Language/Version**: Mantener TypeScript 7.0.2 y React 19.3.1 declarados actualmente; Node.js 24 según el plan existente.
**Primary Dependencies**: React, Vite 8.4.3, Vitest 5.1.2 y Playwright existentes. A no añade paquetes. B necesitará una función de servidor y un adaptador de proveedor; el modelo se elegirá mediante evaluación, sin fijar una marca en el dominio.
**Storage**: Mensajes y propuestas en memoria del navegador; sin base de datos conversacional. B usa contadores operativos del hosting para cuotas, sin cuerpos de mensajes.
**Testing**: Vitest para contrato, normalización y transiciones; Playwright para recorrido y accesibilidad. Piloto de ocho personas y corpus de 30 peticiones. Estas pruebas están propuestas, no ejecutadas.
**Target Platform**: Web móvil y escritorio; mínimo 320 px, zoom al 200 %, teclado y lector de pantalla.
**Project Type**: SPA existente; endpoint opcional únicamente en B.
**Performance Goals**: Apertura local objetivo p95 <200 ms; guía local p95 <500 ms; interpretación conectada objetivo p95 <8 s en corpus controlado. Corte visible de turno a los 15 s; estas cifras son objetivos por medir.
**Constraints**: Demo sin credenciales ni red; ninguna clave en cliente; motor determinista intacto; sin almacenamiento de chats; autorizaciones fuera del modelo.
**Scale/Scope**: Una conversación activa por pestaña, 20 envíos, 1.000 caracteres por mensaje; Cartago y catálogo ilustrativo existentes. Sin RAG, base vectorial, framework de agentes, streaming ni herramientas ejecutables por el modelo.

## Constitution Check

| Principio | Antes del diseño | Después del diseño |
| --- | --- | --- |
| I. Simplicidad y demo autónoma | Aplicable | PASS: A funciona localmente; B es opcional y posterior a validación |
| II. Móvil y accesibilidad | Aplicable | PASS de diseño: diálogo, foco, 320 px, zoom y controles; ejecución pendiente |
| III. Reglas separadas y evolución IA | Aplicable | PASS: intérprete sustituible, propuesta validada, cálculo determinista; sin infraestructura IA implementada |
| IV. Datos ilustrativos y honestos | Aplicable | PASS: catálogo y razones existentes, sin recomendaciones generadas ni relajación automática |
| V. Pruebas de reglas con riesgo | Aplicable | PASS de planificación: regresiones y escenarios definidos; ejecución exigida antes de integrar |

No se propone modificar la constitución. Construir ahora un backend obligatorio o depender del proveedor para la demo incumpliría los principios I y III. El modo conectado queda bloqueado hasta satisfacer su puerta de activación.

## Project Structure

### Documentation (this feature)

```text
specs/002-asistente-conversacional/
  spec.md
  plan.md
  research.md
  data-model.md
  quickstart.md
  tasks.md
  contracts/assistant.md
  checklists/requirements.md
```

### Source Code (repository root)

Rutas propuestas; todavía no existen como parte de esta característica:

```text
src/assistant/model.ts                 contratos y tipos de conversación
src/assistant/session.ts               transición y vigencia de propuestas
src/assistant/local-interpreter.ts     guía local explícitamente acotada
src/assistant/http-interpreter.ts      solo B
src/app/prepare-search.ts              normalización y preparación compartidas
src/ui/AssistantLauncher.tsx
src/ui/AssistantPanel.tsx
src/ui/AssistantReview.tsx
server/assistant/interpret.ts          solo B; adaptar al hosting elegido
server/assistant/limits.ts             cuotas/corte compartido, solo B
tests/unit/assistant-*.test.ts
tests/e2e/assistant.spec.ts
tests/fixtures/assistant-cases.ts
tests/integration/assistant-*.test.ts   solo B
```

Modificar después `App.tsx`, `exploration-reducer.ts` y estilos para componer el asistente y centralizar preparación. Conservar componentes `Results`, detalle y motor de dominio.

**Structure Decision**: Agregar una capacidad pequeña junto a la app. No crear un segundo motor ni un sistema de agentes. El servidor propuesto solo interpreta texto; no recomienda ni recibe el catálogo.

## Diseño de integración

1. **Separar estado conversacional y aplicado.** Una sesión del asistente contiene mensajes y un `PreferenceDraft` provisional. Abrir, escribir, procesar, revisar o cerrar no despacha `change` sobre la exploración activa. Cerrar cancela el turno pendiente y conserva el borrador local.
2. **Compartir preparación de preferencias.** Extraer a `prepare-search.ts` las normalizaciones dependientes hoy de `change` y `applyRefinement`: compañía, edades, grupo, fechas relativas, intención, autorizaciones invalidadas y feedback. Reutilizarlas desde formulario y asistente. No basta con enviar el texto interpretado directamente a `refine`, porque este solo fusiona el patch y no repite todos los resets de `change`.
3. **Interpretar cambios acotados.** `AssistantInterpreter` recibe texto, borrador permitido y contexto temporal; devuelve un delta, una aclaración o una derivación a controles nativos. La app verifica claves, enumeraciones y límites. El adaptador no devuelve experiencias, acciones de reducer, HTML ni autorizaciones.
4. **Recoger datos pendientes.** Las preguntas se seleccionan con reglas locales a partir de campos faltantes y errores reales. Edades y confirmaciones adultas se obtienen con controles explícitos reutilizados sobre el borrador provisional. Una opción adulta deriva al flujo nativo y no se procesa como autorización textual.
5. **Revisar.** Un resumen presenta todas las preferencias y resalta los cambios; los valores no soportados requieren elección. El servidor nunca determina que el resumen está listo: lo determina `validatePreferences` local.
6. **Aplicar una vez.** Confirmar exige revisar la revisión de exploración, normalizar de nuevo, validar, llamar a `recommend` con catálogo/contexto vigentes y construir `criteriaKey`. Una única transición `refine` recibe estado normalizado y resultado preparado, con resets coherentes de categorías/feedback. Si no hay coincidencias se aplica ese estado explícito. La UI cierra el panel y enfoca `Results`.
7. **Invalidar respuestas obsoletas.** `explorationRevision` cambia con preferencias, contexto, catálogo, reinicio y navegación que invalide la propuesta. `conversationEpoch` cambia al reiniciar conversación/búsqueda. Comprobar ambos y `requestId` al recibir y al confirmar. `criteriaKey` solo no detecta ediciones manuales todavía no aplicadas. Un cierre aborta el turno, sin aplicar cambios tardíos.

### Panel y navegación

- Botón flotante con texto accesible y área mínima de 44 px; respetar safe area y no tapar CTA ni foco.
- En móvil, diálogo con espacio para teclado virtual; en escritorio, panel lateral que también se comporta como diálogo modal. Mantener el patrón de foco y Escape en ambos tamaños.
- Abrir enfoca título/entrada; Tab permanece en el diálogo mientras sea modal. Cerrar devuelve foco al launcher. Aplicar mueve el foco al encabezado de resultados una vez desmontado el panel.
- Estado accesible breve para procesando, error y actualización; evitar anunciar repetidamente todo el historial. Respetar reducción de movimiento.
- Acciones visibles: cerrar, enviar, corregir, mostrar resultados y continuar con formulario. El formulario debe recibir únicamente un borrador que la persona elija trasladar, sin reemplazar resultados antes de su confirmación.

## Evaluación de alternativas y esfuerzo

| Alternativa | Ventaja | Límite | Decisión |
| --- | --- | --- | --- |
| Guía local con elecciones | Valida flujo sin dependencia externa | Comprensión libre limitada | Etapa A, indicando que es predefinida |
| IA como intérprete + motor existente | Texto natural y reglas consistentes | Requiere servidor, consumo y evaluación | Etapa B recomendada si A demuestra utilidad |
| Chat que recomienda directamente | Prototipo visual rápido | Duplica reglas y puede inventar hechos | Descartada |
| RAG o agentes con herramientas | Más capacidades futuras | Complejidad sin necesidad en este catálogo | Fuera de alcance |

Complejidad estimada **media**. El launcher y el panel son sencillos; la mayor dificultad está en normalización compartida, consentimiento, revisiones concurrentes, accesibilidad y evaluación del lenguaje.

Estimación orientativa para una persona familiarizada con el código: A, 4–6 días de desarrollo; piloto, 1–2 días de trabajo más disponibilidad de participantes; B, 3–5 días adicionales con hosting disponible. No son compromisos: las estimaciones no incluyen compra/configuración organizacional del servicio ni despliegue productivo. Reestimar al desglosar tareas.

Costo conectado: `conversaciones × turnos × (tokensEntrada × tarifaEntrada + tokensSalida × tarifaSalida) / 1.000.000 + hosting`, si las tarifas se expresan por millón de tokens. Medir tokens reales y fallos cobrados; no fijar un valor monetario sin modelo, tráfico y presupuesto. No enviar catálogo ni historial completo reduce contexto.

## Fases y puertas de avance

- **Fase 0 — evaluación, completada documentalmente**: requisitos, revisión del código, alternativas y contratos. Sin mediciones de usuarios o proveedor todavía.
- **Fase A1 — integración local propuesta**: normalización compartida, sesión del asistente, guía acotada, resumen y entrega a resultados.
- **Fase A2 — validación propuesta**: regresiones, accesibilidad y piloto SC-001/002. Comparar los mismos casos con el formulario, alternando orden y sin guardar conversaciones. Registrar tiempo, finalización, preferencias corregidas y percepción de utilidad.
- **Puerta B**: alcanzar SC-001/002, documentar qué peticiones justifican interpretación libre, elegir modelo con corpus SC-007, fijar presupuesto/límite diario y revisar retención del proveedor. La guía predefinida valida interacción, no demuestra precisión del modelo.
- **Fase B propuesta**: servidor opcional y adaptador conectado; evaluar SC-007 antes de exponerlo. Interruptor de desactivación y formulario siempre disponibles. Si no alcanza los umbrales, conservar A y ajustar diseño.

## Phase 0: Research

Decisiones y fuentes en [research.md](research.md). La inspección profunda de `App.tsx` y `exploration-reducer.ts` se delegó a `pal`; se verificaron símbolos y reglas mediante búsquedas dirigidas. Se consultaron fuentes oficiales sobre salidas estructuradas, límites de confianza y retención, y `ui-ux-pro-max` para foco visible y widgets que no oculten controles.

No quedan decisiones técnicas necesarias sin resolver para A. Proveedor, hosting y monto de presupuesto se resolverán antes de B, sin introducirlos como dependencias de A.

## Phase 1: Design & Contracts

- [data-model.md](data-model.md): propiedad de campos, sesión, revisión y transiciones.
- [contracts/assistant.md](contracts/assistant.md): intérprete, entrega a app y endpoint opcional.
- [quickstart.md](quickstart.md): validación futura y trazabilidad de los 20 requisitos.

La segunda revisión de constitución mantiene los resultados de la tabla. El diseño no agrega infraestructura externa ni cambia comportamiento ejecutable en esta entrega. [tasks.md](tasks.md) desglosa el trabajo futuro y es la entrada del análisis de consistencia previo a implementar. Todas las tareas siguen pendientes.

## Complexity Tracking

No hay excepciones constitucionales. Cada elemento adicional tiene una necesidad: sesión separada para no mutar resultados al conversar; normalización compartida para equivalencia; revisiones para respuestas tardías; servidor únicamente para custodiar credenciales y cuotas en B. No se justifican base conversacional, memoria persistente o framework de agentes.
