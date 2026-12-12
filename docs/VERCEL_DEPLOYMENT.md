# Despliegue académico en Vercel

Este repositorio se encuentra conectado a Vercel mediante GitHub. La rama
`main` genera el entorno publicado y las demás ramas pueden generar previews.
El despliegue mantiene la condición de pre-release académico: solo admite datos
ficticios o anonimizados y no autoriza operación productiva.

## Recursos

- Aplicación Next.js importada desde el repositorio de GitHub.
- PostgreSQL administrado de plan gratuito, conectado como secreto.
- Migraciones Prisma aplicadas antes del build.
- Seed idempotente compuesto exclusivamente por estudios, usuarios, clientes y
  casos ficticios.

## Variables obligatorias

Las variables deben almacenarse como secretos del proyecto y nunca incorporarse
al repositorio:

- `DATABASE_URL`: conexión PostgreSQL administrada;
- `SESSION_SECRET`: secreto aleatorio de al menos 32 caracteres;
- `DEMO_LOGIN_PASSWORD`: contraseña compartida exclusivamente por las cuentas
  ficticias heredadas del seed. Las cuentas creadas desde la aplicación usan un
  hash individual en PostgreSQL y no dependen de esta variable.
- `DEMO_PROFILE_SWITCHER_ENABLED`: usar `true` únicamente en el entorno de
  demostración para habilitar el cambio rápido entre las cuatro identidades
  ficticias. Debe permanecer ausente o en `false` fuera de ese contexto.

## Build de demostración

El comando configurado en Vercel es:

```sh
pnpm prisma generate && pnpm prisma migrate deploy && pnpm prisma db seed && pnpm build
```

El seed es idempotente y solo habilita datos ficticios. Antes de cualquier uso
distinto de una demostración académica deben retirarse el seed automático, la
contraseña compartida y el selector rápido de perfiles, además de aprobarse las
puertas jurídicas, técnicas y organizacionales de RNF-005.

## Publicación

1. Integrar el trabajo en `develop` mediante un PR con CI y GitGuardian verdes.
2. Crear un PR de release desde `develop` hacia `main`.
3. Integrar el PR únicamente con las verificaciones aprobadas.
4. Esperar el deployment automático de Vercel.
5. Verificar portada, acceso, consulta, permisos y cierre de sesión usando solo
   las identidades ficticias del seed.

La publicación no reemplaza la aceptación formal de los socios ni habilita datos
reales.

## Ejecución reproducible semejante a producción

Una instalación fuera de Vercel requiere Node.js 24, pnpm 11.19.0 y PostgreSQL
17. Las migraciones se ejecutan como paso de release y el proceso web no debe
poseer permisos para modificar el esquema:

```sh
pnpm install --frozen-lockfile
pnpm db:generate
pnpm db:migrate:deploy
pnpm build
pnpm start
```

En ese entorno `DEMO_PROFILE_SWITCHER_ENABLED=false`. El seed y
`DEMO_LOGIN_PASSWORD` pertenecen exclusivamente a la demostración y deben
retirarse antes de cualquier operación real. La base debe exigir cifrado en
tránsito, respaldo y restauración probados, mínimo privilegio y conservación
aprobada.

Aunque las cuentas nuevas ya utilizan credenciales individuales, el paso a
producción permanece bloqueado hasta retirar las cuentas demo compartidas,
completar #86 y aprobar
inventario y minimización, finalidades y bases jurídicas, matriz de permisos,
retención y eliminación, proveedores, respuesta a incidentes y revisión
jurídica, técnica y organizacional. Ningún deployment habilita datos reales por
sí solo.
