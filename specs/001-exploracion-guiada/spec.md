# Feature Specification: Descubrir y elegir un parche en Cartago

**Feature Branch**: `main` (rama existente; no hay hook de creación de ramas)

**Created**: 2026-12-19

**Status**: Especificación de producto lista para planificación; resultados de validación aún pendientes

**Input**: Primera entrega de Parchea: descubrir y elegir una actividad o evento en Cartago mediante exploración guiada, conservando edades colectivas, día y franja, hasta tres resultados explicados, retroalimentación, eventos fechados y elección explícita de intimidad o coqueteo entre adultos.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Expresar un plan posible (Priority: P1)

Como persona adulta que organiza un plan, quiero responder preguntas breves para mí, mi pareja, amigos o familia, para encontrar experiencias compatibles sin tener que conocer una actividad de antemano.

**Why this priority**: Recoge las condiciones que determinan si una experiencia es realizable.

**Independent Test**: Completar una búsqueda familiar con menores, fecha, franja, tiempo disponible y presupuesto; comprobar el resumen y la compatibilidad sin abrir detalles.

**Acceptance Scenarios**:

1. **Dado** el inicio, **cuando** no confirmo «Tengo 18 años o más», **entonces** no avanzo; al confirmar puedo explorar sin cuenta y veo Cartago y el carácter ilustrativo de la demo.
2. **Dado** «Solo/a» o «En pareja», **cuando** avanzo, **entonces** el tamaño es 1 o 2 respectivamente; amigos y familia requieren un entero de 2 a 12.
3. **Dado** un grupo, **cuando** indico sus edades, **entonces** registro únicamente el menor y el mayor como un rango colectivo, admitiendo extremos iguales y sin solicitar edades individuales; 35–22 impide avanzar con una explicación junto al campo.
4. **Dado** «Solo/a», **cuando** no quiero indicar mi edad, **entonces** puedo omitirla; la confirmación adulta permite comprobar solamente restricciones compatibles con ser mayor de edad, sin inventar una edad exacta.
5. **Dado** que desconozco qué hacer, **cuando** elijo «No sé todavía», **entonces** puedo elegir descansar, activarme, probar algo nuevo o variedad y llegar a resultados sin redactar una consulta.
6. **Dado** un resumen completo, **cuando** cambio compañía, edades, fecha o presupuesto, **entonces** se conservan los datos compatibles y se solicita corregir o confirmar únicamente los que dejan de ser válidos.

### User Story 2 - Comparar opciones que sí puedo realizar (Priority: P1)

Como persona organizadora, quiero recibir hasta tres experiencias explicadas y comparables para entender cuál encaja con mi grupo, mi tiempo y mi presupuesto.

**Why this priority**: Es la promesa central de la entrega y evita recomendaciones engañosas.

**Independent Test**: Consultar un catálogo de muestra con candidatos compatibles, incompatibles y desconocidos; verificar resultados, motivos y ausencia de coincidencias.

**Acceptance Scenarios**:

1. **Dado** un conjunto con cinco experiencias elegibles, **cuando** consulto resultados, **entonces** veo como máximo tres distintas, cada una con explicación basada en sus datos; si solo hay una o dos, veo esas, sin rellenar con incompatibles.
2. **Dado** un tope de $40.000 por persona, **cuando** una experiencia para dos cuesta entre $80.000 y $120.000 por grupo, **entonces** se excluye porque su máximo equivale a $60.000 por persona; con tope de $70.000 puede ser elegible si cumple lo demás.
3. **Dado** un límite de gasto o una condición obligatoria, **cuando** faltan los datos necesarios para comprobarla, **entonces** el candidato no se presenta como compatible; sin esa restricción puede mostrarse con el dato expresamente desconocido.
4. **Dado** un grupo con rango 0–55, **cuando** una actividad exige mínimo seis años, **entonces** se excluye; un grupo 6–55 sí supera esa comprobación. Tener más de 50 años no excluye una fiesta sin límite real de acceso.
5. **Dado** que ningún candidato cumple, **cuando** busco, **entonces** veo un estado sin coincidencias con cambios concretos disponibles y ningún filtro se modifica sin mi elección.
6. **Dados** las mismas respuestas, el mismo catálogo y el mismo momento de referencia, **cuando** repito la búsqueda, **entonces** obtengo el mismo orden y explicaciones coherentes, sin porcentajes de afinidad ficticios.

### User Story 3 - Encontrar algo para el día y la franja elegidos (Priority: P1)

Como persona organizadora, quiero distinguir actividades recurrentes de eventos con fecha para elegir una experiencia que aún pueda realizar en el tiempo disponible.

**Why this priority**: Un plan cerrado, vencido o de otro día no resuelve la necesidad.

**Independent Test**: Usar el momento de demo del 16 de enero de 2027 a las 18:00 en Cartago y variar fecha, franja, hora y estado de los tres eventos.

**Acceptance Scenarios**:

1. **Dado** «Hoy, noche, dos horas», **cuando** busco sin hora exacta, **entonces** EV01, de 20:00 a 21:30, puede aparecer aunque todavía no haya comenzado, y un evento de la mañana siguiente no aparece.
2. **Dado** «Hoy, tarde», **cuando** busco, **entonces** EV01 y EV03 quedan fuera por su horario nocturno; al elegir el domingo en la mañana, EV02 puede aparecer si cumple los demás criterios.
3. **Dado** un evento pasado, cancelado o de otra fecha, **cuando** busco, **entonces** queda excluido; un cambio de orden o refinamiento no lo reincorpora.
4. **Dada** una hora exacta de 19:00, **cuando** una actividad recurrente de una hora cierra a las 20:00, **entonces** puede aparecer; a las 19:30 queda fuera. EV01 no aparece para empezar exactamente a las 19:00.
5. **Dado** «Ahora», **cuando** busco, **entonces** el inicio es el momento de referencia y no una hora anterior ni una franja completa; no se ofrecen eventos ya iniciados.
6. **Dada** una actividad que termina exactamente al cierre de su ventana, **cuando** cabe íntegramente y empieza antes del extremo final, **entonces** es elegible; comenzar a las 18:00 corresponde a noche y no a tarde.

### User Story 4 - Afinar sin repetir la búsqueda (Priority: P1)

Como persona organizadora, quiero decir qué no me convence y ajustar la experiencia para acercarme a un plan útil conservando mi contexto.

**Why this priority**: La primera propuesta puede ser compatible pero no deseada.

**Independent Test**: Partir de resultados, registrar «precio», editar el tope, pedir otra alternativa y volver desde detalle sin reiniciar.

**Acceptance Scenarios**:

1. **Dados** resultados visibles, **cuando** indico «Qué no te convenció» y elijo precio, ambiente, categoría u horario, **entonces** el motivo queda asociado a la búsqueda y se ofrece cambiar el criterio correspondiente; no cambia ninguna restricción por sí solo. Si rechazo explícitamente un tipo de actividad, se excluye esa categoría hasta que la retire o cambie criterios principales.
2. **Dados** resultados, **cuando** elijo «Más tranquilo», «Más animado» o «Afinar la experiencia», **entonces** puedo ajustar energía, elegir «Por mi cuenta» o «Interactuar durante la actividad», o cambiar la intención a «Un momento romántico»; se mantienen compañía, edades, disponibilidad, presupuesto y condiciones. Interactuar durante una actividad no equivale a coquetear.
3. **Dado** «Algo diferente», **cuando** quedan candidatos elegibles no mostrados, **entonces** se muestran alternativas sin repetir los ya vistos en esa búsqueda; si no quedan, se informa el agotamiento y se permite revisar criterios o volver a ver opciones anteriores.
4. **Dado** que no existe una alternativa que responda al ajuste, **cuando** lo solicito, **entonces** se explica la limitación sin simular novedades ni degradar compatibilidad.
5. **Dado** un detalle abierto, **cuando** vuelvo, **entonces** recupero respuestas, resultados y ajustes; al elegir «Nueva búsqueda» se borran respuestas, retroalimentación y exclusiones de esa exploración.

### User Story 5 - Elegir conscientemente una experiencia adulta y cerrar (Priority: P1)

Como persona adulta, quiero distinguir un plan romántico de intimidad o coqueteo, y elegir una experiencia entendiendo el alcance de esa elección.

**Why this priority**: Evita atribuir intereses sensibles y confundir una elección de demo con una reserva.

**Independent Test**: Comparar búsquedas romántica, íntima para pareja adulta y social para coquetear; cambiar después el rango para incluir menores.

**Acceptance Scenarios**:

1. **Dada** una búsqueda romántica, **cuando** consulto resultados, **entonces** no aparecen AC01 ni EV03 por inferir intimidad o coqueteo de esa intención, de mi compañía o de mi edad.
2. **Dado** «Un plan picante (18+)», **cuando** continúo, **entonces** elijo explícitamente entre «Intimidad con mi pareja» y «Conocer personas y coquetear», y confirmo que todas las personas participantes son adultas; la declaración adulta de entrada no sustituye esta elección.
3. **Dada** intimidad, **cuando** no somos pareja de dos personas adultas, **entonces** no se muestran experiencias íntimas; con esa compañía, confirmación, presupuesto y horario compatibles, AC01 puede aparecer.
4. **Dado** coqueteo explícito, **cuando** EV03 admite mi compañía y satisface las demás restricciones, **entonces** puede aparecer como evento social adulto, sin promesas de encuentros, contacto o reciprocidad.
5. **Dada** una rama adulta activa, **cuando** el nuevo rango incluye menores o la compañía deja de ser compatible, **entonces** se elimina la autorización incompatible, desaparecen esos resultados y se solicita una intención compatible.
6. **Dado** un resultado, **cuando** abro su detalle, **entonces** veo qué se hace, ubicación ilustrativa, duración, precio y base de cobro, horario o fecha, restricciones, motivo de encaje y advertencia de demo; al pulsar «Elegir este parche» veo el cierre simulado, sin reserva, pago, contacto ni garantía de cupo.

### Edge Cases

- Rangos invertidos, extremos vacíos, edades negativas o no enteras; grupos sin organizador adulto; tamaño fuera de 2–12; fecha pasada o fuera de la ventana; hora fuera de la franja. No se avanza y se conserva lo válido.
- Edad omitida en uso individual; rango adulto amplio; afinidad por público orientativo que nunca sustituye restricciones de acceso.
- Precio o condición desconocidos; costo grupal; gratuidad real frente a costo desconocido; dato temporal faltante o incoherente. No confirmar compatibilidad que no se puede comprobar.
- Candidato que empieza exactamente al final de la franja; termina exactamente al cierre; evento iniciado, vencido o cancelado; paso de día y medianoche.
- Catálogo vacío, cero, uno o dos candidatos; empates; alternativas agotadas; ajuste sin cambios reales. Respuestas comprensibles sin inventar oferta.
- Cambio de fecha que invalida una hora, de compañía que invalida tamaño o intimidad, o de edades que introduce menores; volver desde detalle y reiniciar.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001 — Entrada**: Permitir explorar sin cuenta tras la confirmación adulta. Mantener Cartago fija y la identificación de demo en inicio, resultados, detalle y cierre. Aceptación: historia 1.1 y 5.6.
- **FR-002 — Compañía y tamaño**: Ofrecer Solo/a, En pareja, Con amigos y En familia, con tamaños 1, 2 y 2–12 respectivamente. No pedir género ni fecha de nacimiento. Aceptación: historia 1.2.
- **FR-003 — Edad colectiva**: Para toda compañía de varias personas pedir un único intervalo inclusivo menor–mayor, con extremos enteros no negativos, menor ≤ mayor y mayor ≥18 porque el organizador participa. Admitir extremos iguales. No recoger una edad por integrante. Aceptación: historias 1.3 y 2.4.
- **FR-004 — Edad individual**: Para Solo/a ofrecer 18–24, 25–34, 35–49, 50–64, 65+ y Prefiero no indicarlo. Comprobar edad mínima con el extremo inferior conocido; al omitir, solo se conoce el umbral adulto confirmado. El público orientativo nunca constituye un veto. Aceptación: historias 1.4 y 2.4.
- **FR-005 — Fecha y franja**: Ofrecer Hoy, Mañana, Elegir día y Ahora. La ventana comprende hoy y los siete días siguientes, sin fechas pasadas. Salvo Ahora, solicitar mañana [06:00,12:00), tarde [12:00,18:00) o noche [18:00,24:00), y permitir una hora exacta opcional dentro de ella. Mostrar la fecha concreta elegida. Aceptación: historia 3 y casos límite temporales.
- **FR-006 — Tiempo disponible**: Recoger máximo de una, dos o tres horas. Una experiencia debe caber íntegramente en ese máximo y en la disponibilidad seleccionada. Sin hora exacta, basta un comienzo posible dentro de la franja y posterior o igual al momento actual para hoy; con hora exacta o Ahora debe poder comenzar en ese instante. Aceptación: historia 3.1, 3.4–3.6.
- **FR-007 — Intención**: Ofrecer Desconectarme, Comer algo rico, Divertirme, Descubrir algo, Aprender o crear, Compartir y conversar, Un momento romántico, Un plan picante (18+) y No sé todavía. En esta última opción ofrecer el rescate de historia 1.5, incluida variedad. Aceptación: historias 1.5 y 5.1–5.2.
- **FR-008 — Elección adulta específica**: Intimidad y coqueteo requieren elección de esa rama y confirmación explícita de que todos son adultos, independientes de la confirmación de entrada. Intimidad exige pareja de dos; coqueteo respeta compañías admitidas por cada experiencia. Nunca inferir estas intenciones ni incluirlas mediante variedad. Aceptación: historia 5.1–5.5.
- **FR-009 — Presupuesto**: Ofrecer Solo gratis, Hasta $20.000, Hasta $40.000, Hasta $70.000 y Sin tope definido, en COP por persona. Usar el precio máximo informado; dividir un precio grupal entre el tamaño admitido y mostrar también el total. Solo gratis exige precio máximo conocido igual a cero. Un máximo desconocido impide garantizar un tope; Sin tope permite mostrarlo como desconocido. Aceptación: historia 2.2–2.3 y prueba de gratuidad de los casos límite.
- **FR-010 — Condiciones**: Ofrecer Sin alcohol, Acceso sin escalones y Bajo techo como selección múltiple; Sin preferencias adicionales excluye las anteriores. Exigir confirmación positiva del catálogo para cada condición seleccionada. Aceptación: historia 2.3; probar dato afirmativo, negativo y desconocido por cada condición.
- **FR-011 — Compatibilidad**: Excluir candidatos incompatibles con compañía, tamaño, edad mínima, presupuesto, condiciones, duración, disponibilidad o autorización adulta. Desconocimiento de un dato imprescindible impide confirmar ese criterio. Ningún refinamiento ni orden puede recuperar un excluido. Aceptación: historias 2, 3 y 5 y casos límite.
- **FR-012 — Eventos fechados**: Distinguir actividad recurrente de evento con inicio y fin concretos. Un evento debe estar activo, no haber comenzado, corresponder a la fecha seleccionada y caber completo en disponibilidad y tiempo máximo; a la hora exacta debe empezar en esa hora. No sustituir su fecha por un horario semanal. Aceptación: historia 3.1–3.5.
- **FR-013 — Resultados explicados**: Mostrar de una a tres experiencias elegibles distintas; ordenar por afinidad con intención, energía, interacción y, si está disponible, público orientativo, conservando desempates estables. En variedad diversificar experiencias compatibles cuando existan alternativas. Cada resultado muestra nombre, actividad/ambiente, lugar ilustrativo, duración, precio por persona y total si aplica, horario o fecha, inicio y fin propuestos y condiciones relevantes. Dar dos razones verificables cuando existan dos; si solo consta compatibilidad, decir «Otra opción compatible con tus condiciones» sin inventar afinidad. No inventar afirmaciones ni porcentajes. Aceptación: historia 2.1 y 2.6; prueba de variedad con al menos dos categorías elegibles.
- **FR-014 — Resumen y edición**: Mostrar un resumen editable antes o junto a resultados. Tras cada cambio conservar datos compatibles, invalidar dependencias incompatibles y recalcular resultados; con menores revocar ramas adultas y su retroalimentación asociada. Aceptación: historias 1.6 y 5.5.
- **FR-015 — Ausencia de oferta**: Informar si no hay coincidencias o el catálogo está vacío, mostrar las restricciones vigentes y proponer cambios específicos realizables. Aplicarlos solo por elección del usuario. Aceptación: historia 2.5 y catálogo vacío.
- **FR-016 — Afinar y retroalimentar**: Ofrecer Más tranquilo, Más animado, Afinar la experiencia, Algo diferente y Qué no te convenció. Afinar permite elegir «Por mi cuenta», «Interactuar durante la actividad» o cambiar a intención romántica, sin inferir coqueteo. Los motivos de rechazo son precio, ambiente, tipo de actividad u horario, con acceso a revisar el criterio relacionado. El rechazo explícito de un tipo excluye esa categoría; se puede retirar y se limpia al cambiar compañía, edades, fecha, franja, intención, presupuesto o condiciones, pero se conserva al ajustar solo energía o interacción. La retroalimentación pertenece a la exploración actual y no crea un perfil persistente. Aceptación: historia 4.1–4.4.
- **FR-017 — Continuidad y agotamiento**: Conservar contexto al volver del detalle. Algo diferente omite lo mostrado para esa misma combinación de criterios; al editar criterios empieza un nuevo conjunto de alternativas. Si se agotan, explicarlo. Nueva búsqueda elimina respuestas, ajustes, motivos y exclusiones. Aceptación: historia 4.3–4.5.
- **FR-018 — Detalle y elección**: Permitir comparar sin abrir todos los detalles y consultar el detalle de cualquiera. Registrar visualmente la elección y cerrar como demostración, sin teléfono, enlace comercial, reserva, pago ni afirmación de disponibilidad real. Aceptación: historia 5.6 y acceso opcional al detalle desde historia 2.1.
- **FR-019 — Honestidad**: Identificar experiencias, lugares, precios, horarios y disponibilidad como ejemplos; distinguir dato desconocido de cumplimiento confirmado. La elección recomienda una experiencia, no conecta perfiles ni coordina desconocidos. Aceptación: historias 1.1, 2.3 y 5.4–5.6.
- **FR-020 — Uso accesible**: El recorrido debe poder completarse desde 320 px sin desplazamiento horizontal, con ampliación al 200 %, teclado, foco visible, controles de al menos 44×44 y etiquetas comprensibles. Los textos deben alcanzar contraste mínimo 4,5:1 y ningún estado depender solo del color. Errores y estados vacíos explican cómo continuar sin perder las respuestas válidas. Aceptación: recorrer historias 1–5 bajo esas condiciones, incluidos errores y ausencia de resultados.
- **FR-021 — Tipo de experiencia**: Permitir filtrar Todos, Actividades o Eventos sin perder las demás respuestas ni exceder tres resultados. Aceptación: con un conjunto elegible mixto, Actividades muestra solo recurrentes y Eventos solo fechados; Todos recupera ambos tipos y un tipo vacío produce el estado de FR-015.

### Key Entities *(include if feature involves data)*

- **Exploración**: Compañía, tamaño, rango colectivo o franja individual opcional, declaración adulta, fecha/franja/hora, tiempo disponible, intención, confirmación adulta específica, presupuesto, condiciones y ajustes. No es una cuenta ni un historial personal.
- **Experiencia**: Actividad, ambiente, ubicación ilustrativa en Cartago, compañías/tamaños admitidos, edad mínima, intenciones, energía, interacción, duración, precios y base de cobro, condiciones, carácter ilustrativo y alcance general, íntimo o de coqueteo.
- **Disponibilidad**: Para recurrentes, días y apertura/cierre; para eventos, inicio y fin fechados y estado. Se interpreta respecto de la hora de Cartago y de un momento de referencia visible en la demo.
- **Recomendación**: Experiencia elegible, razones basadas en sus datos y orden para las respuestas vigentes.
- **Retroalimentación y elección**: Motivo de rechazo, ajustes y alternativas ya vistas en una exploración; experiencia elegida y confirmación de cierre simulado.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001 — Autonomía**: En validación con cinco adultos de Cartago, al menos cuatro completan una elección sin ayuda; mediana desde inicio hasta elección ≤2 minutos. Son metas de aceptación, todavía no resultados observados.
- **SC-002 — Comprensión**: Los cinco participantes distinguen explícitamente elección de demo y reserva real al terminar.
- **SC-003 — Seguridad de la recomendación**: Cero recomendaciones violan una restricción en los escenarios de esta especificación, incluidos límites de precio/edad/horario, desconocidos, menores, eventos pasados/cancelados y refinamientos.
- **SC-004 — Comprensión y utilidad**: Al menos cuatro de cinco participantes identifican una razón de encaje de su elección y califican su relevancia con 4 o 5 sobre 5. Este umbral de relevancia es una hipótesis añadida para validar utilidad.
- **SC-005 — Recuperación**: En el ensayo de ausencia de coincidencias, al menos cuatro de cinco ajustan un criterio y vuelven a buscar sin ayuda; todos conservan sus demás respuestas válidas.
- **SC-006 — Cobertura de la demostración**: Con 22 registros ilustrativos (18 generales, tres eventos y una experiencia íntima), todos los escenarios de aceptación se pueden ejecutar con el catálogo base o variantes controladas señaladas, sin depender de oferta ni contactos reales. Cada consulta muestra entre cero y tres resultados.
- **SC-007 — Accesibilidad del recorrido**: El 100 % de los pasos necesarios para buscar, corregir, refinar, volver del detalle y elegir son operables con teclado y cumplen las condiciones de FR-020, incluidos error y estado vacío.

## Assumptions

- **Fuentes y precedencia**: La instrucción de esta entrega y la constitución vigente guían el alcance; los cuatro documentos aportan contexto. Las resoluciones de discrepancias y referencias precisas están en [source-review.md](source-review.md). Esta especificación es la referencia de producto para la planificación de esta entrega.
- **Propósito y límites**: Se entrega descubrimiento guiado, comparación, retroalimentación, detalle y elección simulada de actividades y eventos en Cartago. No incluye cuentas, pagos, reservas, contacto comercial, cupos en tiempo real, reseñas, perfiles de citas, chat entre personas, comunidad, gamificación, publicación por organizadores, otras ciudades, geolocalización ni personalización por historial. Tampoco compromete etapas posteriores del roadmap.
- **Edades**: La persona organizadora participa y es adulta; sus acompañantes pueden ser menores en planes generales. La declaración adulta es de uso, sin verificación documental. El rango colectivo representa extremos reales, no cantidades de personas por edad; no se deducen gustos a partir de edad, género o compañía. Para 65+ basta el mínimo conocido de 65 en las restricciones actuales de edad mínima.
- **Tiempo**: Cartago usa su hora local. Para reproducir los ejemplos se declara visible el sábado 16 de enero de 2027 a las 18:00 como momento de demo, sin presentarlo como hora real. La ventana de siete días se interpreta como hoy más los siete siguientes; la duración es un máximo. Un inicio debe ser anterior al final de la ventana y el final puede coincidir con él; 24:00 es la medianoche siguiente. Sin hora exacta se propone el primer inicio viable de cada experiencia en la franja. La primera entrega no abarca experiencias que necesiten sobrepasar esa medianoche.
- **Datos de validación**: El catálogo base tiene todos sus eventos activos y datos completos para los filtros principales. Casos cancelados, vencidos, valores desconocidos, catálogo vacío y datos inválidos se ensayan con variantes controladas, sin afirmar que ya existan en sus filas originales. Las listas de identificadores de la demo son ejemplos sujetos a todas las restricciones, no una obligación de mostrarlos siempre.
- **Afinidad**: Una experiencia elegible puede encajar por intención principal o secundaria. Los pesos exactos y desempates se concretarán al planificar y deberán preservar estabilidad, explicaciones y las restricciones. No hay un orden obligatorio de identificadores en esta especificación.
- **Validación**: La presentación de tres minutos es un guion de exposición. Llegar a resultados en treinta segundos se medirá como hipótesis, sin convertirlo en criterio de aprobación. Los umbrales nuevos de SC-004 y SC-005 se distinguen de las metas originales de la demo.
- **Dependencias y decisiones técnicas**: Se requiere un catálogo ilustrativo suficiente y coherente, un contexto temporal declarado y participantes para validar. La arquitectura, herramientas, formatos de almacenamiento y una posible guía generativa se tratan por separado en [source-review.md](source-review.md); no son necesidades de esta experiencia de usuario.
