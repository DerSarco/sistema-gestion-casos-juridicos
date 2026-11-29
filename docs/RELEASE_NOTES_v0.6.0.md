# v0.6.0 — Pre-release académico

`v0.6.0` consolida la demostración técnica posterior a `v0.5.0`. Es un incremento
menor porque agrega capacidades visibles de la versión 1 sin declarar una
entrega productiva ni aceptación externa.

La secuencia pública anterior salta de `v0.2.0` a `v0.5.0`: `v0.3` y `v0.4`
fueron milestones internos, sin tag ni release. La auditoría y los commits
representativos se conservan en [`VERSION_HISTORY.md`](VERSION_HISTORY.md); no
se reconstruyeron tags retrospectivos.

## Incluye

- selector explícito de cinco identidades ficticias de demostración;
- alcance de casos propios para cada Abogado;
- administración reversible de usuarios internos restringida a Socio
  (RF-012/HU-09);
- reportes mínimos y exportación CSV minimizada restringida a Socio;
- ciclo de clientes reubicado en su edición;
- anexo CU-009 generado al crear un cliente y regenerable desde la edición, con
  folio, versión, impresión y referencia del respaldo físico;
- corrección de la vigencia normativa conforme a la Ley N.º 21.855.

## Verificación

- 46 pruebas rápidas;
- 7 pruebas PostgreSQL;
- 19 escenarios Playwright;
- lint, tipos, build, Quality y GitGuardian.

## Condición de uso

La URL publicada es una preproducción académica con datos ficticios. #86 mantiene
pendiente la aceptación externa. No se autoriza información real y CU-009 debe
ser validado por los socios antes de cualquier uso. La autenticación de demo,
los datos seed y el selector de perfiles deben retirarse o sustituirse antes de
una eventual producción.

## Trazabilidad

- consolidación y release: #131;
- aceptación externa pendiente: #86;
- administración y alcance por perfil: #115 / PR #116;
- anexo imprimible: #126 / PR #127.
