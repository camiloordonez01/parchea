# Contract: intérprete y entrega a la app

Contrato propuesto, versión 1. No representa un endpoint existente.

## Intérprete sustituible

`AssistantInterpreter.interpret(input, signal) -> InterpretationResult`

- `input`: `message` (1–1.000 caracteres), últimos seis mensajes como máximo, borrador permitido, contexto temporal explícito, requestId y conversationEpoch.
- No enviar catálogo, edades exactas/rangos registrados ni confirmaciones adultas como contexto automático del modelo. No se puede garantizar que el usuario no incluya información sensible en texto libre; informar antes del envío.
- `signal`: abortar desde cierre, reinicio o tiempo agotado; abortar no garantiza que el proveedor no facture un turno ya iniciado.
- Adaptadores A y B devuelven el mismo contrato normalizado; A documenta entradas limitadas y no pretende entender cualquier frase.

### InterpretationResult

Unión discriminada, `additionalProperties: false` en todos los objetos:

- `kind: proposed_patch`, `patch`: solo claves permitidas y valores admitidos.
- `kind: clarification`, `field`, `reasonCode`, `options`: identificadores permitidos que la app convierte en pregunta/elecciones.
- `kind: native_control`, `control`: `age | adult_access | adult_branch`.
- `kind: out_of_scope | unrecognized | refused`: código estable; la app muestra texto local.

No aceptar texto del modelo como HTML ni mostrarlo como recomendaciones. Los mensajes se construyen con plantillas de la app y datos ya normalizados; no se necesita prosa generada para interpretar lenguaje natural.

### Lista de campos del patch

- `company`: `solo | pareja | amigos | familia`.
- `groupSize`: entero 1–12, después sujeto a coherencia de compañía.
- `intent`: `desconectarme | comer | divertirme | descubrir | aprender | compartir | romantico | conocer_personas | variety`; las ramas adultas derivan a controles nativos.
- `dateMode`: `today | tomorrow | pick | now`; `selectedDate` solo para `pick`, fecha ISO dentro de la ventana vigente.
- `slot`: `morning | afternoon | night | null`; `exactStartMinute`: entero 0–1439 o null; resolver coherencia y disponibilidad en la app.
- `maxDurationMinutes`: `60 | 120 | 180`.
- `budget`: `free | unlimited | {cap: 20000 | 40000 | 70000}`; cualquier otro importe produce aclaración, nunca redondeo automático.
- `requiredConditions`: conjunto de `noAlcohol | stepFree | indoors`.
- `experienceKind`: `all | recurring | event`.
- `preferredEnergy`: `low | medium | high | null`.
- `preferredInteraction`: `independent | activity | null`.

Claves prohibidas incluyen `organizerAdultConfirmed`, `age`, `adultChoice`, `outcome`, `criteriaKey`, acciones de reducer e IDs de experiencias. Su presencia invalida la respuesta completa. No usar una puntuación de confianza del modelo como sustituto de validación. Aclaraciones solo pueden ofrecer valores admitidos; `field/reasonCode/options` también se validan contra listas locales.

## Entrega de la conversación a resultados

`confirmProposal(proposal, currentExploration)` es una acción local de la persona.

1. Comparar revisión, epoch, catálogo y contexto; si cambiaron, invalidar el resumen y solicitar revisión actualizada.
2. Preparar draft con las mismas normalizaciones que el formulario; verificar autorizaciones recogidas por controles nativos, no por intérprete.
3. Ejecutar `validatePreferences`. Si falla, mostrar campos pendientes sin cambiar resultados.
4. Ejecutar `recommend` y construir `criteriaKey` en la app. El intérprete no participa.
5. Despachar una actualización atómica mediante `refine` con borrador normalizado, preferencias, outcome y resets correspondientes.
6. Cerrar panel, anunciar actualización y enfocar el encabezado de resultados. El caso sin coincidencias se muestra en esa misma superficie.

## Endpoint opcional de B

`POST /api/assistant/interpret`, mismo origen, JSON. Existe solo al implementar la etapa conectada.

**Request**: `schemaVersion: 1`, `requestId`, `conversationEpoch`, `message`, historial reducido, borrador permitido y contexto temporal. Límite de cuerpo 32 KiB; no aceptar secretos, catálogo o instrucciones de sistema aportadas por cliente. El prompt y el esquema se construyen en servidor.

**Response 200**: `schemaVersion: 1`, requestId/epoch recibidos y `result: InterpretationResult`. El servidor valida el esquema y los campos; el cliente vuelve a validar y aplica dominio. Estos identificadores evitan confusión de turno, no autentican personas ni autorizan cambios.

**Errores**: 400 entrada inválida; 413 cuerpo excesivo; 429 cuota; 502 salida externa inválida; 503 proveedor deshabilitado, no disponible o presupuesto agotado; 504 tiempo agotado. Respuesta con código estable y sin cuerpo de error o prompt del proveedor. `refused` y `unrecognized` son resultados seguros, no fallos de transporte.

### Límites operativos iniciales propuestos

- Credencial solo en servidor; ninguna variable con prefijo `VITE_` contiene secretos. Modelo y versión fijados en despliegue tras evaluación.
- Sin herramientas, búsqueda, recuperación de documentos ni ejecución de acciones; una llamada por envío, sin reintentos automáticos ni streaming parcial.
- Máximo 4.096 tokens de entrada y 512 de salida por llamada; recortar historial manteniendo mensaje actual y borrador permitido, o rechazar si no cabe. Validar JSON completo antes de usarlo.
- Timeout del servidor de 12 s y estado visible del cliente a 15 s. Reintentos manuales generan otro requestId y consumen cuota.
- Límites iniciales de 10 solicitudes/minuto y 60/hora por sesión anónima y origen de red; una llamada activa por sesión. Cuotas aplicadas en servidor, con cuidado de redes compartidas. El límite de 20 envíos por conversación del cliente no sustituye estos controles.
- Presupuesto diario obligatorio configurable antes de activar B; reservar consumo máximo por petición en un contador compartido y reconciliar uso real. Un presupuesto orientativo del proveedor sin corte verificable no basta. Al agotarse, cerrar acceso conectado y ofrecer formulario/guía local identificada.
- Sin persistencia conversacional en Parchea ni logs de cuerpos en app/hosting; registrar únicamente códigos, tiempos y consumo agregado. Revisar retención del proveedor y desactivar almacenamiento opcional cuando esté disponible; no prometer retención cero por defecto.
- Interruptor de desactivación. Cambiar a guía local requiere indicarlo y elección de la persona; nunca simular una respuesta IA tras un error.
