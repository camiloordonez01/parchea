# Validación de la exploración guiada

Fecha de ejecución: 2026-12-19 13:50 (America/Bogota)  
Commit de referencia: `7601e83`  
Node: `v24.18.1` · npm: `11.16.0` · Playwright: `1.66.1` · Chromium instalado con `npx playwright install chromium`.

## Comandos y resultados

| Comando | Resultado | Evidencia |
|---|---|---|
| `npm ci` | PASS tras detener dos procesos Vite que retenían un binario nativo; 52 paquetes, 0 vulnerabilidades | instalación desde lockfile |
| `npx playwright install chromium` | PASS | navegador disponible |
| `npm test` | PASS, 12 archivos y 223 pruebas | catálogo: 22 registros válidos, cero diagnósticos |
| `npm run build` | PASS, `tsc --noEmit` y Vite | `dist/` generado |
| `npm run test:e2e` | PASS, 64 pruebas Chromium | incluye preview en `127.0.0.1:4173` y harness aislado en `4174` |

Las pruebas E2E nuevas están en `tests/e2e/accessibility.spec.ts` y `tests/e2e/local-demo.spec.ts`. Cubren recorrido de entrada, preferencias, resumen, resultados, detalle y cierre; teclado/foco, nombres y etiquetas, error enlazado, estado vacío, 320 px, solicitudes externas, recarga sin almacenamiento y ausencia de harness/fixtures en el paquete de producción. Las historias 1–5 también tienen escenarios específicos en los cinco archivos E2E existentes.

Medición orientativa disponible: la suite de dominio (223 pruebas) terminó en 1,42 s en este equipo; no se añadió un benchmark aislado del motor, por lo que el objetivo técnico de <100 ms por cálculo sigue siendo una hipótesis pendiente de instrumentación dedicada.

## Revisión UI y accesibilidad

Se aplicó `ui-ux-pro-max` con las búsquedas de resumen de errores, foco visible y objetivos táctiles. Se añadió una región de progreso anunciada con `aria-live`, una columna fluida, fondo/contraste más legibles y acciones apiladas a 320 px; se conservaron controles de al menos 44 px, etiquetas nativas, errores enlazados y foco visible.

La comprobación automatizada confirmó 320 px sin desbordamiento, controles visibles de al menos 44 px, foco visible, recuperación de errores y estados vacíos. En revisión manual con Chrome se comprobó el paquete local a zoom real del 200 %: una columna, texto legible, contraste visual suficiente y foco/etiquetas presentes en la entrada. La ventana no permitió fijar manualmente un viewport de 320 px ni completar todos los pasos visuales; T057 queda pendiente y no se declara aprobación manual completa de FR-020/SC-007.

## Ensayo con participantes

T058 permanece pendiente. No se contó con cinco adultos de Cartago ni se registraron resultados anónimos; por ello SC-001, SC-002, SC-004 y SC-005 quedan sin aprobación. El procedimiento está descrito en `quickstart.md` y debe completarse con tiempos, autonomía, comprensión demo/reserva, razón/relevancia y recuperación ante ausencia de oferta.

## Cobertura FR-001–FR-021

| Requisitos | Referencias ejecutadas |
|---|---|
| FR-001–FR-004 | `express-plan.spec.ts`, `accessibility.spec.ts`; entrada, compañías, edades y confirmación adulta |
| FR-005–FR-008 | `time-and-kind.spec.ts`, `adult-choice-and-close.spec.ts`; fechas, franjas, intención y ramas adultas |
| FR-009–FR-013 | `compare-options.spec.ts`, `express-plan.spec.ts`; presupuesto, condiciones, elegibilidad y razones |
| FR-014–FR-017 | `compare-options.spec.ts`, `refine-exploration.spec.ts`; diversidad, afinidad, exclusión y alternativas |
| FR-018–FR-021 | `adult-choice-and-close.spec.ts`, `local-demo.spec.ts`, `composition.spec.ts`; elección visual, demo local, teclado, foco, 320 px y ausencia de red |

La cobertura automatizada no sustituye la revisión manual pendiente ni el ensayo con participantes.

## Criterios SC-001–SC-007

| Criterio | Estado | Evidencia o pendiente |
|---|---|---|
| SC-001 | PENDIENTE | Requiere ensayo con cinco adultos (T058) |
| SC-002 | PENDIENTE | Requiere confirmación de los cinco participantes (T058) |
| SC-003 | PASS automatizado | 223 unitarias + 64 E2E, incluidos desconocidos, límites, eventos y refinamientos |
| SC-004 | PENDIENTE | Requiere razón/relevancia de participantes (T058) |
| SC-005 | PENDIENTE | Requiere observación de recuperación con participantes (T058) |
| SC-006 | PASS automatizado | Catálogo de 22 registros y escenarios base/variantes; cada consulta devuelve 0–3 resultados |
| SC-007 | PARCIAL | Automatización PASS para teclado, foco, errores, vacío y 320 px; revisión manual T057 pendiente |

No se inventan aprobaciones ni mediciones de participantes. La constitución queda conforme en los principios de simplicidad local, accesibilidad, reglas separadas, honestidad de datos y pruebas de riesgo, con las limitaciones indicadas arriba.
