# Seguridad de roles y aislamiento por estudio

**Fecha:** 29 de noviembre de 2026
**Issue:** #137

## Roles internos

El sistema admite exclusivamente `Socio`, `Abogado`, `Asistente` y
`Procurador`. `INTERNAL_ROLE` constituye la fuente canónica; los valores leídos
en los límites de entrada se normalizan por Unicode, espacios y mayúsculas antes
de compararse con ese conjunto cerrado. Un valor desconocido devuelve `null` o
lanza un error y nunca obtiene permisos por coincidencia parcial.

La migración canoniza valores históricos conocidos, se detiene si encuentra un
rol desconocido y agrega una restricción PostgreSQL con los cuatro nombres
exactos. Los componentes y acciones utilizan `isPartnerRole()` o
`isLawyerRole()` en vez de literales dispersos.

## Aislamiento acreditado

El seed idempotente conserva el Estudio Ficticio A y completa el Estudio
Ficticio B con tres usuarios, cinco clientes, cinco casos, catálogos y
participaciones propios. Las
pruebas acreditan:

- relaciones compuestas `(id, study_id)` que rechazan cruces entre entidades;
- repositorios que incorporan `studyId` en lecturas y mutaciones;
- sesión firmada que vincula usuario y estudio y vuelve a comprobar ambos;
- identificador de acceso global, canónico y único porque el login no solicita
  un estudio por separado;
- listados, fichas, usuarios, reportes y CSV sin registros del otro estudio;
- acceso directo a un código de caso ajeno respondido como no disponible;
- rechazo persistente de roles desconocidos e identificadores duplicados.

La base no utiliza Row-Level Security. La defensa vigente combina restricciones
referenciales compuestas, sesión firmada, filtros obligatorios de repositorio y
pruebas negativas de navegador. Esta arquitectura es adecuada para la
preproducción académica, pero no sustituye la revisión técnica y organizacional
pendiente antes de usar datos reales.

## Demostración segura

1. Mantener una contraseña de demostración solo en `DEMO_LOGIN_PASSWORD`.
2. Ingresar como `socio-a@example.test` y mostrar los casos del Estudio A.
3. Cerrar sesión e ingresar como `socio-b@example.test` con la misma contraseña
   externa de la demo.
4. Mostrar los cinco casos `CASO-B-AURORA-001` a `CASO-B-FARO-005`, los clientes
   identificados como Estudio B y sus tres usuarios internos.
5. Abrir `/casos/CASO-FICTICIO-001`: la respuesta debe ser “Caso no
   disponible”.
6. Ingresar como `abogado-estudio-b@example.test` y comprobar que visualiza sus
   cinco asignaciones, pero ningún caso del Estudio A.

Usuarios del Estudio B:

- `socio-b@example.test`: Socio Ficticio B;
- `abogado-estudio-b@example.test`: Abogado Ficticio Estudio B;
- `asistente-estudio-b@example.test`: Asistente Ficticio Estudio B.

Los cinco casos utilizan materias y etapas deliberadamente distintas para que
la comparación visual con el Estudio A sea inequívoca. La misma contraseña
externa de demostración se aplica a las tres cuentas.

Los identificadores y datos son ficticios; la contraseña no se muestra, no se
incluye en diapositivas y no se versiona.
