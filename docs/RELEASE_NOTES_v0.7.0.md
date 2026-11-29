# v0.7.0 — Roles y aislamiento multiestudio

Pre-release académico que endurece RF-001/RF-012 y acredita RNF-001/RNF-006 sin
incorporar datos reales.

## Cambios

- roles centralizados en un tipo canónico cerrado;
- normalización controlada en límites y rechazo por defecto de desconocidos;
- migración compatible que canoniza roles y agrega restricciones PostgreSQL;
- identificadores de acceso globales, normalizados y únicos;
- segundo estudio completamente ficticio con Socio, Abogado y Asistente
  propios, cinco clientes y cinco casos de materias y etapas distintas;
- pruebas negativas de clientes, casos, usuarios, reportes, CSV y acceso directo
  entre estudios.

## Evidencia

59 pruebas rápidas, 9 PostgreSQL y 20 Playwright, además de lint, tipos, build,
Quality, GitGuardian y Vercel. #86 continúa abierto y el release no habilita
datos reales ni sustituye aceptación externa.
