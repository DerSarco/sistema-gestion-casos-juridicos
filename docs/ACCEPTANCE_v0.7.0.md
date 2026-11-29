# Evidencia técnica del corte v0.7.0

**Fecha:** 2026-11-29
**Issue:** #137
**Condición:** pre-release académico con datos ficticios

## Resultado

El corte mantiene las capacidades de v0.6.0 y agrega controles verificables de
roles y aislamiento multiestudio. No modifica el denominador histórico P1–P6 ni
representa aceptación externa.

- 59 pruebas rápidas unitarias o estructurales;
- 9 pruebas PostgreSQL;
- 20 escenarios Playwright;
- lint, tipos y build de producción;
- CI, GitGuardian y Vercel requeridos en los PR de integración y publicación.

## Puertas pendientes

#86 permanece abierto. La aplicación continúa en preproducción, utiliza solo
datos ficticios y no autoriza operación con información real. La ausencia de
Row-Level Security está documentada; la defensa actual se apoya en claves
compuestas, filtros de repositorio, sesión firmada y pruebas negativas.
