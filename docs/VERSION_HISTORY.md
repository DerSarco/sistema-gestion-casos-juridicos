# Historial y auditoría de versiones

**Auditoría:** 29 de noviembre de 2026  
**Issue:** #134

## Criterio

Los tags y releases publicados no se mueven ni se reescriben. Un milestone de
GitHub acredita una etapa de trabajo, pero no constituye automáticamente una
versión SemVer. Por ese motivo no se crearon `v0.3.0` ni `v0.4.0` de manera
retrospectiva.

## Secuencia verificada

| Versión o etapa | Tag | Commit verificable | Fecha del commit | Condición | Alcance | URL |
|---|---|---|---|---|---|---|
| v0.1.0 | `v0.1.0` anotado | `6e25e25bd5b200237434087849a2b62c580b56c6` | 2026-10-16 | Tag original; sin GitHub Release | Especificación inicial integrada por PR #17 | [Tag](https://github.com/DerSarco/sistema-gestion-casos-juridicos/releases/tag/v0.1.0) |
| v0.2.0 | `v0.2.0` anotado | `022181b80ed03aef26abbfb1596cce4de3076e53` | 2026-10-16 | Tag original; sin GitHub Release | Diseño y primer incremento, release #39/#40 | [Tag](https://github.com/DerSarco/sistema-gestion-casos-juridicos/releases/tag/v0.2.0) |
| Milestone v0.3 | No existe | `21d5339e32999419d4bdbc48af7d6681f037f2a3` | 2026-11-11 | Hito interno, no release | Revisión de alcance, discovery y validación operativa; PR #89 cerró el hito | [Milestone](https://github.com/DerSarco/sistema-gestion-casos-juridicos/milestone/6?closed=1) |
| Milestone v0.4 | No existe | `8cfc81f9e106ddfccb9b297c9b871b1aa2387237` | 2026-11-09 | Hito interno, no release; issues cerrados como completados o reemplazados | Mockups y prototipo navegable; evidencia integrada por #73/#75 | [Milestone](https://github.com/DerSarco/sistema-gestion-casos-juridicos/milestone/5?closed=1) |
| v0.5.0 | `v0.5.0` anotado | `217e8e426b0241f3f36b0eed7096d211dde86520` | 2026-11-12 | Pre-release original | Consolidación de discovery, prototipo, P1–P6 y reportes mínimos | [Release](https://github.com/DerSarco/sistema-gestion-casos-juridicos/releases/tag/v0.5.0) |
| v0.6.0 | `v0.6.0` | `283b6c16a97e6f165fb2ccc3a27276f60aec5364` | 2026-11-29 | Pre-release original | Perfiles demo, alcance por Abogado, RF-012/HU-09, reportes ampliados y CU-009 | [Release](https://github.com/DerSarco/sistema-gestion-casos-juridicos/releases/tag/v0.6.0) |
| v0.7.0 | `v0.7.0` | `20f52a061ef02593f33a0fb4f7182f9f913faeaa` | 2026-11-29 | Pre-release original | Volumen sintético, paginación, responsividad, roles y estabilización de demostración | [Release](https://github.com/DerSarco/sistema-gestion-casos-juridicos/releases/tag/v0.7.0) |
| v1.0.0 | `v1.0.0` | Se fija al integrar la rama de release | 2026-12-14 | Primera versión aceptada | Funciones de versión 1, aceptación externa con observaciones resueltas o trazadas y regresión completa | [Release](https://github.com/DerSarco/sistema-gestion-casos-juridicos/releases/tag/v1.0.0) |

## Hallazgos de integridad

- No existen tags duplicados ni tags que apunten a commits ajenos a la historia
  de `main`.
- No existen GitHub Releases sin tag.
- `v0.1.0` y `v0.2.0` son tags históricos sin objeto GitHub Release; se conservan
  sin fabricar notas retrospectivas.
- `v0.3` y `v0.4` fueron nombres de milestones. La ausencia de tag es deliberada
  y el salto a `v0.5.0` representa una consolidación, no pérdida de commits.
- `v1.0.0` corresponde al primer corte aceptado de la solución y no autoriza por
  sí mismo el tratamiento de datos reales.
