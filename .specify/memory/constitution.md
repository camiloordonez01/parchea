<!--
Sync Impact Report — temporal; retirar antes de confirmar el archivo en Git.
Versión: plantilla sin adoptar → 1.0.0 (adopción inicial).
Principios: cinco espacios de plantilla sustituidos por I–V, sin principios previos vigentes.
I. Simplicidad y demostración autónoma.
II. Experiencia móvil y accesible.
III. Reglas independientes y evolución hacia IA.
IV. Datos ilustrativos y recomendaciones honestas.
V. Pruebas de reglas con riesgo de error.
Secciones añadidas: Restricciones de entrega; Flujo de trabajo y revisión; Governance completada.
Secciones eliminadas: ninguna; ejemplos y marcadores de plantilla retirados.
Pendientes: ninguno. Plantillas dependientes sin cambios; leen la constitución al ejecutarse.
-->

# Parchea Constitution

## Core Principles

### I. Simplicidad y demostración autónoma

Cada cambio debe resolver una necesidad demostrable con la menor complejidad suficiente.
Toda dependencia o abstracción adicional debe justificar su necesidad actual en el plan.
La primera entrega debe completar el recorrido de preferencias, recomendaciones y detalle
con datos locales, sin cuentas, credenciales ni servicios externos durante la demostración.
Sus recursos esenciales deben estar disponibles localmente tras la preparación documentada.

### II. Experiencia móvil y accesible

El diseño y la revisión de interfaz deben usar la skill `ui-ux-pro-max` como apoyo,
con prioridad en claridad y accesibilidad. El flujo principal debe funcionar desde 320 px
de ancho, sin desplazamiento horizontal, con zoom al 200 % y controles de al menos
44 × 44 píxeles CSS. Debe admitir teclado, foco visible, nombres y etiquetas accesibles,
contraste mínimo de 4,5:1 en texto normal y estados comprensibles sin depender del color.
Debe permitir corregir respuestas y explicar errores o ausencia de coincidencias.

### III. Reglas independientes y evolución hacia IA

Las reglas de elegibilidad, orden y explicación deben residir fuera de componentes visuales,
sin dependencias de interfaz ni proveedores externos, y ejecutarse con entradas y salidas
explícitas. Con las mismas entradas, catálogo y contexto temporal deben producir el mismo
resultado. La interfaz consume esos resultados y no duplica decisiones del dominio.
Una futura guía con IA debe conectarse mediante un contrato o adaptador sustituible;
sus propuestas deben pasar por las mismas reglas antes de mostrarse como recomendaciones.
No se debe implementar infraestructura de IA hasta que exista una necesidad validada.

### IV. Datos ilustrativos y recomendaciones honestas

El catálogo de muestra debe identificarse como ilustrativo en los datos y de forma visible
en resultados y detalles. Precios, horarios y disponibilidad de muestra no constituyen
confirmaciones reales. Cada recomendación debe explicar su encaje a partir de datos y reglas.
Los valores desconocidos deben permanecer explícitos: no se deben inventar ni presentarse
como cumplimiento confirmado de una restricción. Si no hay coincidencias válidas, se debe
informar y permitir ajustar preferencias; nunca relajar restricciones sin una elección explícita.

### V. Pruebas de reglas con riesgo de error

Antes de integrar cambios en reglas deben pasar pruebas automatizadas independientes de la
interfaz y de servicios externos. Deben cubrir casos válidos, límites, datos ausentes o inválidos,
restricciones incompatibles, catálogo vacío y ausencia de coincidencias. Cuando correspondan,
deben comprobar presupuesto, edades, duración, horarios y eventos vencidos o cancelados.
El ordenamiento y los ajustes de preferencias nunca deben reintroducir opciones no elegibles.
Todo error corregido que pueda producir una recomendación incorrecta debe añadir una prueba
de regresión que reproduzca el fallo y pase con la corrección.

## Restricciones de entrega

`docs/` aporta contexto de referencia; no añade obligaciones ni fija alcance o tecnología.
La especificación debe definir el recorrido mínimo y los criterios de aceptación conforme
a esta constitución. Las integraciones futuras deben ser opcionales para la demostración local.

## Flujo de trabajo y revisión

Cada especificación y plan debe verificar estos principios y justificar la complejidad añadida.
Antes de entregar, deben pasar las pruebas de reglas afectadas y comprobarse el recorrido
principal en pantalla móvil, con teclado y con los estados de error y sin resultados.
La revisión debe registrar la evidencia de estas comprobaciones y las limitaciones conocidas.

## Governance

Esta constitución prevalece sobre planes, especificaciones y referencias contradictorias.
Toda enmienda debe indicar motivo, impacto y migración cuando aplique, y recibir aprobación
explícita del responsable del proyecto antes de adoptarse. Cada revisión debe comprobar
cumplimiento; una desviación exige adaptar el cambio o aprobar primero una enmienda.
El versionado es semántico: MAJOR para eliminar o redefinir obligaciones incompatibles,
MINOR para añadir o ampliar obligaciones y PATCH para aclaraciones sin cambio de significado.

**Version**: 1.0.0 | **Ratified**: 2026-12-19 | **Last Amended**: 2026-12-19
