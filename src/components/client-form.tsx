"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveClientAction, type ClientFormState } from "@/app/clientes/actions";
import type { Client } from "@/modules/clients/domain/client";
import type { AuthorizationDocumentItem } from "@/modules/authorizations/template";
import { ClientAuthorizationSection } from "./client-authorization-section";
import { ClientLifecycleForm } from "./client-lifecycle-form";
import { PageHeading } from "./page-heading";

export function ClientForm({ client, canManageLifecycle = false, authorizationDocuments = [] }: { client?: Client; canManageLifecycle?: boolean; authorizationDocuments?: AuthorizationDocumentItem[] }) {
  const [state, action, pending] = useActionState(saveClientAction, { status: "idle" } satisfies ClientFormState);
  const values = state.values;
  return <div className="form-page form-page-narrow">
    <PageHeading title={client ? "Editar cliente" : "Registrar cliente"} subtitle="La ficha se almacena en PostgreSQL y conserva trazabilidad de sus cambios" />
    <aside className="notice"><strong>Aviso preventivo</strong><span>Una coincidencia de nombre y origen genera una advertencia, pero no fusiona fichas automáticamente.</span></aside>
    {!client && <section className="form-card authorization-create-summary" aria-labelledby="authorization-create-title">
      <div>
        <p className="eyebrow">Paso incluido al registrar</p>
        <h2 id="authorization-create-title">Documento de información y autorización</h2>
        <p>Al guardar la ficha se generará automáticamente una copia imprimible, con folio y versión, para que el cliente la revise y la firme de forma manuscrita.</p>
      </div>
      <ol>
        <li>Guardar la ficha y revisar el documento generado.</li>
        <li>Imprimirlo y obtener las firmas fuera de la plataforma.</li>
        <li>Registrar después su estado y la referencia del archivo físico desde la edición del cliente.</li>
      </ol>
      <aside className="notice authorization-warning"><strong>Plantilla pendiente de validación</strong><span>Los socios deben aprobar su contenido antes de utilizar datos reales. La plataforma no almacena firmas ni el documento firmado.</span></aside>
    </section>}
    <form className="form-card" action={action} noValidate>
      <input type="hidden" name="clientId" value={client?.id ?? ""} />
      {state.status !== "idle" && <div className="error-summary" role="alert" tabIndex={-1}><strong>{state.status === "potential-match" ? "Posible coincidencia" : "Revise el formulario"}</strong><span>{state.message ?? Object.values(state.errors ?? {})[0]}</span></div>}
      <label className="field"><span>Nombre completo o razón social <b>*</b></span><input name="displayName" defaultValue={values?.displayName ?? client?.displayName ?? ""} aria-invalid={Boolean(state.errors?.displayName)} />{state.errors?.displayName && <small className="field-error">{state.errors.displayName}</small>}</label>
      <div className="form-grid">
        <label className="field"><span>RUT <b>*</b></span><input name="rut" defaultValue={values?.rut ?? client?.rutNormalized ?? ""} placeholder="12345678K" aria-invalid={Boolean(state.errors?.rut)} />{state.errors?.rut && <small className="field-error">{state.errors.rut}</small>}</label>
        <label className="field"><span>Teléfono <b>*</b></span><input name="phone" defaultValue={values?.phone ?? client?.phone ?? ""} aria-invalid={Boolean(state.errors?.phone)} />{state.errors?.phone && <small className="field-error">{state.errors.phone}</small>}</label>
      </div>
      <div className="form-grid">
        <label className="field"><span>Correo electrónico <em>Opcional</em></span><input name="email" type="email" defaultValue={values?.email ?? client?.email ?? ""} aria-invalid={Boolean(state.errors?.email)} />{state.errors?.email && <small className="field-error">{state.errors.email}</small>}</label>
        <label className="field"><span>Origen o materia <b>*</b></span><input name="originMatter" defaultValue={values?.originMatter ?? client?.originMatter ?? ""} aria-invalid={Boolean(state.errors?.originMatter)} />{state.errors?.originMatter && <small className="field-error">{state.errors.originMatter}</small>}</label>
      </div>
      <footer className="form-actions"><Link className="button button-secondary" href="/clientes">Cancelar</Link>{state.status === "potential-match" && <button className="button button-secondary" name="confirmPotentialMatch" value="true" disabled={pending}>Guardar de todas formas</button>}<button className="button button-primary" type="submit" disabled={pending}>{pending ? "Guardando…" : client ? "Guardar cliente" : "Guardar cliente y generar imprimible"}</button></footer>
    </form>
    {client && <ClientAuthorizationSection clientId={client.id} documents={authorizationDocuments} />}
    {client && canManageLifecycle && <ClientLifecycleForm client={client} />}
  </div>;
}
