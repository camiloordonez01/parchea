# Parchea: mapa del flujo y evolución

Complementa la [especificación del MVP](Exploracion_y_Alcance_MVP.md). Su propósito es permitir revisar el recorrido y conservar las ideas de los documentos originales sin incorporarlas todas a la primera versión.

## Mapa de la exploración

```mermaid
flowchart TD
    A[Inicio: Cartago y datos de ejemplo] --> B{Confirma ser adulto}
    B -->|No| Z[Fin: esta versión está dirigida a adultos]
    B -->|Sí| C[Elegir compañía]
    C -->|Solo| D[Tamaño 1: adulto confirmado]
    C -->|Pareja| E[Tamaño 2]
    C -->|Amigos o familia| F[Preguntar tamaño]
    E --> G[Una pregunta: rango de edades del grupo]
    F --> G
    G --> I[Día, mañana o tarde o noche y tiempo disponible]
    D --> AA[Rango individual o prefiero no indicarlo]
    AA --> I[Día, mañana o tarde o noche y tiempo disponible]
    I --> J[Qué te provoca]
    J -->|Intención general o romántica| L[Tope de gasto por persona]
    J -->|Picante| X{Grupo adulto confirmado}
    X -->|Sí| Y[Intimidad en pareja o conocer personas y coquetear]
    X -->|No| W[Elegir una intención general]
    W --> J
    Y --> L
    J -->|No sé todavía| K[Descansar, activarte, probar algo nuevo o variedad]
    K --> L
    L --> M[Condiciones adicionales o ninguna]
    M --> N[Resumen editable y búsqueda]
    N --> O{Hay coincidencias}
    O -->|Sí| P[Mostrar de una a tres opciones explicadas]
    O -->|No| Q[Explicar y ofrecer editar criterios]
    Q --> N
    P -->|Más tranquilo o animado| R[Actualizar energía y recalcular]
    P -->|Afinar la experiencia| V[Elegir interacción o cambiar intención a romántica]
    P -->|Algo diferente| S[Excluir lo mostrado y recalcular]
    P -->|Qué no te convenció| FB[Editar precio, ambiente, categoría u horario]
    R --> O
    V --> O
    S --> O
    FB --> N
    P -->|Cambiar respuestas| N
    P -->|Ver el plan| T[Detalle de la experiencia]
    T -->|Volver| P
    T -->|Elegir este parche| U[Resumen de elección simulada]
```

«Resumen editable» permite regresar al paso concreto que se desea cambiar. Al volver se recalculan las dependencias: cambiar de familia a solo elimina tamaño y edades anteriores; modificar día o franja conserva compañía e intención. Si se añaden menores, se borra la elección de intimidad o coqueteo y se pide otra intención. El resumen aparece al llegar a resultados y no añade un formulario obligatorio.

Si «Algo diferente» agota las opciones, explicar que ya se mostraron las coincidencias y ofrecer volver a las anteriores o cambiar respuestas. Si un refinamiento mantiene el orden, explicarlo; no fabricar cambios para aparentar personalización.

## Qué debe resolver cada pantalla

| Pantalla | Decisión de la persona | Condición para continuar |
| --- | --- | --- |
| Inicio | Entender la propuesta y entrar | Confirmación de mayoría de edad |
| Compañía y edades | Para quién busca el plan | Tamaño y un único rango del grupo; si va solo, franja individual u omisión explícita |
| Momento | Qué día, en qué franja y cuánto tiempo tiene | Fecha y franja válidas; hora exacta opcional |
| Intención | Qué quiere vivir o cómo explorar | Intención o variedad explícita; intimidad y coqueteo requieren grupo adulto y elección específica |
| Presupuesto | Cuál es su máximo por persona | Tope concreto, solo gratis o sin tope definido |
| Condiciones | Qué necesita respetar | Condiciones elegidas o ninguna |
| Resultados | Comparar opciones y afinar | Elegir ver un detalle; no es obligatorio escoger la primera opción |
| Sin coincidencias | Cambiar algo o salir | Acción explícita; nunca relajar restricciones automáticamente |
| Detalle | Evaluar si el plan le sirve | Puede elegir o volver sin perder contexto |
| Cierre | Entender qué eligió | Elección simulada; sin reserva ni contacto ficticio |

Las subpreguntas se muestran únicamente cuando aplican. El progreso señala el paso actual; no oculta que dentro de compañía o momento puedan aparecer preguntas dependientes. Los mensajes se formulan como exploración, sin pedir completar un perfil.

## Etapas y condiciones para avanzar

Estas etapas son una secuencia propuesta, no compromisos de fecha ni funcionalidades aprobadas para construir ahora.

| Etapa | Objetivo | Condición para pasar a la siguiente |
| --- | --- | --- |
| 1. Demo del recorrido | Explicar, recomendar y permitir elegir con datos de ejemplo | Compatibilidad correcta y comprensión del recorrido en la validación descrita en el guion |
| 2. Piloto con datos reales | Comprobar utilidad en Cartago y habilitar contacto verificado | Fuentes, precios, condiciones y horarios mantenidos; comprobar que las personas consideran realizar los planes |
| 3. Personalización y oferta | Recordar preferencias con autorización y facilitar gestión comercial | Uso repetido que justifique perfiles; capacidad de mantener la oferta y distinguir promociones |
| 4. Guía con IA | Reducir esfuerzo para expresar una intención y refinarla | Conversación evaluada frente al flujo con botones; mismos filtros e integridad del catálogo |
| 5. Participación y comunidad | Explorar contribuciones y coordinación social | Necesidad validada y capacidad operativa de consentimiento, moderación y reporte |

La IA conversacional podría probarse antes si el recorrido ya está validado; no depende de construir una red social, pagos o un panel comercial completo.

## Destino de las ideas originales

Origen: secciones 2–8 de [Definiciones y funcionalidades](Definiciones_y_Funcionalidades.docx) y secciones 4–10 de [Propuesta de hackatón](Hackaton_Propuesta_y_Presentacion.docx).

| Idea | Decisión y etapa propuesta | Qué falta resolver antes de incorporarla |
| --- | --- | --- |
| Intención y compañía | Núcleo de la etapa 1 | Validar textos y dependencias con personas |
| Disponibilidad temporal | Etapa 1 con día y franja; hora exacta opcional | Inicio concreto sugerido o de evento; excepciones reales en etapa 2; horario no equivale a cupo |
| Edad | Etapa 1: rangos para afinidad y edad mínima para restricciones | Validar utilidad de los rangos; sin descartar por estereotipos |
| Catálogo, afinidad y explicaciones | Núcleo de la etapa 1 | Cobertura, calidad y mantenimiento de datos para el piloto |
| Presupuesto | Etapa 1 con salida sin tope | Validar topes y si compensa la pregunta adicional |
| Ubicación automática | Aplazada; Cartago fija en etapa 1 | Beneficio de cercanía, permiso y datos geográficos en etapa 2 |
| Detalle y contacto del negocio | Detalle y elección simulada en etapa 1; contacto real en etapa 2 | Canal válido y revisado; distinguir consulta de reserva |
| Perfiles personales e historial | Etapa 3 | Uso repetido, datos mínimos y control para borrar preferencias |
| Perfil y panel de negocio | Etapa 3; fichas curadas antes | Quién mantiene cada dato, cómo se revisa y qué acciones puede gestionar |
| Calificaciones y comentarios | Aplazados hasta participación validada | Volumen útil, autenticidad, moderación y reportes |
| Recomendaciones automáticas y notificaciones | Etapa 3 o posterior | Autorización, frecuencia y utilidad; no enviar por defecto |
| Calendario y recordatorios | Después del piloto | Acción elegida y autorización para escribir en servicios externos |
| Filtros avanzados | Añadir según necesidad y cobertura de datos | No mostrar controles cuyas condiciones el catálogo no pueda comprobar |
| Sorpréndeme y probar algo nuevo | Exploración básica en etapa 1 | Medir variedad percibida y evitar opciones arbitrarias |
| Promociones y estadísticas comerciales | Etapa 3 | Identificar contenido promocionado y definir medición sin inventar visitas |
| Eventos, recorridos, shows y talleres | Tres eventos fechados y actividades recurrentes en etapa 1; datos reales en etapa 2 | Fechas concretas, estado, caducidad y fuente; no hace falta un panel para comenzar |
| Asistente inteligente | Etapa 4 | Extracción de contexto, aclaración de ambigüedades y evaluación de respuestas |
| Coincidencia social | Eventos para conocer personas en etapa 1; perfiles, chat y coordinación en etapa 5 | Para conectar usuarios: consentimiento, coordinación, reporte y operación de seguridad |
| Gamificación | Aplazada; sin prioridad comprometida | Evidencia de que mejora la experiencia y criterios verificables para recompensar |
| Fotos, reseñas y videos de usuarios | Etapa 5 si se valida la necesidad | Derechos de uso, autenticidad, moderación y reporte |
| Comunidad, propuestas y votación | Etapa 5 si se valida la necesidad | Participación suficiente y reglas para organizar o cancelar planes |
| Plan romántico o picante | Etapa 1: romance, intimidad con alojamiento y eventos para coquetear diferenciados | Elección explícita y grupo adulto para las dos últimas; información verificada para oferta real |
| Reservas propias y pagos | Fuera del alcance inicial; no son necesarios para validar descubrimiento | Operación comercial, cancelaciones y confirmación real de disponibilidad |

Privacidad, precisión de datos, consentimiento y transparencia son condiciones transversales presentes en los originales. Su aplicación en esta demo es concreta: sesión sin cuenta, datos ilustrativos visibles, ninguna reserva y ninguna afirmación de cupo o contacto real.

## Cierre de la definición

La entrega de esta etapa consiste en especificación funcional, mapa del recorrido, catálogo ilustrativo y guion con criterios para construir y evaluar la demo. Esta definición prepara la construcción de la aplicación y la validación con personas y datos reales, cuyos resultados deberán documentarse en esas etapas.

La documentación acota la primera versión sin descartar las ideas de expansión. Las decisiones confirmadas por el usuario están en el [índice](README.md); los demás valores y etapas son propuestas sujetas a revisión.
