"use client";

import Link from "next/link";
import { useState } from "react";
import type {
  ReportFilters,
  ReportSummary,
} from "@/modules/reports/domain/report";
import { FilterCombobox } from "./filter-combobox";

export function ReportFiltersForm({
  options,
  filters,
}: {
  options: ReportSummary["filterOptions"];
  filters: ReportFilters;
}) {
  const [responsibleId, setResponsibleId] = useState(
    filters.responsibleId ?? "",
  );

  return (
    <form className="report-filters card" method="get">
      <FilterCombobox
        label="Responsable"
        allId=""
        allLabel="Todos los responsables"
        placeholder="Buscar responsable…"
        options={options.responsible.map((option) => ({
          id: option.value,
          displayName: option.label,
        }))}
        selectedId={responsibleId}
        onSelectedIdChange={setResponsibleId}
        name="responsable"
        showLabel
      />
      <label>
        <span>Etapa</span>
        <select name="etapa" defaultValue={filters.stage ?? ""}>
          <option value="">Todas</option>
          {options.stage.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>Estado</span>
        <select name="estado" defaultValue={filters.status ?? ""}>
          <option value="">Todos</option>
          {options.status.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <button className="button button-primary" type="submit">
        Aplicar filtros
      </button>
      <Link className="text-action" href="/reportes">
        Limpiar
      </Link>
    </form>
  );
}
