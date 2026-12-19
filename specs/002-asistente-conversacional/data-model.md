# Data Model: sesión conversacional propuesta

Estos tipos y estados son diseño futuro; las entidades de dominio actuales conservan sus contratos.

## AssistantSession

- `mode`: `local-guided | connected`; etiqueta visible, sin cambiar silenciosamente de modo tras un error.
- `panelOpen`: apertura independiente del estado de exploración.
- `phase`: `collecting | interpreting | reviewing | applying | failed`.
- `conversationEpoch`: identificador nuevo al reiniciar; invalida todo turno anterior.
- `messages`: mensajes `user | assistant`, texto plano, máximo 1.000 caracteres por entrada de usuario.
- `sendCount`: máximo 20 envíos de usuario por conversación; reintentar consume un nuevo envío y se informa.
- `activeRequestId`: identificador del único turno en curso; null cuando no existe.
- `baseExplorationRevision`: revisión de la exploración desde la que se abrió/rebasó el borrador.
- `draft`: `PreferenceDraft` provisional, completo o incompleto.
- `proposal`: resumen validado o null, ligado a revisión, contexto temporal y versión de catálogo.
- `error`: código normalizado y posibilidad de reintento; sin mensajes técnicos del proveedor.

## Propiedad de campos

| Datos | Quién puede proponerlos | Quién confirma/valida |
| --- | --- | --- |
| Compañía, grupo, intención general, fecha, horario, duración, presupuesto, condiciones y afinidades | Usuario mediante texto/elecciones; intérprete con lista permitida | Persona revisa; reglas de dominio validan |
| Edades y confirmación organizadora | Controles nativos explícitos | Persona y reglas existentes |
| `adultChoice` e intenciones de rama adulta | Controles nativos; texto solo puede pedir derivación | Persona y reglas existentes |
| `selectedDate` derivada de hoy/mañana | Normalización de la app usando `TemporalContext` | Validación de dominio |
| `criteriaKey`, resultado, IDs y razones | Solo app/motor | Reglas existentes |
| `phase`, revisiones, cuota y requestId | Solo control de sesión | Código de la app/servidor |

No interpretar el tipo `PreferenceDraft` como permiso para aceptar cualquiera de sus claves desde el proveedor. La lista del contrato es más restringida. Los controles de edades/autorizaciones actúan sobre el borrador provisional sin despachar cambios destructivos a la búsqueda aplicada.

## PreparedSearchProposal

- `draft`: resultado de normalización compartida; no fusionar nuevamente un patch crudo al aplicar.
- `preferences`: `SearchPreferences` obtenido solo si `validatePreferences` acepta el borrador.
- `baseExplorationRevision`, `conversationEpoch`, `catalogVersion`, `temporalContextKey`: referencias de vigencia.
- `changedFields`: comparación para mostrar cambios; no autoriza acciones.
- No contiene recomendaciones producidas por el modelo; `recommend` se ejecuta al confirmar con datos actuales.

## Transiciones

| Evento | Efecto conversacional | Efecto en exploración aplicada |
| --- | --- | --- |
| Abrir con acceso confirmado | Copiar contexto vigente o recuperar borrador compatible | Ninguno |
| Enviar | Crear requestId, pasar a interpreting, bloquear doble envío | Ninguno |
| Interpretación válida vigente | Normalizar delta permitido y preguntar o revisar | Ninguno |
| Pedir control nativo | Mostrar control explícito sobre draft | Ninguno, salvo gate inicial de acceso |
| Corregir resumen | Invalidar proposal y volver a collecting | Ninguno |
| Confirmar | Revalidar vigencia y dominio; estado applying con preparación local | Una transición a resultados con estado preparado |
| Cerrar sin confirmar | Abortar turno, conservar mensajes/draft, quitar requestId | Ninguno |
| Fallar o agotar 15 s | failed; reintento o formulario | Ninguno |
| Editar búsqueda manualmente | Invalidar proposal, rebasar desde estado nuevo y pedir confirmación | Solo edición manual autorizada |
| Nueva búsqueda/reinicio | Borrar sesión, cambiar epoch, abortar petición | Semántica existente de nueva búsqueda |
| Recargar | Descartar memoria de sesión | Semántica existente de recarga |

Al cerrar durante `interpreting`, descartar una respuesta posterior incluso si coincide el epoch: también debe coincidir el requestId activo. Al reabrir se puede reenviar explícitamente; no aplicar esa respuesta en segundo plano.

## Invariantes

1. Mensajes, preguntas y propuestas nunca escriben resultados aplicados.
2. No crear autorizaciones desde datos de interpretación, aunque el JSON las incluya.
3. Cambio manual invalida propuesta incluso si `criteriaKey` todavía no cambió.
4. Aplicación validada actualiza draft, preferences, outcome, criteriaKey y resets de feedback/categorías conjuntamente.
5. Un `outcome` sin coincidencias sigue siendo un resultado válido de búsqueda, no un error del intérprete.
6. La conversación es memoria efímera; los límites de consumo de B requieren contadores operativos propios, no confiar en sendCount del navegador.
