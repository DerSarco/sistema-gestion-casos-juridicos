# Matriz de trazabilidad del MVP

**Versión:** 1.8

**Fecha:** 2026-12-14

**Issues de revisión:** #61, #68, #74, #78 a #85, #146, #163, #167, #168 y #173 a #178

## Criterio

Esta matriz contiene solo los requisitos normativos del MVP. Los identificadores
históricos excluidos se registran en `MVP_SCOPE.md` como posibles evoluciones y
no constituyen deuda, incumplimiento ni criterio de aceptación de esta iteración.

## Trazabilidad funcional

| Historia | Vista | Resultado verificable | RF | RNF principales | Issue de diseño |
|---|---|---|---|---|---|
| HU-01 | MVP-01 Inicio de sesión | Acceso interno sin registro público; cambio obligatorio de credencial temporal | RF-001 | RNF-001, RNF-002, RNF-004 | #85, #163 |
| HU-09 | Administración interna | Crear y gestionar usuarios solo como Socio; reiniciar credenciales de usuarios no Socio; aislar casos por Abogado | RF-001, RF-012 | RNF-001, RNF-002, RNF-004 | #115, #163 |
| HU-02 | MVP-02 Casos | Buscar y filtrar por atributos, procedimiento, próxima fecha y archivo; ordenar sin prioridad subjetiva | RF-010 | RNF-001, RNF-007 | #78, #82 |
| HU-03 | MVP-03 Formulario de caso | Registrar o editar caso con bloque común y campos condicionales según materia y etapa | RF-004, RF-005, RF-007 | RNF-006, RNF-008 | #78, #79, #81 |
| HU-04 | MVP-04 Ficha del caso | Consultar ficha e historial; archivar o reactivar exclusivamente como Socio | RF-004, RF-006, RF-009 | RNF-001, RNF-003 | #81, #83 |
| HU-05 | MVP-05 Estado o etapa | Aplicar el flujo validado, sus alternativas y cierre anticipado trazable | RF-005, RF-009 | RNF-003, RNF-008 | #78, #83 |
| HU-06 | MVP-06 Fecha relevante | Registrar tipos validados y referencia manual sin cálculo jurídico automático | RF-008, RF-009, RF-011 | RNF-003, RNF-004 | #78, #84 |
| HU-07 | MVP-07 Clientes | Buscar información mínima autorizada y distinguir actividad | RF-003 | RNF-001, RNF-007 | #80 |
| HU-08 | MVP-08 Formulario de cliente | Aplicar campos mínimos, advertir coincidencia y reservar el ciclo de vida a Socio | RF-002, RF-003, RF-009 | RNF-001, RNF-003, RNF-004, RNF-008 | #78, #80 |

## Requisitos funcionales

| RF | Fuente | Verificación prevista | Estado real al 2026-11-11 |
|---|---|---|---|
| RF-001 | ALC-01; HU-01 | Acceso válido e inválido sin registro público; credencial temporal con cambio obligatorio | Implementado en #85 y reforzado en #163 con hash individual para cuentas nuevas |
| RF-012 | ALC-01; HU-09 | Gestión reversible de usuarios, reinicio restringido de credenciales y alcance por participación | Implementado en #115 y reforzado en #163 |
| RF-002 | ALC-02; HU-08; #78, #167 | Campos mínimos validados, ciclo reversible exclusivo de Socio y alcance de clientes por participación del Abogado | Implementado y reforzado en #80, #85 y #167 |
| RF-003 | ALC-02; HU-07, HU-08; #78, #167 | Búsqueda, actividad, advertencia no bloqueante y autorización uniforme en listado, selector y URL | Implementado y reforzado en #80 y #167 |
| RF-004 | ALC-03; HU-03, HU-04; #78, #79 | Mínimos comunes y condicionales por materia; archivo reversible exclusivo de Socio | Implementado y verificado en #81 y #85 |
| RF-005 | ALC-05; HU-03, HU-05; #78, #177 | Nueve etapas, alternativa monitoria, motivo obligatorio y transición anterior/nueva | Implementado y reforzado en #81, #83 y #177 |
| RF-006 | ALC-03; HU-04 | Consulta autorizada de ficha activa o archivada | Implementado y verificado en #81, #82 y #85 |
| RF-007 | ALC-04; HU-03; #78 | Responsable socio o abogado, procurador de apoyo y distribución exclusiva de Socio | Implementado y verificado en #81 y #85 |
| RF-008 | ALC-06; HU-06; #78, #174, #176 | Hora civil chilena, tipos validados, nota visible y fecha manual sin cálculo de plazo | Implementado y reforzado en #84, #174 y #176 |
| RF-009 | ALC-07; HU-04 a HU-06, HU-08; #78, #177 | Historial con motivo obligatorio y valores anterior/nuevo para cambios de etapa | Implementado y reforzado en #80, #81, #83, #84 y #177 |
| RF-010 | ALC-08; HU-02; #78 | Filtros combinables y orden por etapa y próxima fecha | Implementado y verificado en #82 |
| RF-011 | EXC-01, EXC-02 | Auditoría sin clientes, secretos ni tráfico OJV | Restricción aplicada y verificada en los incrementos #80 a #85 |

## Requisitos no funcionales

| RNF | Ámbito | Verificación prevista | Estado |
|---|---|---|---|
| RNF-001 | Autorización | Matriz negativa por rol ejecutada en servidor | Implementado en #85; pruebas unitarias y de navegador cubren los cuatro perfiles |
| RNF-002 | Secretos | Escaneo de repositorio, respuestas y logs | CI con GitGuardian disponible |
| RNF-003 | Historial | Ciclo de vida, asignación, etapa y fecha generan evidencia con motivo cuando corresponde | Implementado y verificado en #80, #81, #83 y #84 |
| RNF-004 | Datos de prueba | Revisión de fixtures, BD, capturas y logs | Aplicado en datos actuales |
| RNF-005 | Puerta de datos reales | Acta aprobada o bloqueo de uso real | Bloqueo vigente |
| RNF-006 | Integridad | Caso activo incompleto rechazado | Implementado mediante validación de servidor e integridad PostgreSQL |
| RNF-007 | Responsividad | Ocho flujos en escritorio, tableta y móvil | Verificado automáticamente en tres viewports sobre los flujos persistentes |
| RNF-008 | Formularios accesibles | Etiquetas y errores asociados | Verificado en los flujos persistentes críticos y modales |
| RNF-009 | Calidad técnica | Build, tipos, lint y pruebas en CI | Pipeline disponible |
| RNF-010 | Trazabilidad | Issue, etiqueta, milestone, PR y evidencia | Aplicado al proceso |

## Modelos y evidencia

| Modelo | Propósito | Alcance |
|---|---|---|
| `mvp-process-context` | Explicar proceso interno y separación de la OJV | MVP |
| `mvp-use-cases` | Mostrar la línea base ponderada P1–P6 | Línea base histórica del MVP |
| `use-cases` | Representar la versión 1 completa, incluido CU-009 | Artefacto canónico de la versión 1 |
| `mvp-data-model` | Representar clientes, casos, asignación, fechas e historial | MVP |

Los modelos MVP reflejan cuatro perfiles, nueve etapas, la alternativa monitoria,
casos laborales individuales o colectivos y ciclos de vida reversibles. Las
decisiones de permisos, responsables y excepciones incorporadas por #78, junto
con los campos condicionales definidos en #79, constituyen reglas aprobadas para
el diseño.

La presencia de código o diagramas amplios anteriores no acredita una función del
MVP. Un estado solo cambia a implementado o verificado cuando existe evidencia
integrada y ejecutada.

## Evidencia de implementación

| Incremento | Requisitos | Pruebas | PR | Estado para el porcentaje |
|---|---|---|---|---|
| P1 clientes persistentes | RF-002, RF-003, RF-009 | Alta, edición, búsqueda y ciclo reversible aislado por estudio | PR #95; issue #80 | Integrado; 15 % |
| P2 casos y distribución | RF-004 a RF-007, RF-009 | Caso general y condicional, asignaciones, ciclo reversible y auditoría | PR #98; issue #81 | Integrado; 25 % |
| P3 consulta autorizada | RF-006, RF-010 | Búsqueda y filtros combinables sin revelar recursos ajenos | PR #99; issue #82 | Integrado; 15 % |
| P4 etapas e historial | RF-005, RF-009 | Transiciones e historial cronológico aditivo | PR #101; issue #83 | Integrado; 20 % |
| P5 fechas relevantes | RF-008, RF-009, RF-011 | Fechas persistentes y caducidad manual sin cálculo jurídico | PR #100; issue #84 | Integrado; 10 % |
| P6 acceso y permisos | RF-001; RNF-001, RNF-002, RNF-004 | Sesión interna, cuatro perfiles, aislamiento y matriz negativa | PR #102; issue #85; 33 unitarias, 7 PostgreSQL y 15 Playwright | Integrado; 15 % |
| Extensión V1 reportes | HU-V1-01; RNF-001 a RNF-005, RNF-009, RNF-010 | Carga por responsable, distribuciones y CSV mínimo autorizado y auditado | PR #103; issue #87; 37 unitarias, 7 PostgreSQL y 16 Playwright en la regresión posterior | Integrado; posterior al MVP y sin agregar porcentaje |
| Extensión V1 anexo de datos | CU-009; RNF-001 a RNF-005, RNF-009 | Generación al crear cliente, nueva versión desde edición, folio, impresión, estado físico, aislamiento y auditoría | PR #127; issue #126; 46 pruebas rápidas, 7 PostgreSQL y 19 Playwright | Integrado; posterior al MVP y sin agregar porcentaje |
| Consolidación v0.6.0 | RF-001 a RF-012; RNF-001 a RNF-010; CU-009 | Regresión completa, documentación reproducible y corrección normativa | Issue #131; `ACCEPTANCE_v0.6.0.md` | Pre-release académico; #86 mantiene pendiente la aceptación externa |
| Endurecimiento v0.7.0 | RF-001, RF-006, RF-010, RF-012; RNF-001, RNF-002, RNF-004, RNF-006 | Roles canónicos con rechazo por defecto, identificador global y aislamiento de dos estudios ficticios | Issue #137; 59 rápidas, 9 PostgreSQL y 20 Playwright | Verificado técnicamente; no habilita datos reales |
| Carga y aceptación v1.0 | Objetivo general, OE-03, OE-04; RF-001 a RF-012; RNF-001 a RNF-010 | 250 clientes y 250 casos ficticios por estudio, seed idempotente, prueba de volumen y protocolo de doce escenarios para los socios | Issue #146; `ACCEPTANCE_PARTNERS_v1.0.md` | Evidencia técnica disponible; ejecución y decisión externa continúan en #86 |
| Credenciales individuales v1.0 | RF-001, RF-012; HU-01, HU-09; RNF-001, RNF-002, RNF-003 | Contraseña temporal, cambio obligatorio, reinicio por Socio solo para usuarios no Socio del mismo estudio y auditoría sin secretos | Issue #163; 80 rápidas, 13 PostgreSQL y 23 Playwright | Verificado técnicamente; aceptación externa continúa en #86 |
| Cierre de aceptación v1.0.0 | RF-002, RF-003, RF-005, RF-008, RF-009, RF-012; RNF-001 a RNF-004 | Hora civil chilena, formulario estable, nota visible, transición trazable, versionado documental, mínimo privilegio y saneamiento de preproducción | Issues #167, #168 y #173 a #178; `ACCEPTANCE_v1.0.0.md` | Aceptación externa registrada con observaciones y correcciones trazadas |
| Validación del corte v0.5.0 | RF-001 a RF-011; RNF-001 a RNF-010 | Base nueva, regresión completa, build y capturas con datos ficticios | Issue #86; `ACCEPTANCE_v0.5.0.md`; evidencia visual anonimizada | Validación técnica completa; aceptación de los socios pendiente |
| Ocho pantallas de Stitch implementadas | HU-01 a HU-08; RNF-004, RNF-007, RNF-008 | Ocho rutas, navegación, revisión visual de escritorio y móvil, build y prueba estructural | #72 | Evidencia visual implementada; no suma porcentaje funcional sin persistencia y aceptación |
| Flujos temporales de las ocho pantallas | HU-01 a HU-08; RNF-007 a RNF-010 | 16 pruebas unitarias y 7 Playwright: validaciones, creación y edición en memoria, filtros, modales accesibles y tres viewports | PR #75, issue #74 | Evidencia temporal integrada; mantiene 0 % funcional aceptado sin persistencia, autorización y aceptación |

## Estado del denominador

Los paquetes P1 a P6 aportan **100 % de implementación funcional integrada**.
La aceptación y el release se acreditan separadamente en el issue #86. La
extensión de reportes de #87 pertenece a la versión 1 y no altera el denominador.
