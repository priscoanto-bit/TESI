import { useMemo, useState } from "react";
import {
  useCreateDepartment,
  useDeleteDepartment,
  useDepartments,
  useUpdateDepartment,
} from "../hooks";
import { useHospitals } from "../../hospitals/hooks";

function formatHospitalName(hospitalId, hospitalsById) {
  if (!hospitalId) return "-";
  const hospital = hospitalsById.get(hospitalId);
  return hospital?.name || hospitalId;
}

function DepartmentForm({
  initialDepartment,
  hospitals,
  onSubmit,
  isPending,
  submitLabel,
}) {
  const [name, setName] = useState(() => initialDepartment?.name ?? "");
  const [hospitalId, setHospitalId] = useState(
    () => initialDepartment?.hospital_id ?? ""
  );
  const [manualHospitalId, setManualHospitalId] = useState("");

  const showManualId = hospitals.length === 0;

  function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim()) {
      alert("Il nome dipartimento è obbligatorio");
      return;
    }

    const finalHospitalId = showManualId ? manualHospitalId : hospitalId;

    if (!finalHospitalId) {
      alert("Seleziona un ospedale");
      return;
    }

    const payload = {
      name: name.trim(),
      hospital_id: finalHospitalId,
    };

    onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Dati dipartimento</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label style={{ gridColumn: "1 / -1" }}>
            <small>Nome</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>

          {showManualId ? (
            <label style={{ gridColumn: "1 / -1" }}>
              <small>hospital_id</small>
              <input
                className="search"
                style={{ width: "100%" }}
                value={manualHospitalId}
                onChange={(event) => setManualHospitalId(event.target.value)}
                placeholder="UUID ospedale"
              />
            </label>
          ) : (
            <label style={{ gridColumn: "1 / -1" }}>
              <small>Ospedale</small>
              <select
                className="search"
                style={{ width: "100%" }}
                value={hospitalId}
                onChange={(event) => setHospitalId(event.target.value)}
              >
                <option value="">Seleziona ospedale</option>
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name || h.id}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button
          type="submit"
          className="pill"
          style={{
            cursor: "pointer",
            borderColor: "rgba(37,99,235,.35)",
            color: "var(--accent)",
            fontWeight: 800,
            background: "#fff",
          }}
          disabled={isPending}
        >
          {isPending ? "Salvataggio..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

export function DepartmentsManage() {
  const { data, isLoading, error } = useDepartments();
  const hospitalsQuery = useHospitals();
  const create = useCreateDepartment();
  const update = useUpdateDepartment();
  const del = useDeleteDepartment();

  const [selectedId, setSelectedId] = useState(null);
  const [confirmName, setConfirmName] = useState("");
  const [filterHospitalId, setFilterHospitalId] = useState("");

  const rows = useMemo(() => data ?? [], [data]);
  const hospitals = useMemo(() => hospitalsQuery.data ?? [], [hospitalsQuery.data]);
  const hospitalsById = useMemo(() => {
    const map = new Map();
    hospitals.forEach((h) => {
      if (h?.id) map.set(h.id, h);
    });
    return map;
  }, [hospitals]);

  const filteredRows = useMemo(() => {
    if (!filterHospitalId) return rows;
    return rows.filter((d) => d.hospital_id === filterHospitalId);
  }, [rows, filterHospitalId]);

  const selected = rows.find((d) => d.id === selectedId) ?? null;

  function resetSelection() {
    setSelectedId(null);
    setConfirmName("");
  }

  async function handleCreate(payload) {
    try {
      await create.mutateAsync(payload);
      resetSelection();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleUpdate(payload) {
    if (!selected?.id) return;
    try {
      await update.mutateAsync({ departmentId: selected.id, payload });
      resetSelection();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDelete() {
    if (!selected?.id) return;
    try {
      await del.mutateAsync({ departmentId: selected.id });
      resetSelection();
    } catch (err) {
      console.error(err);
    }
  }

  const deleteEnabled =
    selected &&
    confirmName.trim().toLowerCase() === (selected.name ?? "").toLowerCase();

  if (isLoading) return <div style={{ padding: 16 }}>Caricamento...</div>;

  if (error) {
    const msg =
      error?.response?.data?.detail || error?.message || "Errore nel caricamento";
    return <div style={{ padding: 16, color: "crimson" }}>{msg}</div>;
  }

  return (
    <div style={{ padding: 16 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <h2 style={{ margin: 0 }}>Departments — Gestione controllata</h2>
        <button
          className="pill"
          style={{
            cursor: "pointer",
            borderColor: "rgba(37,99,235,.35)",
            color: "var(--accent)",
            fontWeight: 800,
            background: "#fff",
          }}
          onClick={resetSelection}
        >
          + Nuovo dipartimento
        </button>
      </div>

      <div style={{ height: 12 }} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 1fr",
          gap: 16,
          alignItems: "start",
        }}
      >
        <div className="card" style={{ padding: 12 }}>
          <div className="cardTitle">Elenco dipartimenti</div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
            <label style={{ minWidth: 200 }}>
              <small>Filtro ospedale</small>
              <select
                className="search"
                style={{ width: "100%" }}
                value={filterHospitalId}
                onChange={(event) => setFilterHospitalId(event.target.value)}
              >
                <option value="">Tutti</option>
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name || h.id}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Ospedale</th>
                <th>Creato il</th>
                <th style={{ width: 90 }}>Seleziona</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((d, idx) => (
                <tr
                  key={d.id ?? idx}
                  style={{
                    background:
                      d.id && d.id === selectedId ? "rgba(37,99,235,.05)" : "",
                  }}
                >
                  <td style={{ fontWeight: 700 }}>{d.name ?? "-"}</td>
                  <td>{formatHospitalName(d.hospital_id, hospitalsById)}</td>
                  <td>{d.created_at ?? "-"}</td>
                  <td>
                    <button
                      className="pill"
                      style={{
                        cursor: "pointer",
                        padding: "6px 10px",
                        lineHeight: 1,
                        color: "var(--accent)",
                        borderColor: "rgba(37,99,235,.25)",
                        background: "#fff",
                      }}
                      onClick={() => {
                        setSelectedId(d.id ?? null);
                        setConfirmName("");
                      }}
                      disabled={!d.id}
                    >
                      Modifica
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <DepartmentForm
            key={selected?.id ?? "new-department"}
            initialDepartment={selected}
            hospitals={hospitals}
            onSubmit={selected ? handleUpdate : handleCreate}
            isPending={selected ? update.isPending : create.isPending}
            submitLabel={selected ? "Salva modifiche" : "Crea dipartimento"}
          />

          {selected ? (
            <div className="card" style={{ padding: 12, marginTop: 12 }}>
              <div className="cardTitle">Eliminazione controllata</div>
              <div style={{ display: "grid", gap: 10 }}>
                <div style={{ color: "var(--muted)" }}>
                  Per eliminare, digita il nome dipartimento esatto:
                </div>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={confirmName}
                  onChange={(event) => setConfirmName(event.target.value)}
                  placeholder={selected?.name ?? ""}
                />
                <button
                  className="pill"
                  style={{
                    cursor: deleteEnabled ? "pointer" : "not-allowed",
                    borderColor: "rgba(220,38,38,.35)",
                    color: "var(--bad)",
                    fontWeight: 800,
                    background: "#fff",
                  }}
                  onClick={() => {
                    if (!deleteEnabled) return;
                    const ok = window.confirm(
                      `Confermi eliminazione di ${selected?.name ?? "dipartimento"}?`
                    );
                    if (!ok) return;
                    handleDelete();
                  }}
                  disabled={!deleteEnabled || del.isPending}
                >
                  {del.isPending ? "Eliminazione..." : "Elimina dipartimento"}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
