# Sistema de gestión de casos jurídicos

Proyecto de título orientado al diseño y desarrollo de una plataforma web para
centralizar el registro, la asignación y el seguimiento inicial de casos en un
estudio jurídico pequeño.

## Problema abordado

El proceso actual combina planillas, correo, calendarios y consultas a una
plataforma judicial externa. Esta fragmentación dificulta mantener información
consistente y trazable, aumenta el trabajo administrativo y genera riesgo de
errores u omisiones.

## Objetivo del repositorio

Este repositorio concentra:

- el código fuente de la versión 1 del sistema;
- la especificación de requisitos de software (SRS);
- los diagramas de casos de uso, clases, secuencia y despliegue;
- las pruebas y evidencias técnicas;
- el seguimiento del trabajo mediante GitHub Issues.

## Documentación

- [Especificación de requisitos de software](docs/SRS.md)
- [Objetivos y medición del proyecto](docs/OBJECTIVES.md)
- [Línea base del MVP priorizado](docs/MVP_SCOPE.md)
- [Historias de usuario y criterios Gherkin](docs/USER_STORIES.md)
- [Matriz de trazabilidad](docs/TRACEABILITY.md)
- [Reportes y exportaciones autorizadas de la versión 1](docs/V1_REPORTS.md)
- [Anexo imprimible de información y autorización](docs/V1_DATA_AUTHORIZATION.md)
- [Evidencia técnica v0.7.0](docs/ACCEPTANCE_v0.7.0.md)
- [Aceptación y cierre v1.0.0](docs/ACCEPTANCE_v1.0.0.md)
- [Protocolo de aceptación con socios](docs/ACCEPTANCE_PARTNERS_v1.0.md)
- [Notas del pre-release v0.7.0](docs/RELEASE_NOTES_v0.7.0.md)
- [Notas de la versión 1.0.0](docs/RELEASE_NOTES_v1.0.0.md)
- [Historial y auditoría de versiones](docs/VERSION_HISTORY.md)
- [Seguridad de roles y aislamiento por estudio](docs/SECURITY_TENANT_ROLES.md)
- [Despliegue académico en Vercel](docs/VERCEL_DEPLOYMENT.md)
- [Planificación del MVP](docs/planning/README.md)
- [Capturas verificadas del prototipo Stitch](docs/mockups/stitch/README.md)
- [Arquitectura y decisiones técnicas](docs/architecture/README.md)
- [Migraciones y pruebas PostgreSQL](docs/architecture/database-testing.md)
- [Reglas de contribución](CONTRIBUTING.md)
- [Diagramas UML](docs/diagrams/README.md)

## Desarrollo local

Requisitos: Node.js 24 y pnpm 11.

```bash
pnpm install --frozen-lockfile
export DATABASE_URL='postgresql://usuario:clave@localhost:5432/sistema?schema=public'
export SESSION_SECRET="$(openssl rand -hex 32)"
export DEMO_LOGIN_PASSWORD="$(openssl rand -hex 24)"
export DEMO_PROFILE_SWITCHER_ENABLED='true'
pnpm db:migrate:deploy
pnpm db:seed
pnpm dev
```

La aplicación queda disponible en `http://localhost:3000`. Las ocho cuentas
ficticias del seed utilizan exclusivamente la contraseña externa definida en
`DEMO_LOGIN_PASSWORD`. Las cuentas creadas desde la aplicación reciben una
contraseña temporal individual, almacenan solo su hash y deben reemplazarla en
el primer ingreso. `SESSION_SECRET` debe contener al menos 32 caracteres.
Ninguna credencial o variable debe versionarse ni compartirse en issues,
capturas o registros. El entorno sigue siendo de preproducción y no debe utilizar
datos reales.

Antes de abrir un pull request se deben ejecutar:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Los cambios de base de datos requieren además una instancia PostgreSQL de prueba
vacía y el procedimiento documentado en
[`docs/architecture/database-testing.md`](docs/architecture/database-testing.md).

El workflow `Quality` de GitHub Actions ejecuta las mismas comprobaciones para
todo pull request dirigido a `develop` o `main`. Instala las dependencias desde
el lockfile y no utiliza secretos ni una base de datos real.

## Flujo de desarrollo

El proyecto utiliza GitFlow. Las funcionalidades se desarrollan en ramas
`feature/*` creadas desde `develop` y se integran mediante pull requests. La rama
`main` conserva exclusivamente versiones estables; las entregas se preparan en
ramas `release/*` y las correcciones urgentes en `hotfix/*`.

## Alcance y privacidad

El repositorio es público y utiliza exclusivamente datos ficticios o
anonimizados. No se deben incorporar nombres de clientes, RUT, RIT reales,
antecedentes jurídicos identificables, credenciales, secretos ni documentos
originales del caso de estudio.

La versión 1 centraliza la gestión interna. No se conecta con la Oficina Judicial
Virtual para consultar, obtener, enviar o sincronizar información; tampoco
almacena credenciales judiciales ni calcula plazos jurídicos de forma definitiva.

## Estado

La versión académica `v1.0.0` incorpora persistencia PostgreSQL, clientes,
casos, distribución, etapas, fechas, historial y acceso interno con los perfiles
Socio, Abogado, Asistente y Procurador. También incluye reportes internos
mínimos, administración de usuarios por Socio y el anexo imprimible de
información y autorización. La regresión vigente comprende 80 pruebas rápidas,
13 pruebas PostgreSQL y 23 escenarios Playwright. Dos estudios completamente
ficticios permiten demostrar el aislamiento sin utilizar información real.

El Estudio Ficticio B incluye cinco casos de materias y etapas distintas, un
Socio, un Abogado y un Asistente propios para demostrar aislamiento y permisos
sin utilizar información real.

La contraseña de las cuentas sembradas continúa definida solo mediante
`DEMO_LOGIN_PASSWORD` fuera del repositorio; los usuarios creados posteriormente
poseen credenciales individuales.

La publicación es una **preproducción académica** aceptada con observaciones por
un socio propietario. No deben utilizarse datos reales hasta aprobar las puertas
jurídica, técnica y organizacional requeridas para un eventual uso productivo.

La numeración salta de `v0.2.0` a `v0.5.0` porque `v0.3` y `v0.4` fueron
milestones internos de discovery y prototipo, no releases SemVer. `v0.5.0`
consolidó esos incrementos junto con la construcción técnica; no se crearon tags
retrospectivos para evitar presentar hitos internos como versiones publicadas.
