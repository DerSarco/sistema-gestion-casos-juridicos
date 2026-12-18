"use client";

import { useId, useMemo, useRef, useState } from "react";
import {
  countSearchableOptions,
  filterSearchableOptions,
  type SearchableOption,
} from "./searchable-options";

const visibleOptionLimit = 10;

export function ResponsibleCombobox({
  options,
  selectedId,
  onSelectedIdChange,
  error,
}: {
  options: SearchableOption[];
  selectedId: string;
  onSelectedIdChange: (id: string) => void;
  error?: string;
}) {
  const generatedId = useId();
  const inputId = `responsible-combobox-${generatedId}`;
  const listboxId = `${inputId}-listbox`;
  const helpId = `${inputId}-help`;
  const errorId = `${inputId}-error`;
  const initialOption = options.find((option) => option.id === selectedId);
  const [query, setQuery] = useState(initialOption?.displayName ?? "");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const editOrigin = useRef({
    id: initialOption?.id ?? "",
    query: initialOption?.displayName ?? "",
  });
  const visibleOptions = useMemo(
    () => filterSearchableOptions(options, query, visibleOptionLimit),
    [options, query],
  );
  const matchingCount = useMemo(
    () => countSearchableOptions(options, query),
    [options, query],
  );
  const activeOption = visibleOptions[activeIndex];

  function beginEditing() {
    editOrigin.current = {
      id: selectedId,
      query:
        options.find((option) => option.id === selectedId)?.displayName ?? query,
    };
    setOpen(true);
    setActiveIndex(0);
  }

  function selectOption(option: SearchableOption) {
    onSelectedIdChange(option.id);
    setQuery(option.displayName);
    setOpen(false);
    setActiveIndex(0);
    editOrigin.current = { id: option.id, query: option.displayName };
  }

  function clearSelection() {
    onSelectedIdChange("");
    setQuery("");
    setOpen(true);
    setActiveIndex(0);
    editOrigin.current = { id: "", query: "" };
  }

  return (
    <div
      className="field responsible-combobox-field"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <label htmlFor={inputId}>
        Responsable principal <b>*</b>
      </label>
      <input type="hidden" name="responsibleId" value={selectedId} />
      <div className="client-combobox-control">
        <input
          id={inputId}
          role="combobox"
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-expanded={open}
          aria-activedescendant={
            open && activeOption
              ? `${inputId}-option-${activeOption.id}`
              : undefined
          }
          aria-describedby={`${helpId}${error ? ` ${errorId}` : ""}`}
          aria-invalid={Boolean(error)}
          autoComplete="off"
          placeholder="Buscar responsable por nombre…"
          value={query}
          onFocus={beginEditing}
          onChange={(event) => {
            if (!open) beginEditing();
            setQuery(event.target.value);
            onSelectedIdChange("");
            setOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              if (!open) beginEditing();
              else if (visibleOptions.length)
                setActiveIndex((index) => (index + 1) % visibleOptions.length);
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              if (!open) beginEditing();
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
              onSelectedIdChange(editOrigin.current.id);
              setQuery(editOrigin.current.query);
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
            aria-label="Limpiar responsable seleccionado"
            onClick={clearSelection}
          >
            ×
          </button>
        )}
      </div>
      <small id={helpId} className="client-combobox-help">
        Escribe parte del nombre y selecciona una coincidencia.
      </small>
      {error && (
        <small id={errorId} className="field-error" role="alert">
          {error}
        </small>
      )}
      {open && (
        <div className="client-combobox-dropdown responsible-dropdown">
          {visibleOptions.length ? (
            <>
              <ul id={listboxId} role="listbox">
                {visibleOptions.map((option, index) => (
                  <li key={option.id}>
                    <button
                      id={`${inputId}-option-${option.id}`}
                      type="button"
                      role="option"
                      tabIndex={-1}
                      aria-selected={option.id === selectedId}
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
            <p role="status">No hay responsables coincidentes.</p>
          )}
        </div>
      )}
    </div>
  );
}
