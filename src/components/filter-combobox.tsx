"use client";

import { useId, useMemo, useRef, useState } from "react";
import {
  countSearchableOptions,
  filterSearchableOptions,
  type SearchableOption,
} from "./searchable-options";

const visibleOptionLimit = 10;

export function FilterCombobox({
  label,
  allId,
  allLabel,
  options,
  selectedId,
  onSelectedIdChange,
  name,
  showLabel = false,
  placeholder,
}: {
  label: string;
  allId: string;
  allLabel: string;
  options: SearchableOption[];
  selectedId: string;
  onSelectedIdChange: (id: string) => void;
  name?: string;
  showLabel?: boolean;
  placeholder: string;
}) {
  const generatedId = useId();
  const inputId = `filter-combobox-${generatedId}`;
  const listboxId = `${inputId}-listbox`;
  const allOption = useMemo(
    () => ({ id: allId, displayName: allLabel }),
    [allId, allLabel],
  );
  const availableOptions = useMemo(
    () => [allOption, ...options.filter((option) => option.id !== allId)],
    [allId, allOption, options],
  );
  const selectedName =
    availableOptions.find((option) => option.id === selectedId)?.displayName ??
    allLabel;
  const selectedQuery = selectedId === allId ? "" : selectedName;
  const [query, setQuery] = useState(selectedQuery);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const editOrigin = useRef({ id: selectedId, query: selectedQuery });
  const visibleOptions = useMemo(
    () =>
      filterSearchableOptions(availableOptions, query, visibleOptionLimit),
    [availableOptions, query],
  );
  const matchingCount = useMemo(
    () => countSearchableOptions(availableOptions, query),
    [availableOptions, query],
  );
  const activeOption = visibleOptions[activeIndex];

  function selectOption(option: SearchableOption) {
    onSelectedIdChange(option.id);
    const nextQuery = option.id === allId ? "" : option.displayName;
    setQuery(nextQuery);
    setOpen(false);
    setActiveIndex(0);
    editOrigin.current = { id: option.id, query: nextQuery };
  }

  function restoreSelection() {
    setQuery(editOrigin.current.query);
    setOpen(false);
    setActiveIndex(0);
  }

  return (
    <div
      className="filter-combobox"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) restoreSelection();
      }}
    >
      <label
        className={showLabel ? "filter-combobox-label" : "sr-only"}
        htmlFor={inputId}
      >
        {label}
      </label>
      {name && <input type="hidden" name={name} value={selectedId} />}
      <div className="client-combobox-control">
        <input
          id={inputId}
          role="combobox"
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-expanded={open}
          aria-activedescendant={
            open && activeOption
              ? `${inputId}-option-${activeOption.id || "all"}`
              : undefined
          }
          autoComplete="off"
          placeholder={placeholder}
          title={placeholder}
          value={query}
          onFocus={(event) => {
            editOrigin.current = { id: selectedId, query: selectedQuery };
            setOpen(true);
            setActiveIndex(0);
            event.currentTarget.select();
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
              restoreSelection();
            }
            if (event.key === "Tab") restoreSelection();
          }}
        />
        {selectedId !== allId && (
          <button
            type="button"
            className="client-combobox-clear"
            aria-label={`Limpiar ${label.toLocaleLowerCase("es-CL")}`}
            onClick={() => selectOption(allOption)}
          >
            ×
          </button>
        )}
      </div>
      {open && (
        <div className="client-combobox-dropdown filter-combobox-dropdown">
          {visibleOptions.length ? (
            <>
              <ul id={listboxId} role="listbox">
                {visibleOptions.map((option, index) => (
                  <li key={option.id || "all"}>
                    <button
                      id={`${inputId}-option-${option.id || "all"}`}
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
            <p role="status">No hay coincidencias.</p>
          )}
        </div>
      )}
    </div>
  );
}
