# Parchea: exploración y alcance del MVP

Estado: propuesta funcional para revisión. No describe una aplicación ya construida.

## 1. La decisión de producto

Parchea ayuda a una persona que quiere hacer algo en Cartago, pero aún no sabe qué, a elegir una experiencia compatible con su momento. La exploración es parte del producto: ayuda a expresar una intención antes de recomendar lugares.

**Promesa:** «Cuéntanos cómo quieres pasarla y te ayudamos a encontrar un parche».

**Resultado esperado:** elegir una de hasta tres experiencias, entender por qué encaja y consultar cómo realizarla. Una experiencia combina actividad, ambiente, duración y condiciones; un mismo establecimiento podría ofrecer varias experiencias.

Decisiones confirmadas por el usuario:

- Cartago, Valle del Cauca, Colombia, como ciudad piloto.
- Catálogo de muestra y recorrido completo para la demostración.
- Persona adulta que organiza para sí misma, pareja, amigos o familia; sin crear cuenta.
- Preguntas cortas con botones y refinamiento después de ver resultados.
- Evolución futura hacia una guía de exploración con IA.
- Incorporar edades, día y franja horaria, retroalimentación y eventos en la exploración.
- Distinguir plan romántico de intimidad en pareja con alojamiento y de conocer personas para coquetear.

Las cantidades, umbrales y reglas descritas a continuación son propuestas de diseño y deben validarse. Se conservan los documentos originales como antecedentes.

## 2. Qué entra y qué se aplaza

| Primera versión demostrable | Después de validar el flujo |
| --- | --- |
| Ciudad fija visible: Cartago | Otras ciudades y geolocalización consentida |
| Cuatro formas de compañía | Perfiles e historial entre sesiones |
| Día, mañana/tarde/noche y tiempo disponible; hora exacta opcional | Calendario y recordatorios |
| Edades como contexto y restricciones de edad de cada actividad | Personalización por historial |
| Intención, presupuesto y restricciones aplicables | Conversación libre con IA |
| Catálogo local de muestra, etiquetado | Datos reales con mantenimiento y verificación |
| Filtro de compatibilidad y orden por afinidad | Aprendizaje a partir de retroalimentación |
| Hasta tres resultados explicados | Más opciones y personalización persistente |
| Detalle, selección y ajuste de respuestas | Contacto comercial y reservas integradas |
| Estados sin coincidencias y datos desconocidos | Panel de negocios y gestión de cupos |
| Actividades recurrentes y eventos con fecha definida | Publicación de eventos por organizadores |
| Romántico; intimidad con alojamiento y eventos para coquetear con elección explícita de adultos | Perfiles de citas y coordinación entre desconocidos |

Quedan fuera del MVP: cuentas, pagos, reservas propias, reseñas, chat entre personas, búsqueda de perfiles, comunidad y gamificación. «Voy solo» permite descubrir actividades y, si una persona adulta lo elige, eventos para conocer gente. El producto recomienda experiencias; la conexión entre perfiles es una evolución aparte.

La demo usa 22 registros: 18 actividades generales, tres eventos fechados y una experiencia de intimidad con alojamiento. Todos son ilustrativos. Las preguntas y reglas permiten demostrar el valor antes de incorporar una IA generativa.

## 3. Principios de la exploración

- Preguntar por decisiones que cambien las recomendaciones; evitar llenar un perfil antes de aportar valor.
- Una pregunta principal por pantalla; botones grandes, etiquetas claras y progreso visible.
- Diferenciar preferencias flexibles de restricciones que no se pueden incumplir.
- Permitir volver y cambiar respuestas sin reiniciar. Conservar solo las respuestas que sigan siendo válidas.
- Aceptar «No sé todavía» cuando sea razonable. Esa respuesta abre exploración; no significa aceptar cualquier condición.
- Mostrar un resumen editable antes o junto a los resultados, con botones «Cambiar» por criterio.
- No deducir intereses por género, edad o compañía. Una pareja puede querer aventura y una familia un plan animado.
- No presentar afinidad como probabilidad de satisfacción ni usar porcentajes de compatibilidad sin validar.

No conviene pedir «¿eres hombre o mujer?» en este flujo: no hay una decisión funcional que lo necesite. Tampoco se requiere fecha de nacimiento. La entrada indica que el servicio está dirigido a adultos y pide confirmar «Tengo 18 años o más»; es una declaración de uso, no una verificación documental. Si no se confirma, no se continúa en esta versión.

La edad cumple dos funciones: comprobar restricciones reales y aportar contexto de afinidad. No excluir a mayores de 50 de una fiesta por su edad. El interés y la energía elegidos pesan más que un público objetivo orientativo. El límite de acceso solo se aplica cuando el catálogo declara una restricción, con fuente al pasar a datos reales.

## 4. Recorrido completo

Inicio → compañía y edades → día y franja → intención → presupuesto → condiciones aplicables → resultados → retroalimentación → detalle → elección.

La pantalla inicial dice «¿Qué hacemos en Cartago?» y ofrece «Encontrar mi parche». Informa «Demo con experiencias de ejemplo» y solicita la confirmación de mayoría de edad. Ciudad fija y modo demo permanecen visibles en resultados y detalle.

Se proponen cuatro pasos base (compañía y edades, momento, intención y presupuesto). Las preguntas dependientes aparecen dentro del paso correspondiente. Las condiciones adicionales se consultan al final, con «Sin preferencias adicionales». No prometer una duración de 30 segundos: medir cuánto tarda realmente este recorrido.

### Paso 1. ¿Con quién vas a parchar?

Botones: **Solo/a · En pareja · Con amigos · En familia**. Selección única.

| Respuesta | Pregunta dependiente | Uso |
| --- | --- | --- |
| Solo/a | Ninguna obligatoria; tamaño = 1 | Actividades compatibles con asistencia individual |
| En pareja | Tamaño = 2; una pregunta por el rango de edades de la pareja | Compatibilidad del conjunto; no implica romance |
| Con amigos | «¿Cuántos van, incluyéndote?»; número entero de 2 a 12 | Comprobar tamaño de grupo |
| En familia | «¿Cuántos van, incluyéndote?»; de 2 a 12 | Comprobar tamaño de grupo |

Para pareja, amigos y familia, hacer una sola pregunta: **«¿Entre qué edades están quienes van, incluyéndote?» → De [22] a [35] años**. Se introducen únicamente los dos extremos del rango del grupo; no se abre un formulario por participante ni se solicitan edades individuales. Ejemplos: amigos de 22 a 35; familia de 6 a 55; pareja de 30 a 40.

El límite inferior comprueba restricciones y determina si hay menores; el superior describe la amplitud del grupo para afinidad. No repetir «¿Van menores?» ni «¿Todos son adultos?» cuando el rango ya lo responde. Admitir extremos iguales, por ejemplo 30–30; validar valores enteros no negativos, mínimo ≤ máximo y máximo ≥ 18, porque quien organiza es adulto y está incluido. Si la persona solo conoce un rango amplio, usar el límite inferior declarado de forma conservadora, sin pedir edades de cada integrante.

Si el grupo supera 12, informar que la demo cubre hasta 12 y permitir ajustar o salir; no recortar silenciosamente el grupo. Este límite es de la demostración, no de los negocios de Cartago.

Solo si va solo, preguntar **«¿En qué rango de edad estás?»**: **18–24 · 25–34 · 35–49 · 50–64 · 65 o más · Prefiero no indicarlo**. Selección única. Esta pregunta no aparece después del rango grupal. No pedir nombres, género ni fecha de nacimiento. Omitir el rango individual permite recomendar usando la declaración de mayoría de edad, sin demostrar una edad mínima superior a 18.

Los rangos sirven para dar una señal pequeña de afinidad cuando el organizador declara un público objetivo; no son un veto ni una predicción de gustos. Si una persona de 58 años elige divertirse y ambiente animado, una fiesta compatible sigue siendo candidata. Tampoco excluir una actividad tranquila a una persona joven.

### Paso 2. ¿Cuándo te gustaría hacerlo?

Primero: **Hoy · Mañana · Elegir día · Ahora**. «Elegir día» permite escoger una fecha dentro de los próximos siete días; mostrar siempre día de la semana y fecha. «Mañana» resuelve una fecha, mientras **«En la mañana»** identifica una franja.

Para una fecha, preguntar **«¿En qué momento?» → En la mañana (06:00–12:00) · En la tarde (12:00–18:00) · En la noche (18:00–24:00)**. Son límites propuestos para el prototipo; las 24:00 equivalen a las 00:00 del día siguiente. Se excluye el extremo final al elegir una hora de inicio. Añadir **«Tengo una hora exacta»** como ajuste opcional. No exigir una hora para explorar.

Preguntar «¿Cuánto tiempo tienes?» con **1 hora · 2 horas · 3 horas**. Esa es la duración máxima de la actividad, no la cantidad de tiempo que debe llenarse. «Ahora» usa el instante actual como inicio exacto y omite la franja; fuera del horario 06:00–24:00 de esta demo invita a elegir otro momento.

- Actividad recurrente: debe operar ese día de semana y tener un intervalo continuo dentro de la franja en el que quepa completa. Proponer el primer inicio posible a partir de la apertura, el comienzo de la franja y el momento actual si es hoy. Si se eligió hora exacta, usarla y comprobar el intervalo completo.
- Evento: su inicio y fin deben caber en la franja y su duración en el tiempo disponible. Si se indicó hora exacta, el inicio del evento debe coincidir; si ya empezó, no recomendarlo como asistible salvo una política explícita de entrada tardía, fuera del alcance de esta demo.
- Mostrar «Inicio sugerido 19:00» para una actividad flexible o «Comienza a las 20:00» para un evento. Coincidir con la noche no significa estar disponible durante toda la noche.
- No recomendar eventos pasados, cancelados ni de otro día. Horario no equivale a cupo disponible.
- El tiempo declarado cubre la actividad. La demo no calcula desplazamiento; indicar «Ten en cuenta el tiempo para llegar».

Usar `America/Bogota`. Los eventos del catálogo de muestra tienen fechas de simulación visibles. La primera demo cubre actividades que terminan dentro de la franja elegida; los eventos que atraviesan medianoche requieren ampliar esa regla después.

### Paso 3. ¿Qué te provoca hoy?

Elegir una intención principal: **Desconectarme · Comer algo rico · Divertirme · Descubrir algo · Aprender o crear · Compartir y conversar · Un momento romántico · Un plan picante (18+) · No sé todavía**.

Si elige una intención concreta, pasar al siguiente paso; «Picante» requiere la subpregunta descrita abajo. No añadir preguntas de personalidad ni de estado emocional como requisito.

Si elige «No sé todavía», hacer una única pregunta de rescate: **«¿Qué te suena mejor: descansar, activarte o probar algo nuevo?»**, con opción **«Sorpréndeme con variedad»**. Mapear descansar a desconectarse, activarte a divertirse y probar algo nuevo a descubrir. La persona puede corregir esa interpretación.

El ambiente se afina después de la primera recomendación. «Tranqui» y «animoso» se expresan como energía baja o alta; «extrovertido» se convierte en «Quiero una actividad para interactuar» y se pregunta como preferencia puntual, sin etiquetar la personalidad. «Amoroso» se presenta como «Un momento romántico», sin inferirlo de «en pareja».

**Romántico** significa compartir afecto, conversación o una experiencia especial; no implica intimidad sexual ni alojamiento. **Picante** abre una pregunta: **«¿Qué buscas?» → Intimidad con mi pareja · Conocer personas y coquetear**. La primera incluye alojamiento para una pareja adulta; la segunda recomienda actividades o eventos sociales para adultos que declaren ese propósito, sin prometer encuentros ni reciprocidad.

Ambas opciones requieren que todos los participantes sean adultos y una elección explícita (`adult_opt_in=true`). «Intimidad con mi pareja» exige compañía pareja y dos personas; si no coincide, pedir revisar compañía, sin cambiarla automáticamente. Con menores en el grupo estas opciones no se habilitan. Si cambia el grupo o deja de cumplirse esa condición, borrar la autorización y pedir otra intención. La demo usa descripciones neutrales, sin perfiles ni imágenes explícitas.

No mezclar experiencias de intimidad ni de coqueteo en «Sorpréndeme», alternativas generales o resultados familiares. Su visibilidad requiere la intención específica. El alojamiento muestra precio, duración y modalidad de uso declarada; no asumir que dos horas son una noche completa ni que existe reserva.

### Paso 4. ¿Cuánto quieres gastar por persona?

Usar un máximo en COP, no bandas ambiguas: **Solo gratis · Hasta $20.000 · Hasta $40.000 · Hasta $70.000 · Sin tope definido**.

El importe representa el costo estimado completo de la actividad por persona, con impuestos/cargos incluidos cuando se conozcan; excluye transporte y consumos opcionales. Cuando el precio sea un rango, comparar su máximo con el tope. Cuando el cobro sea por grupo, conservar ese dato y mostrar la conversión usando el tamaño real del grupo.

«Sin tope definido» significa que no se aplica un filtro de gasto; no permite inventar precios ni significa presupuesto ilimitado. Mostrar «Precio por confirmar» si falta. Con un tope explícito, una experiencia de precio desconocido no puede aparecer entre las coincidencias confirmadas.

### Condiciones aplicables. ¿Algo que debamos tener en cuenta?

Opciones: **Sin preferencias adicionales · Sin alcohol · Acceso sin escalones · Bajo techo**. Se puede marcar más de una condición; «Sin preferencias adicionales» desmarca las demás.

Estas condiciones son restricciones. «Sin alcohol» significa que la actividad no incluye consumo de alcohol, no que todo el lugar esté libre de alcohol; aclararlo en detalle. «Acceso sin escalones» no certifica otras necesidades de accesibilidad. Si el catálogo desconoce una condición, no declarar compatibilidad.

No agregar dieta, mascota, ruido, transporte o cercanía sin datos suficientes para respetarlos. Pueden entrar como refinamientos futuros cuando exista cobertura. La demo no consulta clima.

## 5. Resultados que ayudan a decidir

Encabezado: **«Estos parches van con lo que buscas»**, seguido del resumen editable: «En pareja · sábado en la noche · hasta 2 horas · desconectarme · máximo $40.000 por persona». Si la persona indicó una hora exacta, mostrarla también.

Cada tarjeta presenta:

- Nombre de la experiencia y descripción de una frase.
- Dos razones reales de afinidad: «Ambiente tranquilo» y «Actividad de 90 minutos dentro de tu horario».
- Duración, precio máximo estimado por persona y condición de demo.
- Ubicación descriptiva de muestra; no inventar direcciones reales.
- Acción «Ver el plan».

Se muestran entre una y tres coincidencias; no rellenar tres tarjetas con opciones incompatibles. Cuando falten datos, explicitar «Por confirmar» y separar esas opciones de las coincidencias que sí cumplen.

Debajo: **«¿Qué cambiarías?» → Más tranquilo · Más animado · Algo diferente · Cambiar respuestas**, y un botón secundario **«Afinar la experiencia»**.

«Más tranquilo» o «Más animado» sustituye la preferencia de energía anterior y reordena. No modifica presupuesto, menores, restricciones ni horario. «Algo diferente» excluye temporalmente los identificadores ya mostrados y busca nuevas coincidencias. Si se agotan, mostrar «No quedan más opciones con estas condiciones» y ofrecer volver a las anteriores o editar criterios.

«Afinar la experiencia» abre opciones no obligatorias: **Interactuar durante la actividad** (`preferred_interaction=activity`), **Ir a mi ritmo** (`independent`) y **Un momento romántico**. Las dos primeras sustituyen la preferencia de interacción; la última cambia explícitamente la intención a `romantico`, actualiza el resumen y conserva las restricciones. No se condicionan a género ni compañía. La interacción no promete conocer personas, ni activa una función de búsqueda de acompañantes. Se puede quitar cada preferencia desde el resumen.

Añadir **«¿Qué no te convenció?» → Precio · Ambiente · Tipo de actividad · Horario**. Precio abre la edición del tope; ambiente permite elegir energía; tipo de actividad permite excluir esa categoría durante la búsqueda; horario abre día y franja. No bajar ni subir topes sin que la persona elija el nuevo valor. Guardar solo en la sesión qué se rechazó y por qué. Los filtros visibles **Todos · Actividades · Eventos** permiten explorar el tipo de oferta sin otro paso obligatorio.

Cambiar una respuesta o preferencia inicia una búsqueda nueva y limpia `excluded_ids`. «Algo diferente» acumula exclusiones dentro de la misma búsqueda; «Volver a las anteriores» las limpia. Así las exclusiones de una búsqueda previa no ocultan opciones válidas después de editar.

Cambiar compañía, edades, día, franja, intención, presupuesto o condiciones limpia también `excluded_categories`. Los refinamientos de energía e interacción conservan esas categorías; se pueden quitar desde el resumen. La acción «Tipo de actividad» añade la exclusión elegida a la búsqueda actual. Al incorporar menores se borra además el feedback de la búsqueda adulta anterior.

Ejemplos de mensajes:

- «Solo encontramos dos opciones que cumplen tu horario y presupuesto».
- «No encontramos opciones que cumplan todas tus condiciones. Puedes cambiar la hora o ampliar el presupuesto».
- «Esta alternativa cuesta hasta $50.000 por persona; supera tu tope de $40.000. ¿Quieres cambiar tu presupuesto?».

Una alternativa incompatible nunca se intercala como si cumpliera. Primero se explica el cambio concreto y solo se recalcula después de que la persona lo acepte. No sugerir eliminar restricciones de edad ni reinterpretar accesibilidad desconocida como confirmada.

## 6. Detalle y cierre de la demo

Detalle: qué se hace, ambiente, para quién aplica, fecha/hora elegidas, duración, costo por persona y total estimado del grupo, condiciones, datos desconocidos y cómo se organizaría.

En el catálogo de muestra, el botón final es **«Elegir este parche»**. Abre un resumen: **«Elegiste este plan de ejemplo. En una versión con información verificada podrías consultar al organizador. No se ha hecho una reserva»**.

El éxito demostrable es llegar a una elección informada, no una reserva ni asistencia. No añadir WhatsApp, teléfonos, enlaces comerciales o ubicaciones inventadas. El contacto real se habilita únicamente para registros con canal válido, verificado y claramente diferenciado; queda fuera de esta demo de muestra.

## 7. Motor de recomendación propuesto

Primero comprobar compatibilidad; después ordenar por preferencias. La interfaz de preguntas y una futura IA deben usar el mismo contexto y las mismas reglas.

### Filtros obligatorios

1. Ciudad = Cartago; experiencia activa en el catálogo.
2. Compañía admitida y tamaño del grupo dentro del intervalo registrado.
3. Edad mínima compatible con la persona más joven del grupo; ante información insuficiente, no confirmar elegibilidad.
4. Coincidencia de día de semana o fecha del evento y franja; intervalo completo viable según las reglas del paso 2; duración ≤ tiempo disponible. Un evento pasado o cancelado se excluye.
5. Precio máximo por persona conocido ≤ tope, si existe; costo cero conocido para «Solo gratis». Si es por grupo, dividir el máximo por el tamaño real antes de comparar.
6. Todas las condiciones seleccionadas con valor verdadero conocido.
7. En intimidad o coqueteo: mayoría de edad del grupo, elección explícita y coincidencia entre intención y ámbito de descubrimiento del registro. Las categorías excluidas y el tipo de oferta seleccionado también se respetan.

Un dato desconocido en un filtro obligatorio excluye de coincidencias confirmadas, pero puede mostrarse aparte como «Requiere confirmación», sin afirmar que cumple. La demo usa datos completos para facilitar la verificación. No confundir horario publicado con cupo disponible: no hay inventario ni reservas en el MVP.

### Afinidad entre candidatos compatibles

Puntuación interna propuesta, sin mostrarla como porcentaje:

- +4 si coincide la intención principal; +2 si coincide una intención secundaria declarada en el catálogo; no sumar ambas por la misma intención.
- +2 si coincide la energía solicitada mediante refinamiento; 0 si no se pidió.
- +1 si coincide la preferencia de interacción solicitada mediante refinamiento; 0 si no se pidió o falta el dato.
- +1 por afinidad de edades cuando el público objetivo declarado cubre el rango completo del grupo, o la franja individual si va solo; 0 si la cobertura es parcial, falta el dato o no se indicó rango individual. No inferir cuántas personas hay de cada edad a partir de los extremos. El público objetivo no es una restricción y nunca genera un descarte por sí mismo.

Si no hay intención definida, no dar puntos por intención y priorizar variedad. Ordenar por puntaje y luego por identificador estable. Seleccionar primero la mejor opción y preferir categorías distintas para las siguientes entre candidatos con el mismo puntaje. No degradar una coincidencia más afín solo para forzar variedad.

Conservar para cada resultado los filtros comprobados y las preferencias coincidentes; generar la explicación desde esos datos. Si solo cumple restricciones y no coincide con la intención, rotular «Otra opción compatible con tus condiciones», sin afirmar afinidad con esa intención.

La variedad es deseable; las restricciones son obligatorias. Nunca relajar filtros automáticamente para llenar resultados.

## 8. Contrato de datos mínimo

| Objeto | Campos necesarios |
| --- | --- |
| Contexto de búsqueda | `city`, `adult_confirmed`, `company`, `group_size`, `group_age_min`, `group_age_max`, `youngest_age_min`, `solo_age_band`, `search_date`, `daypart`, `time_mode`, `exact_start_at`, `timezone`, `available_minutes`, `intent`, `adult_opt_in`, `budget_cap_cop`, `constraints`, `preferred_energy`, `preferred_interaction`, `offer_kind`, `excluded_ids`, `excluded_categories`, `feedback` |
| Experiencia | `id`, `title`, `description`, `category`, `kind`, `city`, `location_label`, `companies`, `group_min`, `group_max`, `min_age`, `audience_age_bands`, `discovery_scope`, `primary_intent`, `secondary_intents`, `energy`, `interaction`, `duration_minutes` |
| Programación | Recurrente: `days`, `opens`, `closes`; evento: `event_start`, `event_end`, `status`; zona horaria explícita. Resultado: `suggested_start_at`, `suggested_end_at` |
| Precio | `currency`, `price_basis`, `price_min`, `price_max`, inclusiones, exclusiones, `price_status` |
| Condiciones | `no_alcohol_in_activity`, `step_free_access`, `indoors`: verdadero, falso o desconocido |
| Procedencia | `data_mode` = ilustrativo o verificado; fuente y fecha de revisión para información real; contacto válido opcional |
| Resultado | `experience_id`, `matched_preferences`, `checked_constraints`, `unknown_fields`, `score`, tipo coincidencia/alternativa, explicación |

En pareja, amigos o familia, `group_age_min` y `group_age_max` guardan el rango colectivo; `youngest_age_min` se deriva del primero. En solo, ambos campos grupales son nulos y `solo_age_band` guarda la franja elegida; su límite inferior determina `youngest_age_min`, o 18 si se omite. No se almacenan edades por participante ni identidad de menores. `null` en presupuesto significa sin tope declarado; `0` significa solo gratis. No usar cadenas vacías para representar desconocidos.

El CSV adjunto contiene 22 registros ilustrativos. `kind=recurring` usa días de semana y ventanas locales; `kind=event` usa inicio y fin fechados. `status=active` es un supuesto de la demo. `all` en compañía se expande a las cuatro opciones. `daily` significa todos los días; en listas semanales, 1=lunes y 7=domingo. Las excepciones y festivos exigen datos mantenidos al pasar al piloto real.

Convenciones del CSV: compañía `solo|pareja|amigos|familia`; energía `low|medium|high`; intención `desconectarme|comer|divertirme|descubrir|aprender|compartir|romantico|intimidad|conocer_personas`; interacción `independent|group|activity`. `discovery_scope=general|intimidad|coqueteo` controla la visibilidad, no una preferencia de ranking. `audience_age_bands` usa `18_24|25_34|35_49|50_64|65_plus`, sin dato si está vacío. `price_basis=person|group` conserva la unidad real de cobro. `|` separa valores múltiples. Son etiquetas internas: la interfaz presenta frases claras. `data_mode=illustrative` señala datos de ejemplo.

Persistencia propuesta: solo durante la sesión; «Empezar de nuevo» borra contexto y exclusiones. Conservar criterios al volver desde detalle. No solicitar cuenta, ubicación precisa ni nombre.

## 9. Qué cambia frente a los originales

| Base documental | Concreción de esta propuesta |
| --- | --- |
| Intención, compañía y disponibilidad | Preguntas, opciones, dependencias y manejo de indecisión |
| Ciudad piloto por definir | Cartago confirmada por el usuario |
| Ahora, noche o fin de semana; fecha posterior | Fecha resuelta y franja como entrada; hora exacta opcional e inicio concreto en el resultado |
| Presupuesto opcional | Paso base con salida «Sin tope definido» |
| Hasta tres recomendaciones | Filtros obligatorios, puntuación, empates y agotamiento |
| Contactar al negocio cuando exista dato válido | Selección simulada para catálogo de muestra sin contactos inventados |
| IA en la evolución | Contexto estructurado y límites compartidos con el motor |
| Meta de menos de 30 segundos | Hipótesis que se mide; no promesa con el recorrido ampliado |
| Expansión con eventos y funciones para adultos | Eventos de muestra y dos intenciones adultas explícitas; perfiles y chat social siguen aplazados |

## 10. Evolución hacia una guía con IA

En el futuro la persona puede escribir: «Quiero salir con mi pareja el sábado en la noche, algo tranqui y barato». La IA extrae compañía, día, franja y energía; pregunta el tope porque «barato» no define un valor y completa edades y tiempo disponible si faltan. La hora exacta sigue siendo opcional. Confirma las interpretaciones antes de recomendar.

La IA elige la siguiente pregunta según el dato faltante que más puede cambiar el conjunto de candidatos. Puede omitir preguntas ya respondidas en lenguaje natural y ofrecer botones cuando ayuden. Si no sabe qué quiere, propone contrastes sencillos; no diagnostica emociones ni atribuye personalidad.

Arquitectura funcional: mensaje → extracción de contexto → detección de ambigüedades → siguiente pregunta/confirmación → motor de compatibilidad → explicación basada en catálogo → refinamiento.

La IA puede ayudar a expresar la intención y explicar resultados. No puede inventar establecimientos, completar precios desconocidos, asumir cupos, cambiar restricciones sin permiso ni ejecutar reservas inexistentes. Se conserva un modo con botones para completar el recorrido.

No se necesita entrenar un modelo para este MVP. Primero validar que las preguntas y los datos permiten elegir; después evaluar si la conversación reduce esfuerzo y mejora la decisión.

## 11. Orden sugerido de construcción y cierre de alcance

1. Validar etiquetas y comprensión con personas que organicen salidas en Cartago.
2. Revisar el catálogo de muestra y asegurar cobertura de los cuatro tipos de compañía.
3. Implementar contexto y motor determinista; verificar los escenarios del guion.
4. Construir preguntas, resumen editable, tarjetas, detalle y elección simulada.
5. Probar refinamientos, vuelta atrás y ausencia de resultados.
6. Ensayar la demo y medir comprensión, relevancia y tiempo de decisión.

Supuestos a validar: límite de 12 personas, horizonte de siete días, rangos de edad, límites de mañana/tarde/noche, topes propuestos, utilidad del presupuesto como paso base y suficiencia de tres duraciones. No representan hábitos comprobados de Cartago. La selección de lugares reales y verificación comercial pertenece a una siguiente etapa.

El guion de demostración y los criterios de aceptación están en [Demo y validación](Demo_y_Validacion.md).
