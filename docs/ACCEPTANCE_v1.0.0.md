# Aceptación funcional de la versión 1.0.0

**Fecha de aplicación:** 14 de diciembre de 2026  
**Entorno:** preproducción con datos ficticios  
**Revisor:** un socio propietario  
**Decisión:** aceptada con observaciones

## Resultado anonimizado

Se ejecutaron los doce escenarios del protocolo `ACCEPTANCE_PARTNERS_v1.0.md`.
Los controles críticos PA-08, PA-09 y PA-10 cumplieron sin excepción: alcance de
casos por Abogado, permisos elevados exclusivos del Socio y aislamiento entre
estudios. El revisor ratificó la utilidad de la ficha, la búsqueda, el historial
y los reportes mínimos, y autorizó el cierre funcional con observaciones.

Esta síntesis no contiene el nombre del revisor, clientes ni antecedentes de
causas. La evidencia firmada permanece fuera del repositorio.

## Observaciones, responsable y decisión

| Observación | Issue | Responsable | Decisión de cierre |
|---|---:|---|---|
| Hora ingresada y hora de emisión desplazadas por la zona del servidor | #174 | DerSarco | Interpretar la entrada en `America/Santiago`, persistir UTC y presentar hora de Chile. |
| Registro con apariencia de dato real y conteos posteriores a pruebas | #175 | DerSarco | Eliminar el registro y sus dependencias; auditar convenciones ficticias y documentar conteos. |
| Selecciones perdidas después de una validación fallida | #168 | DerSarco | Rehidratar el formulario con todos los valores enviados. |
| Nota de fecha relevante no visible | #176 | DerSarco | Mostrar la nota en la ficha cuando exista. |
| Motivo opcional e historial sin transición de etapa | #177 | DerSarco | Exigir motivo y mostrar etapa anterior y nueva. |
| Todas las generaciones mostraban versión 1.0 | #178 | DerSarco | Separar versión de plantilla y versión secuencial del documento. |
| El Abogado podía consultar todos los clientes del estudio | #167 | DerSarco | Aplicar mínimo privilegio según participación vigente. |
| Antecedentes laborales omitidos cuando no correspondían | #173 | DerSarco | Mantener campos condicionales y mostrar explícitamente `No aplica`. |

## Condición de uso

La aceptación acredita la versión 1 con datos ficticios. No autoriza datos
reales ni sustituye la revisión jurídica, técnica y organizacional prevista por
la estrategia de privacidad y seguridad desde el diseño.
