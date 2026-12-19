# Data model: exploración guiada

Modelo lógico de la primera entrega. No requiere base de datos. Los tipos de dominio son independientes de React, del formato CSV y de servicios. Referencias: [spec](spec.md), [motor](contracts/recommendation-engine.md), [UI](contracts/guided-exploration-ui.md).

## Convenciones

- IDs y enums estables; etiquetas españolas en presentación. Fechas `YYYY-MM-DD`; horarios en minutos desde medianoche; instantes con offset explícito.
- COP en enteros no negativos para datos de origen. La comparación de costos grupales no redondea; la presentación por persona puede mostrar dos decimales y conserva total/base de cobro.
- `null` significa desconocido; `false` es negativo confirmado; `0` es cero conocido. Nunca convertir vacío a cero, false o apertura ilimitada.
- Duración positiva en minutos; intervalos de acceso/edad inclusivos. Un mínimo requerido desconocido no se presume libre.

## 1. CatalogSnapshot

| Campo | Tipo / regla |
|---|---|
| version | string versionada, inicialmente `cartago-demo-v1`; cambiar si cambian datos |
| city, dataMode | `Cartago`, `illustrative` |
| source | ruta relativa `docs/Catalogo_Demo_Cartago.csv` |
| experiences | lista de Experience con ID único |
| diagnostics | filas/campos inválidos y motivos; no presentarlos como experiencias válidas |

Relación 1:N con Experience. El catálogo base exige 22 experiencias válidas: 19 recurrentes (18 generales y AC01) y tres eventos (EV01/02/03). La demo identifica lugares, precios y horarios como ilustrativos. Las variantes no alteran la fuente base.

## 2. Experience

| Campos de dominio | Fuente CSV / restricciones |
|---|---|
| id, title, description, category | `id`, `title`, `description`, `category`; no vacíos |
| city, locationLabel, dataMode | `city`, `location_label`, `data_mode`; Cartago/ubicación ilustrativa/modo illustrative |
| companies | `companies`; conjunto solo/pareja/amigos/familia; `all` se expande a cuatro |
| groupMin, groupMax | `group_min/max`; enteros positivos, min≤max; null si no consta |
| minAge | `min_age`; entero ≥0 o null |
| primaryIntent, secondaryIntents | `primary_intent`, `secondary_intents`; vocabulario normalizado y lista `|` |
| energy | `energy`: low/medium/high o null |
| interaction | `interaction`: independent/group/activity o null |
| durationMinutes | `duration_minutes`; entero positivo o null |
| priceMin, priceMax, currency, priceBasis | `price_min/max`, `currency`, `price_basis`; COP, person/group; desconocidos explícitos |
| noAlcohol, stepFree, indoors | `no_alcohol_in_activity`, `step_free_access`, `indoors`; boolean o null |
| kind | `kind`: recurring/event |
| schedule | recurrente: days/opens/closes; evento: event_start/event_end |
| audienceAgeBands | `audience_age_bands`; conjunto orientativo, nunca restricción de acceso |
| discoveryScope | `discovery_scope`: general/intimidad/coqueteo |
| status | active/cancelled; valor desconocido no equivale a active |

Vocabulario de intención: desconectarme, comer, divertirme, descubrir, aprender, compartir, romantico, intimidad y conocer_personas. `No sé todavía` y `Un plan picante (18+)` son opciones de recorrido que deben resolverse, no valores ambiguos enviados al motor.

Interacción: `independent` = por mi cuenta; `activity` = interactuar durante la actividad; `group` describe compartir con la propia compañía y no implica conocer personas. La selección explícita de interacción usa independent/activity; null significa sin preferencia.

### RecurrentSchedule

`weekdays`: conjunto ISO lunes=1…domingo=7, o todos si `days=daily`; `opensMinute` y `closesMinute`: 0…1440. Apertura anterior a cierre, sin cruce de medianoche. Cierre `24:00` equivale a medianoche siguiente. Campos incompletos no permiten confirmar disponibilidad.

### EventSchedule

`startsAt` y `endsAt`: instantes ISO con offset; inicio<fin; fecha local y duración coherentes con los campos declarados. Debe terminar como máximo a medianoche de la fecha local de inicio. Si `duration_minutes` contradice inicio/fin, fila inválida, sin reparar silenciosamente. Un evento nunca usa horario recurrente para sustituir su fecha.

### Normalización y validez

El generador preserva strings/vacíos del CSV. `normalizeCatalog` convierte números, booleanos exactos `true/false`, listas y horarios. ID duplicado, enum imposible, número negativo/infinito, precio min>max, intervalo invertido o temporalidad contradictoria producen diagnóstico y excluyen la fila. Campos de filtro ausentes pueden mantenerse en null; `evaluateEligibility` determina si son imprescindibles para esa búsqueda. Un catálogo base con cualquier diagnóstico o pérdida de filas falla la comprobación de preparación. Tests pueden construir snapshots incompletos a propósito.

## 3. SearchPreferences

| Campo | Valores / validación |
|---|---|
| organizerAdultConfirmed | true obligatorio para buscar; declaración de uso, sin documentos |
| company, groupSize | solo→1; pareja→2; amigos/familia→entero 2–12 |
| age | unión SoloAge/CollectiveAge coherente con compañía |
| intent | intención resuelta o variety; nunca activar adulto por inferencia |
| adultChoice | null o rama intimidad/coqueteo con everyoneAdultConfirmed=true |
| dateMode | today/tomorrow/pick/now |
| selectedDate | fecha local resuelta entre hoy y hoy+7, ambos incluidos |
| slot | morning [360,720), afternoon [720,1080), night [1080,1440); no se solicita en now |
| exactStartMinute | opcional dentro de slot; now usa instante exacto del contexto |
| maxDurationMinutes | 60/120/180 |
| budget | free, cap(20000/40000/70000), unlimited; por persona |
| requiredConditions | conjunto noAlcohol/stepFree/indoors; vacío = sin adicionales |
| experienceKind | all/recurring/event |
| preferredEnergy, preferredInteraction | low/medium/high o null; independent/activity o null |

**SoloAge**: 18–24, 25–34, 35–49, 50–64, 65+ o no indicado. Representar `minKnown=18` y sin edad exacta al omitir; para 65+ mínimo conocido 65 sin máximo finito. El mínimo conocido, no el centro del rango, comprueba acceso.

**CollectiveAge**: menor/mayor enteros ≥0, menor≤mayor, mayor≥18 porque participa el organizador. Ambos extremos obligatorios; extremos iguales válidos. No guardar edades individuales. Para una actividad con mínimo m, exigir menor≥m.

**AdultChoice**: independiente de confirmación de entrada. Intimidad exige pareja de dos y menor conocido≥18; coqueteo exige compañía admitida y todos adultos. Cambios incompatibles eliminan elección/confirmación y su retroalimentación; solicitan intención compatible antes de volver a buscar. No se infiere desde romance, edad, energía ni interacción.

## 4. TemporalContext

`referenceInstant`, `timeZone=America/Bogota`, `offsetMinutes=-300`, `mode=demo`. Instante inicial `2027-01-16T18:00:00-05:00`, visible. El contexto se captura para una búsqueda y se pasa por parámetro; el dominio no consulta el reloj del equipo. Cambiarlo inicia otra combinación de criterios. `now` conserva segundos del instante, sin redondear hacia atrás.

## 5. ExplorationSession

| Campo | Función |
|---|---|
| phase | entry/preferences/summary/results/detail/chosen |
| draft, preferences | borrador parcial y búsqueda normalizada válida, respectivamente |
| feedback | motivos price/ambience/category/schedule asociados a búsqueda; categoría concreta si aplica |
| rejectedCategories | exclusiones expresas de categoría, retirables |
| criteriaKey | representación canónica de preferencias+ajustes+exclusiones+versión de catálogo+contexto, sin azar |
| seenIds | conjunto visto para criteriaKey; acotado por tamaño del catálogo |
| currentResults | lote actual de hasta tres recomendaciones |
| activeExperienceId, selectedExperienceId | detalle abierto / elección simulada |

Relaciones: sesión 1:1 con búsqueda vigente; 1:N con feedback, IDs vistos y recomendaciones. No hay persistencia, perfil, identidad ni seguimiento remoto. Un ID solo se considera visto cuando se muestra, no por evaluar su elegibilidad.

## 6. Recommendation y diagnósticos

`experienceId`, `proposedStart`, `proposedEnd`, `pricePerPerson` (rango conocido/parcial/desconocido), `groupTotal` cuando corresponda, `reasons`, `unknownFields`, `illustrative=true`. Razones con código y hechos de origen; puntuación interna no visible. La tarjeta tiene título/actividad/lugar/duración/horario/condiciones además de precio/razones.

`SearchOutcome`: invalid-input / results / no-matches / empty-catalog / exhausted. Incluye errores de campo, motivos de exclusión agregados y propuestas explícitas de edición cuando proceda. `unchanged` puede acompañar un resultado después de ajustar si IDs y orden permanecen iguales. Ver contrato para distinguir agotamiento de cero elegibles.

## Transiciones e invalidación

| Acción | Efecto obligatorio |
|---|---|
| Confirmar entrada | habilitar preferencias, sin autorizar ramas adultas |
| Editar compañía/tamaño | fijar 1/2 o solicitar 2–12; adaptar forma de edades; conservar demás campos válidos; revocar adulto incompatible |
| Editar rango/fecha/franja | validar dependientes; marcar hora fuera de disponibilidad; revocar adulto si aparecen menores |
| Editar criterio | recalcular elegibilidad; limpiar vistos y detalle/elección anterior; no modificar filtros ajenos |
| Cambiar compañía/edades/fecha/franja/intención/presupuesto/condiciones | limpiar rechazo de categorías y feedback de búsqueda anterior |
| Cambiar solo energía/interacción | conservar rechazos; limpiar vistos por nueva combinación; comunicar si resultado no cambia |
| Cambiar duración/hora exacta/tipo de experiencia | limpiar vistos y recalcular; conservar exclusiones salvo que se cambie además un criterio principal anterior |
| Rechazar categoría / retirar rechazo | editar conjunto de exclusiones y reiniciar vistos; ningún otro filtro cambia |
| Algo diferente | conservar filtros/exclusiones, excluir vistos, anexar lote mostrado; informar agotamiento sin repetir |
| Volver a opciones anteriores | acción explícita que restaura un lote previo de la misma combinación; no simula novedad |
| Abrir/volver de detalle | conservar criterios, ajustes, vistos y lote; detalle solo de opción vigente |
| Elegir | registrar visualmente elección vigente; cierre simulado sin operación externa |
| Nueva búsqueda / recarga | borrar búsqueda, feedback, exclusiones, vistos y elección; volver a entrada |

La conversión de edades colectivas a individuales no inventa una banda; el nuevo campo queda por confirmar. Las edades de una persona sola no se convierten en rango de acompañantes. Invalidar conserva datos compatibles y explica los campos que requieren corrección.
