# Protocolo de aceptación con socios propietarios

**Versión:** 1.0  
**Issue:** #146  
**Entorno:** preproducción con datos exclusivamente ficticios  
**Revisores:** Socio revisor 1 y Socio revisor 2

## Propósito

Este protocolo permite comprobar con los socios propietarios que la versión 1
centraliza el registro, la asignación y el seguimiento inicial de clientes y
casos. La ejecución utiliza 500 casos ficticios, distribuidos en partes iguales
entre dos estudios de demostración. No se deben ingresar nombres, RUT, teléfonos,
correos, empresas, causas ni observaciones jurídicas reales.

La aceptación comprueba el objetivo general y el OE-04. Los resultados también
aportan evidencia para OE-03. OE-01 y OE-02 se acreditan con los documentos de
levantamiento, diseño y trazabilidad; no deben darse por cumplidos solo con esta
prueba de usuario.

## Preparación

- [ ] Confirmar que la URL corresponde al entorno de preproducción.
- [ ] Confirmar que ambos estudios muestran exactamente 250 clientes y 250 casos.
- [ ] Disponer de una cuenta Socio, una cuenta Abogado y una cuenta Asistente de
  cada estudio.
- [ ] Abrir una copia de este protocolo para registrar resultados.
- [ ] No registrar datos reales durante la sesión.

## Escala de resultado

- **Cumple:** el resultado observado coincide con el esperado.
- **Cumple con observación:** la tarea termina, pero existe una dificultad o
  ajuste no crítico.
- **No cumple:** la tarea no puede terminar o expone información indebida.
- **No aplica:** el escenario no corresponde al revisor; debe justificarse.

## Pruebas de aceptación

### PA-01. Ingreso y contexto del estudio

**Perfil:** Socio de cada estudio.  
**Pasos:** ingresar con la cuenta asignada, revisar el nombre del usuario y abrir
Clientes, Casos y Reportes.  
**Resultado esperado:** las tres vistas cargan sin error y mantienen el contexto
del mismo estudio.

- Resultado: [ ] Cumple [ ] Cumple con observación [ ] No cumple
- Tiempo: ______
- Evidencia o comentario: _________________________________________________

### PA-02. Búsqueda de un cliente dentro de 250 registros

**Perfil:** Socio o Asistente.  
**Pasos:** buscar `Cliente Ficticio A-125` en el Estudio A o `Cliente Ficticio
B-125` en el Estudio B. Abrir su edición y volver al listado.  
**Resultado esperado:** aparece un único cliente del estudio activo, sus datos
son ficticios y el regreso no duplica ni pierde el registro.

- Resultado: [ ] Cumple [ ] Cumple con observación [ ] No cumple
- Tiempo: ______
- Evidencia o comentario: _________________________________________________

### PA-03. Consulta consolidada de un caso

**Perfil:** Socio.  
**Pasos:** buscar `DEMO-A-125` o `DEMO-B-125`, abrir la ficha y localizar cliente,
materia, etapa, responsable, antecedentes laborales y fechas relevantes.  
**Resultado esperado:** la ficha concentra la información disponible sin acudir
a otra herramienta y distingue los campos que no aplican.

- Resultado: [ ] Cumple [ ] Cumple con observación [ ] No cumple
- Tiempo: ______
- Evidencia o comentario: _________________________________________________

### PA-04. Registro de cliente ficticio

**Perfil:** Socio o Asistente.  
**Pasos:** crear un cliente llamado `Cliente Ficticio Aceptación`, con el RUT
deliberadamente inválido `710009999`, correo `aceptacion@example.test` y un
teléfono reservado para demostración.  
**Resultado esperado:** los campos obligatorios se validan, el registro queda
disponible para búsqueda y se genera la opción del documento de información y
autorización.

- Resultado: [ ] Cumple [ ] Cumple con observación [ ] No cumple
- Tiempo: ______
- Evidencia o comentario: _________________________________________________

### PA-05. Registro y asignación de caso

**Perfil:** Socio.  
**Pasos:** crear un caso para el cliente anterior, seleccionar materia y etapa,
asignar un abogado responsable y agregar un participante de apoyo.  
**Resultado esperado:** el caso queda vinculado al cliente, conserva un único
responsable principal y muestra los participantes registrados.

- Resultado: [ ] Cumple [ ] Cumple con observación [ ] No cumple
- Tiempo: ______
- Evidencia o comentario: _________________________________________________

### PA-06. Cambio de etapa e historial

**Perfil:** Socio o usuario autorizado.  
**Pasos:** abrir el caso creado, cambiar su etapa, indicar un motivo y revisar el
historial.  
**Resultado esperado:** la nueva etapa queda visible y el historial registra
actor, fecha, acción y motivo sin volver a abrir el formulario al navegar atrás.

- Resultado: [ ] Cumple [ ] Cumple con observación [ ] No cumple
- Tiempo: ______
- Evidencia o comentario: _________________________________________________

### PA-07. Fecha relevante manual

**Perfil:** Socio o usuario autorizado.  
**Pasos:** agregar una fecha relevante ficticia con tipo, responsable, origen y
nota.  
**Resultado esperado:** la fecha aparece ordenada en la ficha y queda asociada al
caso y al responsable seleccionado. El sistema no calcula ni certifica plazos.

- Resultado: [ ] Cumple [ ] Cumple con observación [ ] No cumple
- Tiempo: ______
- Evidencia o comentario: _________________________________________________

### PA-08. Visibilidad del abogado

**Perfil:** Abogado de cada estudio.  
**Pasos:** ingresar, revisar el listado de casos y buscar un código asignado a
otro abogado del mismo estudio cuando exista.  
**Resultado esperado:** el abogado observa solo los casos en los que mantiene una
participación vigente y no accede al caso ajeno mediante URL directa.

- Resultado: [ ] Cumple [ ] Cumple con observación [ ] No cumple
- Tiempo: ______
- Evidencia o comentario: _________________________________________________

### PA-09. Permisos elevados

**Perfil:** Asistente y luego Socio.  
**Pasos:** intentar desactivar un cliente, archivar un caso y administrar un
usuario con Asistente. Repetir las acciones con Socio, crear un usuario no
Socio, copiar la contraseña temporal, comprobar que el primer ingreso exige
reemplazarla y reiniciar después su contraseña. Intentar también reiniciar la
contraseña de otro Socio.
**Resultado esperado:** el Asistente no dispone de operaciones elevadas. El
Socio puede ejecutar los cambios reversibles y reiniciar únicamente cuentas no
Socio del mismo estudio. La credencial temporal se muestra una sola vez, debe
reemplazarse y la credencial anterior deja de funcionar. Otro Socio no presenta
la opción de reinicio. Las acciones quedan auditadas sin registrar la
contraseña.

- Resultado: [ ] Cumple [ ] Cumple con observación [ ] No cumple
- Tiempo: ______
- Evidencia o comentario: _________________________________________________

### PA-10. Aislamiento entre estudios

**Perfil:** Socio de A y Socio de B.  
**Pasos:** copiar el código y la URL de un caso del Estudio A. Intentar buscarlo y
abrirlo desde una sesión del Estudio B. Repetir en sentido contrario.  
**Resultado esperado:** ningún listado, búsqueda, reporte, selector ni URL expone
clientes, usuarios o casos del otro estudio.

- Resultado: [ ] Cumple [ ] Cumple con observación [ ] No cumple
- Tiempo: ______
- Evidencia o comentario: _________________________________________________

### PA-11. Reportes y exportación

**Perfil:** Socio.  
**Pasos:** filtrar reportes por responsable, etapa y estado; identificar casos
sin responsable o con fecha próxima; exportar el resumen CSV.  
**Resultado esperado:** los conteos responden a los filtros, el CSV corresponde
al estudio activo y no incluye RUT, teléfonos, correos ni antecedentes laborales.

- Resultado: [ ] Cumple [ ] Cumple con observación [ ] No cumple
- Tiempo: ______
- Evidencia o comentario: _________________________________________________

### PA-12. Documento de información y autorización

**Perfil:** Socio.  
**Pasos:** abrir el cliente creado en PA-04, generar una nueva versión del
documento, revisar el imprimible y registrar un estado ficticio.  
**Resultado esperado:** cada versión conserva folio, plantilla, estado y
referencia de archivo. La plataforma no almacena la firma ni el archivo firmado.

- Resultado: [ ] Cumple [ ] Cumple con observación [ ] No cumple
- Tiempo: ______
- Evidencia o comentario: _________________________________________________

## Medición complementaria de utilidad

Cada socio debe responder después de ejecutar las pruebas:

1. ¿La ficha permite identificar responsable y etapa sin consultar planilla,
   correo u otra herramienta? [ ] Sí [ ] Parcialmente [ ] No
2. ¿La búsqueda permite encontrar el caso solicitado entre 250 registros del
   estudio? [ ] Sí [ ] Parcialmente [ ] No
3. ¿El historial permite comprender quién realizó el cambio probado?
   [ ] Sí [ ] Parcialmente [ ] No
4. ¿Los reportes mínimos apoyan el control de carga y estado?
   [ ] Sí [ ] Parcialmente [ ] No
5. ¿Autoriza cerrar la aceptación funcional de la versión 1 con datos ficticios?
   [ ] Sí [ ] Sí, con observaciones [ ] No

Observaciones generales: __________________________________________________

## Criterio de cierre

La versión puede aceptarse cuando:

- los doce escenarios fueron ejecutados por al menos uno de los socios;
- PA-08, PA-09 y PA-10 cumplen sin excepción;
- no existen defectos críticos abiertos;
- cualquier observación no crítica tiene issue, responsable y decisión;
- los socios ratifican o corrigen el reporte mínimo de PA-11;
- el registro final se incorpora de forma anonimizada al issue #86.

La aceptación no autoriza el uso de datos reales ni sustituye la revisión
jurídica, técnica y organizacional pendiente para un eventual uso productivo.
