"use client";

import { useId, useMemo, useState } from "react";
import {
  countSearchableOptions,
  filterSearchableOptions,
  type SearchableOption,
} from "./searchable-options";

const visibleOptionLimit = 10;

export function ParticipantMultiselect({
  options,
  selectedIds,
  onSelectedIdsChange,
  excludedId,
  error,
}: {
  options: SearchableOption[];
  selectedIds: string[];
  onSelectedIdsChange: (ids: string[]) => void;
  excludedId: string;
  error?: string;
}) {
  const generatedId = useId();
  const inputId = `participant-combobox-${generatedId}`;
  const listboxId = `${inputId}-listbox`;
  const helpId = `${inputId}-help`;
  const errorId = `${inputId}-error`;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const selectedOptions = options.filter((option) =>
    selectedIds.includes(option.id),
  );
  const availableOptions = useMemo(
    () =>
      options.filter(
        (option) =>
          option.id !== excludedId && !selectedIds.includes(option.id),
      ),
    [excludedId, options, selectedIds],
  );
  const visibleOptions = useMemo(
    () => filterSearchableOptions(availableOptions, query, visibleOptionLimit),
    [availableOptions, query],
  );
  const matchingCount = useMemo(
    () => countSearchableOptions(availableOptions, query),
    [availableOptions, query],
  );
  const activeOption = visibleOptions[activeIndex];

  function selectOption(option: SearchableOption) {
    onSelectedIdsChange([...selectedIds, option.id]);
    setQuery("");
    setOpen(true);
    setActiveIndex(0);
  }

  function removeOption(id: string) {
    onSelectedIdsChange(selectedIds.filter((item) => item !== id));
    setActiveIndex(0);
  }

  return (
    <div
      className="field participant-multiselect"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      {selectedIds.map((id) => (
        <input key={id} type="hidden" name="participantIds" value={id} />
      ))}
      {selectedOptions.length ? (
        <ul className="participant-chips" aria-label="Participantes seleccionados">
          {selectedOptions.map((option) => (
            <li key={option.id}>
              <span>{option.displayName}</span>
              <button
                type="button"
                aria-label={`Quitar ${option.displayName}`}
                onClick={() => removeOption(option.id)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <small className="client-combobox-help">
          Ningún participante de apoyo agregado.
        </small>
      )}
      <label htmlFor={inputId}>Buscar participante de apoyo</label>
      <div className="client-combobox-control">
        <input
          id={inputId}
          role="combobox"
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-expanded={open}
          aria-activedescendant={
            open && activeOption ? `${inputId}-option-${activeOption.id}` : undefined
          }
          aria-describedby={`${helpId}${error ? ` ${errorId}` : ""}`}
          aria-invalid={Boolean(error)}
          autoComplete="off"
          placeholder="Buscar usuario por nombre…"
          value={query}
          onFocus={() => {
            setOpen(true);
            setActiveIndex(0);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              if (!open) setOpen(true);
              else if (visibleOptions.length)
                setActiveIndex((index) => (index + 1) % visibleOptions.length);
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              if (!open) setOpen(true);
              else if (visibleOptions.length)
                setActiveIndex(
                  (index) =>
                    (index - 1 + visibleOptions.length) % visibleOptions.length,
                );
            }
            if (event.key === "Enter" && open && activeOption) {
              event.preventDefault();
              selectOption(activeOption);
            }
            if (event.key === "Escape" && open) {
              event.preventDefault();
              setQuery("");
              setOpen(false);
              setActiveIndex(0);
            }
            if (event.key === "Tab") setOpen(false);
          }}
        />
        {query && (
          <button
            type="button"
            className="client-combobox-clear"
            aria-label="Limpiar búsqueda de participante"
            onClick={() => {
              setQuery("");
              setOpen(true);
              setActiveIndex(0);
            }}
          >
            ×
          </button>
        )}
      </div>
      <small id={helpId} className="client-combobox-help">
        Selecciona uno o más usuarios. El responsable principal se excluye.
      </small>
      {error && (
        <small id={errorId} className="field-error" role="alert">
          {error}
        </small>
      )}
      {open && (
        <div className="client-combobox-dropdown participant-dropdown">
          {visibleOptions.length ? (
            <>
              <ul id={listboxId} role="listbox" aria-multiselectable="true">
                {visibleOptions.map((option, index) => (
                  <li key={option.id}>
                    <button
                      id={`${inputId}-option-${option.id}`}
                      type="button"
                      role="option"
                      tabIndex={-1}
                      aria-selected="false"
                      className={index === activeIndex ? "is-active" : undefined}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => selectOption(option)}
                    >
                      {option.displayName}
                    </button>
                  </li>
                ))}
              </ul>
              {matchingCount > visibleOptions.length && (
                <p role="status">
                  Mostrando {visibleOptions.length} de {matchingCount}. Sigue
                  escribiendo para acotar la búsqueda.
                </p>
              )}
            </>
          ) : (
            <p role="status">No hay usuarios coincidentes disponibles.</p>
          )}
        </div>
      )}
    </div>
  );
}
