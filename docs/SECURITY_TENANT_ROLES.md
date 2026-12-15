# Seguridad de roles y aislamiento por estudio

**Fecha:** 14 de diciembre de 2026
**Issues:** #137, #163, #167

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
- alcance de clientes del Abogado limitado a aquellos vinculados con casos en
  los que mantiene participación vigente, aplicado también a búsquedas,
  selectores y URL directas;
- rechazo persistente de roles desconocidos e identificadores duplicados.

La base no utiliza Row-Level Security. La defensa vigente combina restricciones
referenciales compuestas, sesión firmada, filtros obligatorios de repositorio y
pruebas negativas de navegador. Esta arquitectura es adecuada para la
preproducción académica, pero no sustituye la revisión técnica y organizacional
pendiente antes de usar datos reales.

## Credenciales de usuarios internos

Las ocho identidades incluidas en el seed conservan el acceso externo de
demostración mediante `DEMO_LOGIN_PASSWORD`; la variable no se almacena en la
base ni en el repositorio. Esta compatibilidad se limita a cuentas ficticias con
`password_hash` nulo y no se aplica a cuentas creadas desde la interfaz.

Cada cuenta nueva recibe una contraseña temporal aleatoria cuyo hash `scrypt`
se almacena en PostgreSQL. El valor legible se muestra una sola vez al Socio y
el usuario debe reemplazarlo antes de acceder a cualquier función. El cambio
invalida la credencial temporal y genera auditoría sin incluir contraseñas ni
hashes.

Un Socio puede reiniciar la credencial de un usuario no Socio perteneciente al
mismo estudio. La contraseña anterior queda invalidada y el próximo ingreso
vuelve a exigir un cambio. El servidor rechaza reinicios de otro Socio y de
cuentas ajenas al estudio. La recuperación autónoma por correo permanece fuera
del alcance de la versión 1.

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
   cinco asignaciones y solo sus clientes vinculados, pero ningún caso ni cliente
   del Estudio A.

Usuarios del Estudio B:

- `socio-b@example.test`: Socio Ficticio B;
- `abogado-estudio-b@example.test`: Abogado Ficticio Estudio B;
- `asistente-estudio-b@example.test`: Asistente Ficticio Estudio B.

Los cinco casos utilizan materias y etapas deliberadamente distintas para que
la comparación visual con el Estudio A sea inequívoca. La misma contraseña
externa de demostración se aplica a las tres cuentas.

Los identificadores y datos son ficticios; la contraseña no se muestra, no se
incluye en diapositivas y no se versiona.
