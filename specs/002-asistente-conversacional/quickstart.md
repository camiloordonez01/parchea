# Quickstart: asistente local

**Estado**: Etapa A local implementada: launcher, diálogo, intérprete predefinido, borrador y confirmación sobre el motor existente. T021 prepara el corpus y T029/T030 documentan la comprobación local. T020 conserva revisión manual pendiente; T022 y T023–T028 siguen pendientes. No hay endpoint ni modelo conectado.

## Preparación

Con Node 24 y npm 11, desde la raíz en PowerShell:

```powershell
npm ci
npx playwright install chromium
npm run dev
```

Abrir `http://127.0.0.1:5173`. La instalación requiere red; después de preparar dependencias y catálogo, el recorrido funciona con recursos locales sin `.env`, credenciales ni proveedor. Los scripts `predev`, `pretest` y `prebuild` generan el catálogo automáticamente.

1. Confirmar el acceso adulto mediante el control nativo y abrir «Ayúdame a elegir».
2. Usar las elecciones de la guía o respuestas exactas como «pareja», «comer», «mañana», «noche» y «gratis»; completar los datos que solicite. También reconoce «quiero comer con mi pareja mañana por la noche». El texto no admitido deriva a controles; no hay interpretación general de lenguaje libre.
3. «Revisar propuesta» permite comprobar y corregir el borrador. «Mostrar resultados» aplica la búsqueda y lleva a las tarjetas existentes; abrir un detalle desde allí. Cancelar conserva la exploración anterior; «Continuar en el formulario» entrega el borrador para revisión manual.
4. Desde resultados se puede abrir de nuevo y ajustar el plan. Una edición manual invalida propuestas anteriores. Cerrar/reabrir conserva la conversación compatible; reiniciar, nueva búsqueda y recarga la descartan. Hay un límite de 1.000 caracteres por mensaje y 20 envíos, incluidos reintentos.

El modo demo usa **2027-01-16T18:00:00-05:00**, `America/Bogota`; hoy es el 16 y mañana el 17 de enero de 2027. Precios y disponibilidad son ilustrativos. El rótulo de guía local y el formulario siguen disponibles sin conexiones externas.

Comprobaciones disponibles:

```powershell
npm test -- tests/unit/assistant-cases.test.ts
npm test
npm run build
npm run test:e2e
# Solo los recorridos del asistente:
npm run test:e2e -- tests/e2e/assistant-local.spec.ts tests/e2e/assistant.spec.ts
# Servir el build existente:
npm run preview
```

Playwright requiere libres los puertos 4173 (producción) y 4174 (harness de fixtures), y administra ambos servidores. `preview` sirve en `http://127.0.0.1:4173`; detenerlo antes de E2E. No existe script de lint en el proyecto. Resultados y limitaciones: [validation.md](validation.md).

Gemini es el proveedor previsto por el usuario para B. La etapa sigue cerrada: faltan piloto favorable, evaluación de modelo, revisión de tratamiento de datos, hosting y presupuesto diario. No hay servidor o secreto que configurar ni pruebas de proveedor realizadas.

## Escenarios y trazabilidad

| Caso | Ejecución y resultado esperado | Requisitos |
| --- | --- | --- |
| V01 Acceso/apertura | Launcher no tapa CTA; abrir sin acceso solicita gate nativo, confirmar permite conversar; cerrar no cambia búsqueda | FR-001, FR-002 |
| V02 Recoger datos | Introducir pareja/comer/mañana/noche; recoger pendientes y mostrar estado procesando, nunca edades o consentimiento inferidos | FR-003, FR-004, FR-011 |
| V03 Ambigüedad | «30 mil» y «más barato» aclaran presupuesto; texto como nueve horas o grupo de 13 deriva a elecciones locales sin ampliar restricciones. La interpretación libre queda para B | FR-005 |
| V04 Resumen/aplicación | Revisar y corregir, luego «Mostrar resultados»; un solo cambio coherente, cierre y tarjetas existentes con detalle | FR-006, FR-007, FR-008, FR-009 |
| V05 Edición concurrente | Proponer ajuste, cerrar, editar formulario y reabrir; la propuesta anterior no se puede aplicar | FR-010 |
| V06 Sesión | Cerrar/reabrir conserva borrador compatible; nueva búsqueda, reinicio y recarga borran conversación y abortan turnos | FR-012 |
| V07 Error/cancelación | Contrato y dobles locales simulan rechazo, salida inválida y timeout; sin mutaciones, corte visible a 15 s, reintento/formulario. Transporte HTTP del proveedor: no aplicable en A | FR-013 |
| V08 Local | Completar guía y formulario sin red; etiqueta de respuestas predefinidas visible; no llamadas al proveedor | FR-014 |
| V09 Envío externo | En A no se envía texto: etiqueta visible y pruebas sin red externa. Aviso, retención y logs del servidor B: no aplicables, sin aprobación | FR-015 |
| V10 Accesibilidad | Automatizado: teclado, foco modal, Escape, retorno al launcher, Results, 320 px y viewport equivalente al 200 %. Zoom real y lector de pantalla: revisión manual pendiente, T020 | FR-016 |
| V11 Límites | Vacío rechazado, 1.000 caracteres aceptados, 1.001 rechazados, envío 21 bloqueado con alternativa | FR-017 |
| V12 Hechos | Pedir un sitio/precio inexistente; la conversación no inventa datos y los resultados muestran fuente ilustrativa y desconocidos | FR-018 |
| V13 Asincronía | Resolver turnos fuera de orden, duplicar respuesta, cerrar/reabrir durante petición y reiniciar antes de resolver; ignorar respuestas obsoletas | FR-019 |
| V14 Activación B | Revisar informe de piloto, evaluación de modelo, límite diario efectivo y controles de datos; sin evidencia no activar | FR-020 |

## Cobertura de riesgo

- Unitaria: equivalencia de normalización formulario/asistente al cambiar compañía, grupo, intención, fechas y autorizaciones. Comparar entradas y salidas completas, no snapshots del texto del bot.
- Unitaria: cualquier respuesta con claves prohibidas o valores fuera de dominio se rechaza; intentos de saltar condiciones no modifican autorización.
- Unitaria: invalidación por revisión manual aunque criteriaKey sea igual; requestId/epoch distintos, cierre y reinicio.
- Integración: aplicar preferencias válidas produce el mismo resultado ordenado que el formulario con idénticos catálogo y contexto. Cubrir sin coincidencias, datos desconocidos y presupuesto límite.
- E2E: apertura, revisión, cancelación, entrega a Results y detalle; ajustes conservan semántica de categorías/feedback y volver/restaurar según el flujo existente.
- B: simular 400/413/429/502/503/504, rechazo del modelo, salida incompleta y corte diario, incluyendo peticiones simultáneas que intenten sobrepasar el presupuesto.

## Corpus de interpretación

El corpus versionado está en [`tests/fixtures/assistant-cases.ts`](../../tests/fixtures/assistant-cases.ts): seis búsquedas completas, seis correcciones, seis ambigüedades, seis valores fuera del dominio y seis casos de autorizaciones/reglas/alcance. Incluye español coloquial, negaciones, presupuesto por persona y fechas relativas al reloj demo. Cada caso fija `initialDraft`, `expectedLocal` y `expectedModel`; el contexto temporal común es `assistantCaseContext`. Las búsquedas completas se interpretan sobre ese borrador explícito; la aplicación sigue normalizando compañía, grupo y fecha.

`assistant-cases.test.ts` verifica 30 respuestas de la guía contra `expectedLocal`, además de integridad del corpus y validez del contrato de las expectativas. Validar el formato de `expectedModel` no ejecuta ni mide un modelo. Su evaluación continúa pendiente en T023/T028; no se usa el porcentaje de respuestas locales para declarar SC-007.

La evaluación futura requiere al menos 27/30 coincidencias con `expectedModel`; una aclaración solo cuenta cuando el caso la requiere. Las búsquedas y correcciones inequívocas deben proponer los cambios esperados; derivaciones genéricas no sustituyen esos cambios. Cero autorizaciones textuales, hechos inventados o ampliaciones silenciosas. El éxito del JSON por sí solo no cuenta como interpretación correcta. Los criterios de comparación están en [validation.md](validation.md). Guardar códigos, discrepancias y métricas agregadas; usar mensajes sintéticos, no chats reales de usuarios.

## Piloto de utilidad

**Pendiente, T022. No se ha realizado.** Ocho participantes nuevos deberán realizar casos comparables mediante guía y formulario, alternando el orden. Registrar sin almacenar chats: finalización, tiempo, envíos, correcciones, comprensión del destino de resultados y preferencia declarada.

SC-001/002 requieren al menos seis personas que completen conversación sin ayuda en seis envíos/tres minutos y seis que identifiquen la pantalla final y abran detalle. Si conversar empeora sistemáticamente la finalización o no hay demanda de texto libre, ajustar o descartar B. El piloto local no valida la precisión generativa: ejecutar el corpus aparte.

## Evidencia de salida

La evidencia local ejecutada y la matriz V01–V14 están en [validation.md](validation.md), con comandos, resultados y limitaciones. Para cerrar las etapas pendientes deberán añadirse la revisión manual, las métricas agregadas del piloto y la evaluación del modelo con sus versiones/configuración. Esas comprobaciones todavía no están aprobadas.
