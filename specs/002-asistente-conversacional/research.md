# Research: viabilidad del asistente conversacional

**Fecha**: 2026-12-19. Evaluación de diseño; no equivale a validación de producto ni pruebas del modelo.

## R1 — Reutilizar recomendaciones existentes

**Decision**: IA como intérprete de preferencias; recomendaciones y explicaciones siguen siendo deterministas.
**Rationale**: `src/app/App.tsx:23–45` ya reúne búsqueda y `applyRefinement`; `:98–106` conecta resumen, cálculo y vistas. `src/domain/model.ts:32–47` define preferencias y borrador; `:55–58` define recomendaciones con identificador, razones y carácter ilustrativo. `Results` ya es una superficie fuera de cualquier chat.
**Alternatives considered**: Generar lugares en texto duplica reglas y puede inventar hechos. Buscar en web o ampliar catálogo cambia el producto y no resuelve esta necesidad.

## R2 — Separar borrador y confirmación

**Decision**: Preparar una propuesta en estado conversacional y aplicarla mediante una sola transición validada.
**Rationale**: `exploration-reducer.ts:34–68` hace resets al cambiar preferencias, mientras `:109–112` permite aplicar `refine` de forma conjunta. Llamar a `change` por cada mensaje borraría resultados antes de confirmar. Usar `refine` sin normalización compartida omitiría resets de compañía, edades o fechas.
**Alternatives considered**: Mutar cada campo directamente o crear un segundo estado de resultados aumenta el riesgo de inconsistencia.

## R3 — Respetar convenciones reales

**Decision**: Resolver fechas usando el contexto temporal inyectado y preguntar por valores que no pertenezcan al dominio.
**Rationale**: `validate-preferences.ts:10–15` obtiene fechas del reloj explícito; `:24–27` controla acceso y grupo; `:38–53` trata intención y elección adulta; `:54–69` valida fecha, horario y duración. `model.ts:13` limita presupuesto. «30 mil» no equivale automáticamente a un límite de 40 mil.
**Alternatives considered**: Usar reloj del servidor o aceptar números arbitrarios generaría diferencias con el formulario.

## R4 — Contrato sustituible y salida estructurada

**Decision**: Intérprete que devuelve solo cambios permitidos y estados acotados. Para B, elegir un modelo con salida estructurada y validar su salida en código.
**Rationale**: Esto mantiene el dominio sin dependencia de marca y permite usar la guía local en la demo. Las salidas estructuradas restringen la forma; siguen siendo necesarios controles semánticos, de rechazo, respuesta incompleta y error. Fuente: [Structured model outputs, OpenAI](https://developers.openai.com/api/docs/guides/structured-outputs).
**Alternatives considered**: Parsear prosa con expresiones regulares resulta frágil; un framework de agentes añade capacidad innecesaria.

Gemini es el proveedor elegido por el usuario para T023. La selección de modelo y su habilitación se resuelven en R9 con el corpus, latencia, consumo y controles de datos; la referencia anterior solo ilustra el patrón de salida estructurada.

## R5 — Límites de confianza

**Decision**: El modelo no controla consentimientos, acciones de app ni restricciones de elegibilidad; tampoco recibe herramientas para ejecutarlas.
**Rationale**: Una instrucción de sistema no es una barrera suficiente frente a mensajes que intenten cambiar el comportamiento. Validar formato, aplicar una lista de campos y ejecutar reglas de negocio fuera del modelo limita el impacto. Fuente: [OWASP LLM01: Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/).
**Alternatives considered**: Pedir al modelo que «respete las reglas» sin validación independiente no protege el flujo. Añadir RAG tampoco reemplaza estos controles.

## R6 — Datos y operación

**Decision**: Memoria local, sin logs de cuerpos; B con aviso previo, contexto reducido, credenciales de servidor y revisión de la retención del proveedor.
**Rationale**: No almacenar chats en Parchea no permite prometer que un tercero no retenga texto. Por ejemplo, la documentación de OpenAI distingue estado de aplicación y registros de supervisión; sus controles dependen del servicio y de la cuenta. Fuente: [Data controls in the OpenAI platform](https://developers.openai.com/api/docs/guides/your-data).
**Alternatives considered**: Guardar todo para analítica o enviar el catálogo completo aumenta exposición y consumo sin necesidad de producto.

Registrar únicamente métricas agregadas de duración, código de resultado, contadores y consumo. Desactivar captura de cuerpos también en errores, trazas y hosting. El texto libre puede contener datos personales aunque la app no los solicite; el aviso no debe prometer anonimato.

## R7 — Experiencia y accesibilidad

**Decision**: Diálogo de conversación y resumen; entrega explícita a resultados con cambio de foco.
**Rationale**: La búsqueda `dialog focus return keyboard --domain ux` en `ui-ux-pro-max` devolvió recomendaciones pertinentes de foco visible y controles no ocultos por overlays/chat. Se aplican esas recomendaciones; no se genera un sistema visual nuevo. Foco inicial, contención modal, Escape y restauración se definen como decisiones de interacción del proyecto que deben comprobarse en ejecución.
**Alternatives considered**: Dejar resultados detrás de un panel abierto dificulta comprender que la tarea terminó; duplicar las tarjetas dentro del chat divide la navegación.

## R8 — Validación de utilidad antes de infraestructura

**Decision**: A local para experiencia; B opcional tras piloto y evaluación independiente de interpretación.
**Rationale**: Constitución III exige necesidad validada antes de infraestructura IA; I y restricciones de entrega mantienen demo local. Una conversación de preguntas puede resultar más lenta que el formulario: medir tiempo, finalización y correcciones en ambos recorridos.
**Alternatives considered**: Integrar proveedor primero aumenta trabajo operativo sin demostrar beneficio; quedarse solo con simulación no cumple la eventual expectativa de lenguaje natural libre.

## Incertidumbres y resolución futura

- Aporte real de conversar: piloto de ocho personas; SC-001/002.
- Español coloquial y ambigüedades: corpus de 30 casos con resultados esperados; SC-007.
- Modelo, precio y hosting: decisión T023 en R9; la evaluación no abre por sí sola la puerta B.
- Compatibilidad del panel con teclado móvil y lector de pantalla: comprobaciones de quickstart. No se presume validada por documentarla.

## R9 — T023: Gemini, hosting, datos y presupuesto — 2026-12-19

**Decisión previa a infraestructura:** usar Google Gemini; preseleccionar `gemini-3.5-flash-lite` mediante Gemini Developer API y contrastarlo con `gemini-3.6-flash`. Preferir el candidato de menor costo que supere SC-007 y el objetivo p95 <8 s. La selección es provisional hasta registrar las llamadas reales en `validation.md`. No implementar T024–T028 ni desplegar servicios en esta tarea. T022 sigue siendo requisito independiente para activar B.

### Candidatos y adecuación al corpus

| Candidato | Entrada / salida por millón de tokens, USD, Standard | Decisión documental |
|---|---:|---|
| `gemini-3.5-flash-lite` | 0,30 / 2,50 | Primera opción para extracción acotada; debe resolver búsquedas, correcciones y negaciones del corpus, sin prosa. |
| `gemini-3.6-flash` | 0,75 / 3,75 hasta 2026-12-31; 1,50 / 7,50 desde 2027-01-01 | Comparador de precisión; no usar como fallback automático ni asumir que es más preciso sin medir. |

Ambos son modelos estables con salida estructurada. Se fijan sus IDs; no usar aliases `latest`. Las tarifas de salida incluyen pensamiento. No adoptar `gemini-2.5-flash`, que redirige al reemplazo, ni iniciar un proyecto nuevo con 2.5 Flash-Lite, cuyo acceso está restringido a usuarios existentes. Fuentes consultadas el 2026-12-19: [modelos y ciclo de vida](https://aistudio.google.com/docs/models), [tarifas Standard](https://aistudio.google.com/docs/pricing), [3.5 Flash-Lite](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite), [3.6 Flash](https://aistudio.google.com/docs/models/gemini-3.6-flash).

Protocolo: mismos 30 casos de `tests/fixtures/assistant-cases.ts`, contexto `assistantCaseContext`, borrador permitido de cada caso y ningún resultado esperado en el prompt. S01–S06 y C01–C06 exigen patch exacto; A01–A06 y D01–D06 ejercitan aclaraciones y límites; R01–R06 ejercitan autorizaciones y alcance. Comparar con `expectedModel`, nunca con `expectedLocal`. No ampliar los importes permitidos ni convertir una corrección en una búsqueda desde cero. Se conservan corpus y expectativas sin cambios durante la evaluación.

Configuración inicial: JSON Schema cerrado, `temperature: 0`, pensamiento `minimal`, máximo 4.096 tokens de entrada y 512 de salida total, sin herramientas, grounding, caché explícita ni historial. `minimal` no equivale a pensamiento cero: se contabilizan los tokens facturables reportados. Timeout de 12 s, sin reintentos automáticos. Fuente: [niveles de pensamiento](https://aistudio.google.com/docs/thinking). La salida se valida con el contrato existente; JSON válido no prueba exactitud semántica.

### Hosting elegido para una futura B

**Cloudflare Workers Paid y un Durable Object SQLite para contadores**, con el frontend local conservado. El Worker recibiría la petición y llamaría a Gemini con secreto de servidor; el Durable Object reservaría y reconciliaría presupuesto de forma transaccional antes de cada llamada. Solo guarda contadores operativos, nunca conversaciones. Una indisponibilidad del contador debe cerrar el acceso conectado. Esta elección no crea recursos ni cambia la arquitectura A.

Workers Paid parte de USD 5/mes y ofrece 10 millones de peticiones y 30 millones de ms CPU incluidos; los excesos y Durable Objects tienen facturación propia. El plan Free puede servir una prueba, pero se elige Paid para la operación prevista; un contador en memoria de una instancia no satisface el corte compartido. Un backend Node en otro hosting requeriría además resolver almacenamiento transaccional compartido y su costo; no se añade una base conversacional. Fuentes: [Workers: precios](https://developers.cloudflare.com/workers/platform/pricing/), [Durable Objects: precios](https://developers.cloudflare.com/durable-objects/platform/pricing/), [transacciones SQLite](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/).

La función pública y el control de cuotas quedan para T024/T025. Habrá que verificar ruta/origen, secretos, aborto, concurrencia y fallos antes del despliegue; la latencia directa de la API no mide la ruta navegador–Worker–Gemini.

### Tratamiento de datos y controles

Elegir **Paid Services** para tráfico de personas: proyecto con facturación activa. Google indica que no usa prompts/respuestas de esos servicios para mejorar productos, pero conserva registros para abuso y permite procesamiento internacional. El servicio gratuito permite uso para mejora y revisión humana; queda limitado aquí a datos sintéticos. Las condiciones también restringen clientes dirigidos a, o probablemente usados por, menores de 18 años: verificar el público del modo conectado antes de habilitarlo; la composición del grupo no demuestra la edad de quien usa la app. Fuente: [condiciones de Gemini](https://aistudio.google.com/docs/terms).

La política consultada indica **55 días** de conservación de prompts, contexto y respuestas para detección de abuso, con posible revisión autorizada. No prometer retención cero ni borrado inmediato en Google. Fuente: [abuse monitoring](https://aistudio.google.com/docs/usage-policies).

Antes de enviar, aviso y elección expresa del modo externo, con formulario disponible. Enviar solo mensaje actual, contexto temporal y campos permitidos del borrador; excluir catálogo, edades registradas, autorizaciones, identificadores personales e historial completo. El texto libre todavía puede contener datos personales: no prometer anonimato. Desactivar almacenamiento opcional, datasets compartidos y caché explícita; no usar Files/Interactions persistentes para esta extracción. La aplicación no registra cuerpos, cabeceras de autorización ni errores externos crudos.

Desactivar observabilidad automática del Worker y capturas de cuerpos en errores/trazas; emitir solo códigos, duración y tokens agregados. Los Workers nuevos habilitan observabilidad por defecto, por lo que debe verificarse explícitamente al implementar. Fuente: [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/). Contadores de red con identificador efímero y eliminación al vencer la ventana; no guardar IP cruda. No se asume residencia de datos en Colombia. Una exigencia de residencia o retención cero obliga a reabrir esta decisión antes de activar.

### Presupuesto fijado para el diseño

- **Evaluación T023:** máximo USD 0,50 de Gemini para los dos candidatos y 60 inferencias; no activa hosting ni suscripciones. Cuenta sintética exclusivamente. Sin reintentos automáticos; fallos o timeout se reservan como consumo máximo si falta uso confirmado.
- **Operación futura:** máximo USD 0,50/día UTC de inferencia, más hosting base USD 5/mes. Tope adicional de 100 turnos/día, con las cuotas de sesión/red del contrato. Esto es un límite de diseño y no un cargo autorizado ni una configuración ya desplegada.
- **Escenario, no medición:** 20 conversaciones × 5 turnos × (1.500 tokens de entrada × 0,30 + 150 de salida × 2,50) / 1.000.000 = USD 0,0825/día para Flash-Lite. Esos tokens son supuestos; sustituirlos por consumo real incluyendo pensamiento y fallos cobrados.
- **Reserva por llamada:** Flash-Lite al máximo contractual cuesta `(4.096 × 0,30 + 512 × 2,50) / 1.000.000 = USD 0,0025088`; 100 turnos = USD 0,25088. Para Flash 3.6 reservar con la tarifa de enero: USD 0,009984/turno. Las 30 llamadas a cada uno reservan como máximo USD 0,374784. Comprobar tokens de entrada antes de generar y rechazar exceso.
- **Envelope mensual de diseño:** hasta USD 20,50 para 31 días de inferencia al corte, más USD 5 de margen operativo para excesos del hosting/contadores: USD 25,50 antes de impuestos, divisas y otros servicios. El margen no es un corte garantizado de toda la cuenta. Registrar costos de Durable Objects y revisar tráfico real antes de contratar.
- T025 debe reservar saldo máximo de forma atómica y reconciliar uso real; el corte incluye llamadas en vuelo, fallidas y reintentos manuales. Con uso desconocido no se devuelve la reserva. Un cambio de tarifa/modelo invalida la reserva hasta actualizarla. Las alertas del proveedor no sustituyen el corte de la aplicación. Sin contador disponible o sin saldo: 503 y recorrido local.

**Activación:** NO por ahora. Requiere T022 favorable, evidencia real SC-007 (≥27/30 y cero autorizaciones por texto, hechos inventados o ampliaciones silenciosas), latencia, revisión de audiencia/datos, facturación y controles probados. Registrar resultado, fallos y elección final en `validation.md` antes de comenzar infraestructura.
