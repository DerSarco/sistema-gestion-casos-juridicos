# Evidencia técnica del corte v0.6.0

**Fecha:** 2026-11-29  
**Issue de consolidación:** #131  
**Aceptación externa:** pendiente en #86  
**Condición:** pre-release académico con datos exclusivamente ficticios

## Alcance acreditado

Los paquetes P1 a P6 conservan el 100 % del denominador histórico priorizado.
RF-012/HU-09, reportes y CU-009 son extensiones posteriores de la versión 1 y no
alteran esa ponderación. El corte acredita implementación y regresión técnica;
no acredita aceptación de los socios ni habilitación productiva.

| Elemento | Evidencia | Resultado |
|---|---|---|
| P1–P6 | PR #95 a #102 | Integrado |
| Reportes mínimos | PR #103 | Integrado fuera de P1–P6 |
| RF-012/HU-09 | PR #116, issue #115 | Administración de usuarios por Socio y alcance de casos por Abogado |
| CU-009 | PR #127, issue #126 | Anexo versionado, imprimible y con respaldo físico referenciado; fuera de P1–P6 |
| Revisión normativa | Issue #131 | Ley N.º 21.855: reforma de la Ley N.º 21.719 desde el 15-10-2027 |

## Regresión exigida

- 46 pruebas rápidas unitarias o estructurales;
- 7 pruebas PostgreSQL;
- 19 escenarios Playwright;
- lint, tipos y build de producción;
- Quality, GitGuardian y deployment de Vercel aprobados en los PR del release.

## Limitaciones y puertas

- #86 permanece abierto para aceptación externa y cierre de entrega.
- No existe autorización para datos reales.
- La plantilla de CU-009 debe ser validada por los socios y revisada antes de su
  uso; no constituye dictamen jurídico.
- La autenticación compartida y el selector de perfiles son mecanismos de demo.
- No existe integración con la OJV, almacenamiento de credenciales judiciales ni
  cálculo definitivo de plazos.
- Antes de producción se requieren aprobación jurídica, técnica y
  organizacional, identidad productiva, gestión de secretos, respaldo y
  restauración, monitoreo e incidentes.

## Decisión

El corte puede publicarse como `v0.6.0` pre-release académico. `v1.0.0` continúa
reservado para una entrega aceptada; ni el tag ni Vercel sustituyen #86 o las
puertas de RNF-005.
