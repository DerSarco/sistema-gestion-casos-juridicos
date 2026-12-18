"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { PersistentCase } from "@/modules/cases/domain/persistent-case";
import { Icon } from "./icons";
import { DEFAULT_PAGE_SIZE, Pagination, clampPage } from "./pagination";
import { PageHeading } from "./page-heading";
import { FilterCombobox } from "./filter-combobox";

function uniqueOptions(
  cases: PersistentCase[],
  key: "clientId" | "responsibleId" | "stageId",
  label: "clientName" | "responsible" | "stage",
) {
  return Array.from(
    new Map(cases.map((item) => [item[key], item[label]])).entries(),
  )
    .sort((left, right) => left[1].localeCompare(right[1], "es-CL"))
    .map(([id, displayName]) => ({ id, displayName }));
}

export function PersistentCasesScreen({ cases }: { cases: PersistentCase[] }) {
  const [query, setQuery] = useState("");
  const [lifecycle, setLifecycle] = useState("ALL");
  const [clientId, setClientId] = useState("ALL");
  const [responsibleId, setResponsibleId] = useState("ALL");
  const [stageId, setStageId] = useState("ALL");
  const [page, setPage] = useState(1);
  const [filterResetVersion, setFilterResetVersion] = useState(0);
  const clientOptions = useMemo(
    () => uniqueOptions(cases, "clientId", "clientName"),
    [cases],
  );
  const responsibleOptions = useMemo(
    () => uniqueOptions(cases, "responsibleId", "responsible"),
    [cases],
  );
  const filtered = useMemo(
    () =>
      cases.filter(
        (item) =>
          (lifecycle === "ALL" || item.lifecycleStatus === lifecycle) &&
          (clientId === "ALL" || item.clientId === clientId) &&
          (responsibleId === "ALL" || item.responsibleId === responsibleId) &&
          (stageId === "ALL" || item.stageId === stageId) &&
          `${item.internalCode} ${item.clientName} ${item.title} ${item.matter} ${item.responsible}`
            .toLocaleLowerCase("es-CL")
            .includes(query.toLocaleLowerCase("es-CL")),
      ),
    [cases, clientId, lifecycle, query, responsibleId, stageId],
  );
  const currentPage = clampPage(page, filtered.length);
  const visibleCases = filtered.slice(
    (currentPage - 1) * DEFAULT_PAGE_SIZE,
    currentPage * DEFAULT_PAGE_SIZE,
  );
  return (
    <>
      <PageHeading
        title="Casos"
        subtitle="Casos laborales internos persistentes"
        action={
          <Link className="button button-primary" href="/casos/nuevo">
            + Nuevo caso
          </Link>
        }
      />
      <section className="filters">
        <label className="search-field">
          <Icon name="search" />
          <span className="sr-only">Buscar casos</span>
          <input
            value={query}
            onChange={(event) => { setQuery(event.target.value); setPage(1); }}
            placeholder="Buscar por código, cliente o materia…"
          />
        </label>
        <FilterCombobox
          key={`client-${filterResetVersion}`}
          label="Filtrar por cliente"
          allId="ALL"
          allLabel="Todos los clientes"
          placeholder="Buscar cliente…"
          options={clientOptions}
          selectedId={clientId}
          onSelectedIdChange={(id) => { setClientId(id); setPage(1); }}
        />
        <FilterCombobox
          key={`responsible-${filterResetVersion}`}
          label="Filtrar por responsable"
          allId="ALL"
          allLabel="Todos los responsables"
          placeholder="Buscar responsable…"
          options={responsibleOptions}
          selectedId={responsibleId}
          onSelectedIdChange={(id) => { setResponsibleId(id); setPage(1); }}
        />
        <select
          aria-label="Filtrar por etapa"
          value={stageId}
          onChange={(event) => { setStageId(event.target.value); setPage(1); }}
        >
          <option value="ALL">Todas las etapas</option>
          {uniqueOptions(cases, "stageId", "stage").map((option) => (
            <option key={option.id} value={option.id}>
              {option.displayName}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrar por ciclo"
          value={lifecycle}
          onChange={(event) => { setLifecycle(event.target.value); setPage(1); }}
        >
          <option value="ALL">Todos</option>
          <option value="ACTIVE">Activos</option>
          <option value="ARCHIVED">Archivados</option>
        </select>
      </section>
      {(query ||
        lifecycle !== "ALL" ||
        clientId !== "ALL" ||
        responsibleId !== "ALL" ||
        stageId !== "ALL") && (
        <button
          className="clear-filters"
          onClick={() => {
            setQuery("");
            setLifecycle("ALL");
            setClientId("ALL");
            setResponsibleId("ALL");
            setStageId("ALL");
            setPage(1);
            setFilterResetVersion((version) => version + 1);
          }}
        >
          Limpiar filtros
        </button>
      )}
      <section className="table-card" aria-live="polite">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <strong>No se encontraron casos</strong>
            <span>Revise los filtros o registre un caso.</span>
          </div>
        ) : (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Cliente</th>
                    <th>Materia</th>
                    <th>Etapa</th>
                    <th>Responsable</th>
                    <th>Ciclo</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleCases.map((item) => (
                    <tr key={item.id}>
                      <td className="mono">{item.internalCode}</td>
                      <td>{item.clientName}</td>
                      <td>{item.matter}</td>
                      <td>{item.stage}</td>
                      <td>{item.responsible}</td>
                      <td>
                        <span
                          className={`status ${item.lifecycleStatus === "ACTIVE" ? "status-activo" : "status-cerrado"}`}
                        >
                          {item.lifecycleStatus === "ARCHIVED"
                            ? "Archivado"
                            : "Activo"}
                        </span>
                      </td>
                      <td>
                        <Link
                          className="button button-secondary"
                          href={`/casos/${item.internalCode}`}
                        >
                          Ver ficha
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={currentPage} totalItems={filtered.length} totalRecords={cases.length} itemLabel="casos" onPageChange={setPage} />
          </>
        )}
      </section>
    </>
  );
}
