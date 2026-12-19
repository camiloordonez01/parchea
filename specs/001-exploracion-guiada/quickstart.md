# Quickstart: preparar y validar la exploración guiada

**Estado actual**: la aplicación, el catálogo generado y las pruebas están implementados. Esta guía sigue siendo el contrato de preparación y validación; los resultados de la ejecución más reciente están en [validation.md](validation.md).

Referencias: [plan](plan.md), [modelo](data-model.md), [motor](contracts/recommendation-engine.md), [UI](contracts/guided-exploration-ui.md). La aceptación completa incluye todas las historias de [spec](spec.md), no solo los ejemplos de esta guía.

## 1. Prerrequisitos

- Rama `001-exploracion-guiada`, Node.js 24 LTS y npm, navegador moderno; PowerShell para los ejemplos.
- Implementación terminada con versiones fijadas y `package-lock.json`. Un único proyecto npm en raíz; generar la aplicación debe preservar los documentos existentes.
- CSV base sin modificaciones para escenarios normales: 22 experiencias ilustrativas. Variantes controladas en fixtures, nunca sobrescribir el catálogo fuente para simular errores.
- Acceso a Internet solo durante instalación inicial de dependencias/Chromium. Sin variables secretas, cuentas, API keys ni servicios de terceros.
- Cinco adultos de Cartago para el ensayo de usabilidad posterior. No registrar identidad ni edades individuales de acompañantes.

## 2. Preparación y comprobaciones automatizadas (tras implementación)

Desde la raíz del repositorio:

```powershell
Set-Location 'C:\Users\camilo\Documents\Proyectos\personales\parchea'
node --version
npm ci
npx playwright install chromium
npm test
npm run build
npm run test:e2e
```

Resultados esperados: Node 24.x; instalación desde lockfile; pruebas de dominio/catálogo/transiciones aprobadas; compilación correcta; escenarios Chromium aprobados. Si falta manifiesto, detener esta secuencia y completar implementación antes de intentar instalar.

Contrato de scripts/configuración que debe existir:

| Script | Responsabilidad |
|---|---|
| `catalog:build` | convertir CSV con parser a `src/catalog/generated/catalog.json`, con versión/procedencia; fallar por estructura CSV inválida |
| `predev`, `pretest`, `prebuild` | ejecutar `catalog:build`, sin descargar datos |
| `dev` | Vite local; usado por desarrollo y servidor de pruebas |
| `test` | `vitest run`, entorno Node: dominio, catálogo, reducer y variantes |
| `build` | comprobación TypeScript y build Vite; recursos esenciales locales |
| `test:e2e` | `playwright test --project=chromium`; configuración inicia/cierra servidor local en 127.0.0.1:4173 |
| `preview` | servir `dist` localmente para ensayo de la entrega |

La integridad del catálogo se verifica en `npm test`: 22 IDs únicos, 19 recurrentes/3 eventos, 18 generales recurrentes, 1 intimidad y 1 coqueteo, cero diagnósticos, valores y temporalidad coherentes. El JSON es generado, no una segunda fuente editable. `npm ci` usa la red durante preparación; no prometer instalaciones nuevas sin conexión.

Para probar UI con catálogo vacío/desconocidos, el punto de composición pasa catálogo/contexto a App. Un harness exclusivo de `tests/e2e/harness.html`, servido solo durante pruebas de desarrollo local, admite fixtures enumerados. No forma parte de la entrada de producción ni agrega un panel de pruebas al producto. Las variantes de dominio se pasan directamente a las funciones puras. Ninguna variante modifica datos de una sesión normal.

## 3. Arrancar la demo local

Después de completar los comandos anteriores y terminar el servidor de pruebas:

```powershell
npm run preview -- --host 127.0.0.1 --port 4173
```

Abrir `http://127.0.0.1:4173`. Mantener el servidor durante el ensayo; Ctrl+C lo detiene. Debe verse «Demo» y el sábado 16 de enero de 2027, 18:00, hora de Cartago. No debe aparecer como fecha real del equipo. La ventana de selección es 16–23 de enero inclusive.

Con Internet desconectado, mantener disponible el servidor local y completar entrada→preferencias→resultados→detalle→elección. También se prueba con Playwright bloqueando y registrando solicitudes a orígenes ajenos al servidor: resultado esperado cero solicitudes externas, incluidas fuentes/analítica/imágenes. La demo se sirve por HTTP local; no se exige abrir `dist/index.html` por `file://`.

## 4. Escenarios de aceptación reproducibles

Para cada caso indicar entradas completas. Base salvo variación: organizador confirmado adulto; Cartago; reloj de demo; Solo/a, edad omitida; hoy/noche, hora exacta 19:00; 60 minutos; Desconectarme; tope 20.000; sin condiciones adicionales; Todos; sin energía/interacción ni rechazos previos. Los casos con grupo deben introducir rango colectivo y tamaño. Cada prueba parte de nueva búsqueda, salvo continuidad explícita.

| Caso y requisitos | Acción / variante | Resultado esperado |
|---|---|---|
| Entrada — FR-001 | intentar avanzar sin declaración; luego confirmarla | bloqueo explicado; después explorar sin cuenta, con Cartago/demo visibles |
| Tamaño/edades — FR-002–004 | solo→pareja→amigos; tamaños 1, 2, 2–12; rangos iguales/invertidos/vacíos/negativos/no enteros; mayor<18 | válidos avanzan; inválidos no; nunca pedir edades individuales, género ni nacimiento; omitir edad solo es válido en Solo/a |
| Rescate — FR-007 | elegir No sé todavía y cada opción posterior | intención explícita resuelta; variedad no activa adulto; no exigir redactar consulta |
| Resultados — FR-011/013 | usar base; variantes con cinco, dos o un elegible | solo elegibles, distintos, máximo tres; nunca rellenar; razones/horas/costos comprobables |
| Presupuesto grupal — FR-008/009 | pareja 25–34, rama intimidad confirmada, 120 minutos, inicio 19:00, sin condiciones; topes 40.000 y 70.000 | AC01 excluida con 40.000; elegible con 70.000; mostrar máximo 60.000/persona y total 120.000, sin prometer reserva |
| Máximo/gratis — FR-009 | fixture min=0/max>0; máximo desconocido; máximo=0; costo grupal no divisible exactamente | solo máximo cero confirma gratis; desconocido excluye bajo cap/free y puede aparecer con Sin tope; comparar grupal sin redondeo |
| Condiciones — FR-010/019 | fixture true/false/null para cada condición seleccionada; después no seleccionarla | exige true al seleccionarla; false/null excluyen solo por esa condición requerida; no inventar cumplimiento |
| Edades — FR-003/004/011 | familia 4, domingo mañana 10:00, 60 min, gratis, Descubrir; rangos 0–55 y 6–55; fixture mínimo >18 con edad individual omitida | CT16 fuera con 0–55; con 6–55 supera criterio de edad; omitir edad no prueba un mínimo superior a 18; público orientativo no veta a mayores |
| Franjas/ventana — FR-005/006 | fecha pasada, día +8, hora fuera de franja; inicio 18:00; final exactamente en límite | entradas inválidas se explican; 18:00 solo noche; final coincidente permitido, inicio en extremo final no |
| Cierre recurrente — FR-006 | CT03, 60 min; exacta 19:00 y 19:30 | elegible a 19:00, fuera a 19:30 por cierre 20:00; no desplazar comienzo |
| Eventos — FR-012 | Solo/a, 120 min, tope 40.000, hoy/noche sin exacta: EV01; para EV02: familia de cuatro, 6–55, mañana/mañana sin exacta, 120 min, Descubrir, tope 20.000, sin condiciones | EV01 puede ser elegible 20:00–21:30; EV02 solo fecha/franja correctas; no sustituir fecha por recurrencia |
| Pasado/cancelado — FR-012 | fixtures de cada evento cancelado, iniciado o vencido; evento de otra fecha | excluidos incluso después de ordenar, cambiar energía o pedir alternativas |
| Exacta/Ahora — FR-005/006/012 | Solo/a, 120 min, tope 40.000: EV01 con exacta 19:00; Ahora a 18:00; contexto 20:00 y 20:00:01 | exacta 19:00 no coincide; Ahora no aprovecha la franja completa; EV01 puede comenzar a 20:00 exactas si cumple demás, no a 20:00:01 |
| Medianoche/zona — FR-005/006 | fixtures con final 24:00 y posterior; mismo contexto en equipos con otras zonas | final exacto puede caber; cruce no; idénticos resultados y etiquetas de Cartago |
| Datos inválidos — FR-011/012/019 | filas con IDs repetidos, precio invertido, duración inválida, horario ausente o evento incoherente | diagnóstico/exclusión conservadora, nunca reparación silenciosa; catálogo base inválido falla pruebas |
| Orden/diversidad — FR-013 | repetir mismos argumentos; empate de score; variedad con ≥2 categorías elegibles | mismo orden/razones; desempate ID; variedad representa categorías distintas hasta completar tres cuando sea posible; sin porcentajes |
| Ajustes — FR-014/016 | Más tranquilo/animado; interacción; romance; motivo precio/ambiente/horario | conservar restricciones; mostrar afinidad real o resultado sin cambio; motivo solo ofrece edición, sin cambiar criterio automáticamente |
| Categorías — FR-016 | rechazar categoría concreta; cambiar energía/interacción; luego presupuesto o compañía; retirar rechazo | excluida hasta retirar/cambio principal; ajuste energía/interacción conserva rechazo; cambio principal lo limpia |
| Alternativas — FR-017 | Algo diferente hasta agotar; recuperar anteriores; editar tipo o duración | ninguna repetición en misma combinación; agotamiento explícito; anteriores solo por elección; edición reinicia vistos |
| Adulto — FR-008/014 | romance/variedad sin rama; intimidad: pareja 25–34, 120 min, exacta 19:00, tope 70.000; coqueteo: Solo/a edad omitida o amigos tres personas 25–34, 120 min, exacta 21:00, tope 40.000; confirmar todos adultos; después introducir menores/cambiar compañía | romance no habilita AC01/EV03; cada rama exige consentimiento específico; compañía/reglas respetadas; revocar adulto incompatible y pedir intención válida, sin promesas sociales |
| Ausencia de oferta — FR-015 | combinación sin elegibles; fixture vacío; fixture sin filas utilizables | estados diferenciados; no relajar filtros; propuestas requieren acción expresa; conservar respuestas válidas |
| Tipo — FR-021 | mezcla elegible: Todos→Actividades→Eventos→Todos; tipo sin oferta | filtro correcto, demás respuestas preservadas, máximo tres; estado vacío si corresponde |
| Detalle/cierre — FR-017–019 | abrir detalle, volver, elegir; luego Nueva búsqueda | conservar lote/ajustes al volver; datos y aviso completos; cierre sin reserva/pago/contacto; nueva búsqueda borra todo |

Las afirmaciones de elegibilidad de un ID no obligan a que sea uno de los tres seleccionados: probar el criterio mediante `evaluateEligibility`, y probar por separado ranking/recorrido. Todas las entradas completas deben quedar registradas en el caso automatizado. La base tiene datos completos y eventos activos; cancelaciones/desconocidos son exclusivamente variantes controladas.

## 5. Accesibilidad y revisión UI — FR-020 / SC-007

Revisar entrada, preferencias, resumen, resultados, detalle, cierre, errores y ausencia de coincidencias:

- Viewport 320 px sin desplazamiento horizontal; repetir con zoom real 200 % (no sustituir por escalar una captura).
- Recorrido con Tab/Shift+Tab, Enter/Espacio y sin ratón; orden lógico, foco visible y ninguna trampa. Errores enlazados a sus campos; actualización de resultados anunciada sin saltos de foco innecesarios.
- Medir controles ≥44×44 CSS px y contraste mínimo 4,5:1 del texto; etiquetas/nombres accesibles y estados entendibles sin color. Revisión manual complementa aserciones de dimensiones/roles.
- Sin fuentes o iconos remotos. Rama adulta sin preselección. Correcciones conservan respuestas válidas.

Registrar navegador/versión, viewport, zoom, resultado por pantalla y limitaciones. Usar `ui-ux-pro-max` nuevamente como apoyo en la revisión de la interfaz implementada.

## 6. Ensayo con cinco adultos — SC-001–007

| Criterio | Evidencia y umbral |
|---|---|
| SC-001 autonomía | tiempo inicio→elección y necesidad de ayuda; ≥4/5 completan sin ayuda, mediana ≤2 min |
| SC-002 comprensión | al terminar, 5/5 distinguen elección demo de reserva real |
| SC-003 corrección | cero violaciones de restricciones en matriz/spec; pruebas de dominio/integración aprobadas |
| SC-004 utilidad | ≥4/5 nombran razón de encaje y califican relevancia 4 o 5/5; registrar como hipótesis validada o no |
| SC-005 recuperación | ≥4/5 cambian un criterio sin ayuda desde ausencia de oferta; 5/5 conservan demás respuestas válidas |
| SC-006 cobertura | 22 filas base y variantes permiten todos los escenarios; cada consulta devuelve 0–3 |
| SC-007 accesibilidad | 100 % de pasos necesarios completables bajo dimensiones/zoom/teclado y demás requisitos de FR-020 |

Recoger tiempos, éxito/ayuda, comprensión, razón nombrada, relevancia y recuperación mediante identificadores anónimos P1–P5. No afirmar cumplimiento antes del ensayo. El guion de exposición de tres minutos y la hipótesis de resultados en 30 segundos no sustituyen estos umbrales.

## 7. Evidencia de entrega

En cada validación posterior, actualizar `validation.md` con commit/fecha, versiones, comandos y resultados, fixtures usados, revisión de accesibilidad, tabla anónima de cinco participantes y limitaciones/fallos pendientes. Una corrección que evite recomendaciones incorrectas debe añadir prueba de regresión. No integrar cambios de reglas con sus pruebas fallidas ni declarar aceptación con evidencia incompleta.

Esta ejecución de planificación solo valida documentos. Próxima fase: generar tareas a partir de estos artefactos mediante `$speckit-tasks`.
