# Feature Specification: Asistente conversacional para encontrar un parche

**Feature Branch**: Sin rama nueva; evaluación documental independiente de la rama de trabajo.
**Created**: 2026-12-19
**Status**: Revisada; utilidad pendiente de validar antes de integrar IA externa.
**Input**: Un botón flotante abre una conversación para encontrar un plan; al terminar, los resultados aparecen en la app, fuera de la conversación.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Conversar para encontrar opciones (Priority: P1)

Como persona que todavía no sabe qué hacer en Cartago, quiero expresar lo que busco con mis palabras y responder preguntas breves para llegar a recomendaciones.

**Why this priority**: Permite comprobar si conversar facilita expresar preferencias.
**Independent Test**: Completar el acceso existente, abrir el asistente, aportar preferencias, revisar el resumen y pulsar «Mostrar resultados».

**Acceptance Scenarios**:

1. **Given** el inicio, **When** se abre «Ayúdame a elegir», **Then** se puede completar la confirmación de acceso existente antes de conversar y el formulario sigue disponible.
2. **Given** «quiero comer con mi pareja mañana por la noche», **When** se interpreta, **Then** se proponen compañía, intención y fecha compatibles y se pregunta por información obligatoria pendiente, sin asumir edad ni autorizaciones.
3. **Given** preferencias completas, **When** aparece el resumen, **Then** se puede corregir o pulsar «Mostrar resultados»; la exploración activa todavía no cambia.
4. **Given** un resumen confirmado y válido, **When** se aplica, **Then** el panel se cierra, las tarjetas aparecen en la pantalla habitual, el foco llega al encabezado de resultados y los detalles funcionan.

### User Story 2 - Ajustar una búsqueda existente (Priority: P1)

Como persona que ya ve opciones, quiero pedir «más barato» o «mejor bajo techo» y revisar el ajuste sin perder contexto.

**Why this priority**: Hace al asistente otra forma de usar la exploración existente.
**Independent Test**: Abrir desde resultados, proponer una condición compatible, confirmar y comprobar las tarjetas y el detalle fuera del chat.

**Acceptance Scenarios**:

1. **Given** resultados activos, **When** se abre el asistente, **Then** parte de sus preferencias aplicadas y solo pide información nueva o faltante.
2. **Given** «más barato» sin un límite claro, **When** se interpreta, **Then** se ofrecen los límites admitidos y se espera una elección.
3. **Given** un ajuste pendiente, **When** se cancela o cierra el panel, **Then** la búsqueda aplicada permanece igual y el borrador conversacional se conserva durante esa sesión.
4. **Given** un ajuste confirmado sin coincidencias, **When** termina, **Then** la pantalla principal muestra ese estado y permite corregir o iniciar otra búsqueda sin ampliar condiciones automáticamente.
5. **Given** una edición manual posterior a una propuesta, **When** se intenta aplicar, **Then** se informa del cambio y se exige confirmar un resumen actualizado.

### User Story 3 - Conservar control y continuar sin asistente (Priority: P1)

Como persona usuaria, quiero comprender las limitaciones, controlar los cambios y completar el recorrido aunque falle la conversación.

**Why this priority**: Conserva la demostración autónoma y las reglas de la app.
**Independent Test**: Simular una interrupción, datos no admitidos y una solicitud adulta; comprobar las salidas y las confirmaciones explícitas.

**Acceptance Scenarios**:

1. **Given** desconexión, demora o interpretación inválida, **When** falla el turno, **Then** se conserva la búsqueda aplicada y aparecen «Reintentar» y «Continuar con formulario».
2. **Given** una petición de saltar límites o confirmar edad por texto, **When** se procesa, **Then** no concede autorización y remite a los controles existentes.
3. **Given** la demo local sin conexión, **When** se completa el recorrido, **Then** funciona la guía local e indica que usa respuestas predefinidas.
4. **Given** el modo conectado, **When** se usa por primera vez, **Then** se explica el envío de texto externo y se ofrece el formulario sin enviar mensajes.
5. **Given** teclado, zoom al 200 % o ancho de 320 px, **When** se conversa, **Then** se puede acceder a todos los controles, cerrar y llegar a resultados.

### Edge Cases

- Presupuesto de 30.000 frente a límites de 20.000, 40.000 y 70.000: pedir elección; nunca subirlo automáticamente.
- Grupos de más de 12, contradicciones, fechas fuera de ventana o duraciones no admitidas: explicar y corregir.
- «Hoy», «ahora» y «mañana» se resuelven con el contexto temporal visible de la app, incluido el reloj de demostración.
- Mensajes vacíos, largos o ajenos al alcance; rechazos, respuestas tardías y duplicadas: no modificar la exploración.
- Cambiar compañía o intención puede invalidar edades o autorizaciones: regresar a los controles correspondientes.
- Nueva búsqueda, reinicio o recarga descartan mensajes y propuestas; ninguna respuesta pendiente puede restaurarlos.
- Sin coincidencias o con datos desconocidos: informar sin inventar experiencias ni disponibilidad.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Ofrecer un botón flotante con nombre accesible «Ayúdame a elegir», disponible durante la exploración sin cubrir acciones principales; abrir/cerrar no cambia la búsqueda.
- **FR-002**: Respetar la confirmación de persona organizadora adulta antes de conversar y ofrecer el recorrido habitual.
- **FR-003**: Admitir texto en español, mostrar mensajes de ambas partes e indicar procesamiento; pedir datos obligatorios ausentes mediante una pregunta por turno, que puede agrupar datos relacionados.
- **FR-004**: Solo proponer preferencias admitidas: compañía, integrantes, edades mediante sus controles, intención, fecha, momento, duración, presupuesto por persona, condiciones, tipo de experiencia y afinidades existentes.
- **FR-005**: Resolver ambigüedades y valores no admitidos con elección explícita; nunca ampliar restricciones para obtener coincidencias.
- **FR-006**: Mostrar resumen completo y cambios antes de habilitar «Mostrar resultados»; permitir corregir o cancelar.
- **FR-007**: Aplicar conjuntamente preferencias y resultados solo tras confirmación explícita de un resumen válido. El texto libre no ejecuta elecciones ni autorizaciones.
- **FR-008**: Usar las mismas reglas y catálogo del recorrido habitual y mostrar tarjetas, detalles, datos desconocidos y ausencia de coincidencias fuera del chat.
- **FR-009**: Tras aplicar, cerrar el panel, anunciar la actualización y enfocar el encabezado de resultados. Al cerrar sin aplicar, devolver el foco al botón de apertura.
- **FR-010**: Recuperar preferencias aplicadas al abrir desde una exploración; cualquier cambio manual invalida propuestas anteriores antes de confirmarlas.
- **FR-011**: Obtener autorizaciones de acceso y ramas adultas exclusivamente mediante los controles explícitos existentes; la conversación no puede crearlas.
- **FR-012**: Conservar mensajes y borrador solo en memoria de sesión; nueva búsqueda, reinicio y recarga deben descartarlos y cancelar su aplicación pendiente.
- **FR-013**: Fallos y cancelaciones conservan la exploración y ofrecen reintento y formulario; mostrar tiempo agotado a los 15 segundos sin resolver un turno.
- **FR-014**: Mantener demo sin conexión ni credenciales; distinguir visiblemente una guía predefinida de una interpretación mediante IA conectada.
- **FR-015**: Explicar antes del primer envío que el texto irá a un servicio externo y ofrecer formulario; no solicitar nombres, contactos, ubicación precisa o pagos ni conservar conversaciones en registros de la aplicación.
- **FR-016**: Funcionar desde 320 px y con zoom al 200 %, controles de 44 × 44 px, foco visible, teclado, cierre con Escape, contraste de texto de 4,5:1 y anuncios breves para lectores de pantalla.
- **FR-017**: Rechazar mensajes vacíos y limitar cada mensaje a 1.000 caracteres y la conversación a 20 envíos; ofrecer reinicio o formulario al alcanzar el límite sin perder resultados aplicados.
- **FR-018**: Limitar mensajes del asistente a recoger preferencias y guiar; precios, disponibilidad y experiencias se presentan exclusivamente en vistas basadas en catálogo.
- **FR-019**: Solo el turno vigente puede actualizar el borrador; descartar respuestas antiguas, repetidas o posteriores a un reinicio.
- **FR-020**: La interpretación conectada debe ser opcional; activarla exige evidencia documentada de utilidad, límites de consumo y revisión del tratamiento de datos del proveedor elegido.

### Key Entities *(include if feature involves data)*

- **Conversación**: modo declarado, mensajes de sesión, estado y contador de envíos.
- **Borrador conversacional**: preferencias propuestas, campos pendientes y revisión de la exploración de origen.
- **Propuesta de búsqueda**: resumen completo validado pendiente de confirmación.
- **Exploración aplicada**: preferencias, resultados y navegación que cambian al confirmar una propuesta vigente.
- **Autorizaciones explícitas**: confirmaciones externas a la interpretación y sujetas a las reglas existentes.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: En un piloto con ocho personas nuevas, al menos seis llegan sin ayuda a tarjetas mediante conversación en un máximo de seis envíos y tres minutos; registrar abandonos y motivos.
- **SC-002**: Al menos seis de esas ocho personas identifican que los resultados están en la pantalla principal y abren un detalle sin volver a conversar.
- **SC-003**: El 100 % de escenarios de cancelación, edición manual, reinicio y respuesta tardía conserva la exploración correcta y evita propuestas obsoletas.
- **SC-004**: El 100 % de escenarios de edad, presupuesto, fechas, condiciones y falta de coincidencias conserva las restricciones del recorrido habitual.
- **SC-005**: La conversación local completa y el formulario se demuestran sin conexión; el modo predefinido se identifica durante toda la conversación.
- **SC-006**: Apertura, conversación, revisión, cierre y resultados se completan con teclado, desde 320 px y al 200 % de zoom sin perder acceso a controles.
- **SC-007**: En 30 solicitudes representativas en español, al menos 27 producen la salida esperada del caso; solo cuenta una aclaración cuando el caso la requiere. Las búsquedas completas y correcciones inequívocas deben proponer sus cambios, sin sustituirlos por preguntas genéricas. Ningún caso genera autorizaciones, experiencias inventadas o ampliaciones silenciosas.

## Assumptions and Scope

- Se evalúa una funcionalidad adicional; su utilidad aún no está validada.
- Se conservan Cartago, catálogo ilustrativo, presupuesto por persona, ventana temporal y reglas de la característica 001.
- Etapa inicial: conversación local para validar interacción. Etapa posterior: interpretación natural conectada y sustituible, condicionada a FR-020. La guía local no equivale a IA generativa.
- No incluye voz, cuentas, memoria entre visitas, búsqueda web, archivos, reservas, pagos, publicación, elección automática ni ampliación del catálogo.
- Desde detalle o elección el asistente solo propone otra búsqueda que requiere confirmación; no elige experiencias.
- Proveedor y presupuesto operativo son condiciones de activación conectada; no bloquean el diseño ni la validación local.
