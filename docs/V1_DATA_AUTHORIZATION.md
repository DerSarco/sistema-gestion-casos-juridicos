# Anexo imprimible de información y autorización

## Propósito

La versión 1 genera un anexo para informar al cliente sobre el tratamiento de
datos personales y registrar autorizaciones opcionales. No almacena una firma
digital ni una copia del documento firmado. La firma se realiza fuera de la
plataforma y el sistema conserva únicamente folio, versión, estado, fechas y una
referencia al respaldo físico.

## Base y límites

La plantilla se construyó como apoyo operativo a partir de la Ley N.º 19.628
vigente y como preparación para las modificaciones introducidas por la Ley N.º
21.719. La Ley N.º 21.855, publicada el 23 de noviembre de 2026, postergó la
entrada en vigor de esas modificaciones hasta el 15 de octubre de 2027. La
plantilla no es un dictamen jurídico ni autoriza por sí sola el tratamiento de
datos reales.

Antes de utilizarla, los socios deben validar al menos: identidad y canal del
responsable, finalidades, bases de licitud, categorías, destinatarios,
proveedores, conservación, atención de derechos, permisos opcionales y
procedimiento de archivo, revocación e incidentes.

## Flujo

1. Al crear un cliente, el sistema informa el resultado y genera un documento
   con folio y versión al guardar la ficha.
2. El usuario revisa la vista, la imprime y obtiene la firma manuscrita fuera del sistema.
3. En la edición registra si fue entregado, firmado o revocado y la referencia del respaldo.
4. Cuando cambia la plantilla o se requiere una nueva autorización, la edición
   del cliente permite generar una nueva versión imprimible sin sobrescribir las
   anteriores y muestra el historial documental completo.

La versión de plantilla identifica el contenido normativo utilizado. La versión
del documento identifica cada generación por cliente y avanza de forma
secuencial (`1.0`, `1.1`, `1.2`, ...). La emisión se presenta siempre en la zona
horaria `America/Santiago`, aunque el instante se conserve en UTC.

## Privacidad

- Cada documento pertenece al mismo estudio y cliente.
- El imprimible congela los datos mínimos vigentes al momento de la generación.
- No se carga el documento firmado ni se registran imágenes de firma.
- La auditoría conserva actor, acción, folio, versión y estado, sin copiar el
  contenido completo del documento.

## Fuentes oficiales consultadas

- Biblioteca del Congreso Nacional de Chile, [Ley N.º
  19.628](https://www.bcn.cl/leychile/navegar?idNorma=141599).
- Biblioteca del Congreso Nacional de Chile, [Ley N.º
  21.719](https://www.bcn.cl/leychile/Navegar?idNorma=1209272), cuya entrada en
  vigor fue modificada posteriormente.
- Biblioteca del Congreso Nacional de Chile, [Ley N.º
  21.855](https://www.bcn.cl/leychile/Navegar?idNorma=1230520), publicada el 23
  de noviembre de 2026 y con entrada en vigor de la reforma fijada para el 15 de
  octubre de 2027.
- Consejo para la Transparencia, [orientación sobre autorización escrita y
  formularios de información](https://www.consejotransparencia.cl/informacion/proteccion-de-datos-personales-covid-19/).
