"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import {
  addRelevantDateAction,
  type RelevantDateFormState,
} from "@/app/casos/actions";
import type { PersistentCase } from "@/modules/cases/domain/persistent-case";
import { Modal } from "./modal";

type Option = {
  id: string;
  name?: string;
  displayName?: string;
  code?: string;
};

const HOURS = Array.from({ length: 24 }, (_, value) =>
  String(value).padStart(2, "0"),
);
const MINUTES = Array.from({ length: 60 }, (_, value) =>
  String(value).padStart(2, "0"),
);

export function RelevantDateForm({
  legalCase,
  types,
  users,
}: {
  legalCase: PersistentCase;
  types: Option[];
  users: Option[];
}) {
  const [state, action, pending] = useActionState(addRelevantDateAction, {
    status: "idle",
  } as RelevantDateFormState);
  const [selectedTypeId, setSelectedTypeId] = useState("");
  const [selectedHour, setSelectedHour] = useState("");
  const [selectedMinute, setSelectedMinute] = useState("");
  const typeId = selectedTypeId || state.values?.typeId || "";
  const selectedType = types.find((item) => item.id === typeId);
  const closeHref = `/casos/${legalCase.internalCode}`;
  return (
    <Modal
      title="Registrar fecha relevante"
      subtitle={`${legalCase.internalCode} · ${legalCase.clientName}`}
      closeHref={closeHref}
    >
      <form
        className="modal-body"
        action={action}
        noValidate
        onReset={(event) => event.preventDefault()}
      >
        <input type="hidden" name="caseId" value={legalCase.id} />
        <input type="hidden" name="typeCode" value={selectedType?.code ?? ""} />
        <aside className="notice compact">
          Registro manual sujeto a verificación profesional. El sistema no
          calcula ni certifica plazos jurídicos.
        </aside>
        {state.message && (
          <div className="error-summary" role="alert">
            {state.message}
          </div>
        )}
        <label className="field">
          <span>
            Tipo <b>*</b>
          </span>
          <select
            name="typeId"
            value={typeId}
            onChange={(event) => setSelectedTypeId(event.target.value)}
          >
            <option value="">Seleccionar tipo…</option>
            {types.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>
            Título <b>*</b>
          </span>
          <input name="title" defaultValue={state.values?.title ?? ""} />
        </label>
        <div className="form-grid">
          <label className="field">
            <span>
              Fecha (DD/MM/AAAA) <b>*</b>
            </span>
            <input
              type="date"
              name="occursOn"
              lang="es-CL"
              autoComplete="off"
              required
              defaultValue={state.values?.occursOn ?? ""}
            />
          </label>
          <div className="field">
            <span>
              Hora (24 horas) <b>*</b>
            </span>
            <input
              type="hidden"
              name="occursTime"
              value={
                selectedHour && selectedMinute
                  ? `${selectedHour}:${selectedMinute}`
                  : ""
              }
            />
            <div
              className="time-selectors"
              role="group"
              aria-label="Hora (24 horas)"
            >
              <label>
                <span className="sr-only">Hora</span>
                <select
                  aria-label="Hora"
                  value={selectedHour}
                  onChange={(event) => setSelectedHour(event.target.value)}
                >
                  <option value="">Hora</option>
                  {HOURS.map((hour) => (
                    <option key={hour} value={hour}>
                      {hour}
                    </option>
                  ))}
                </select>
              </label>
              <span aria-hidden="true">:</span>
              <label>
                <span className="sr-only">Minuto</span>
                <select
                  aria-label="Minuto"
                  value={selectedMinute}
                  onChange={(event) => setSelectedMinute(event.target.value)}
                >
                  <option value="">Minuto</option>
                  {MINUTES.map((minute) => (
                    <option key={minute} value={minute}>
                      {minute}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>
        <label className="field">
          <span>
            Responsable <b>*</b>
          </span>
          <select
            name="responsibleId"
            defaultValue={state.values?.responsibleId ?? ""}
          >
            <option value="">Seleccionar responsable…</option>
            {users.map((item) => (
              <option key={item.id} value={item.id}>
                {item.displayName}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>
            Fuente{" "}
            {selectedType?.code === "MANUAL_EXPIRY" ? (
              <b>*</b>
            ) : (
              <em>Opcional</em>
            )}
          </span>
          <input
            name="source"
            placeholder="Documento o referencia manual"
            defaultValue={state.values?.source ?? ""}
          />
        </label>
        <label className="field">
          <span>
            Observación <em>Opcional</em>
          </span>
          <textarea name="notes" defaultValue={state.values?.notes ?? ""} />
        </label>
        <footer className="form-actions">
          <Link replace className="button button-secondary" href={closeHref}>
            Cancelar
          </Link>
          <button className="button button-primary" disabled={pending}>
            {pending ? "Guardando…" : "Guardar fecha"}
          </button>
        </footer>
      </form>
    </Modal>
  );
}
