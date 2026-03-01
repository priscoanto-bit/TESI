import { useMemo, useState } from "react";
import { useDepartments } from "../hooks";
import { useHospitals } from "../../hospitals/hooks";
import Modal from "../../../components/Modal";

function formatHospitalName(hospitalId, hospitalsById) {
  if (!hospitalId) return "-";
  const hospital = hospitalsById.get(hospitalId);
  return hospital?.name || hospitalId;
}

function DepartmentDetails({ department, hospitalsById }) {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 900, marginBottom: 8 }}>Dipartimento</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div>
            <small>Nome</small>
            <div style={{ fontWeight: 700 }}>{department.name || "-"}</div>
          </div>
          <div>
            <small>Ospedale</small>
            <div>
              {formatHospitalName(department.hospital_id, hospitalsById)}
            </div>
          </div>
          <div>
            <small>Creato il</small>
            <div>{department.created_at || "-"}</div>
          </div>
        </div>
      </div>

      <details>
        <summary style={{ cursor: "pointer", color: "var(--muted)" }}>
          Raw JSON
        </summary>
        <pre style={{ marginTop: 8, fontSize: 12, overflow: "auto" }}>
          {JSON.stringify(department, null, 2)}
        </pre>
      </details>
    </div>
  );
}

export function DepartmentsList() {
  const { data, isLoading, error } = useDepartments();
  const hospitalsQuery = useHospitals();
  const [selected, setSelected] = useState(null);
  const [filterHospitalId, setFilterHospitalId] = useState("");

  const rows = useMemo(() => data ?? [], [data]);
  const hospitals = useMemo(() => hospitalsQuery.data ?? [], [hospitalsQuery.data]);
  const hospitalsById = useMemo(() => {
    const map = new Map();
    (hospitalsQuery.data ?? []).forEach((h) => {
      if (h?.id) map.set(h.id, h);
    });
    return map;
  }, [hospitalsQuery.data]);

  const filteredRows = useMemo(() => {
    if (!filterHospitalId) return rows;
    return rows.filter((d) => d.hospital_id === filterHospitalId);
  }, [rows, filterHospitalId]);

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
        <h2 style={{ margin: 0 }}>Departments</h2>
        <div className="pill">Vista sola lettura</div>
      </div>

      <div style={{ height: 12 }} />

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
        <label style={{ minWidth: 220 }}>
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
            <th style={{ width: 90 }}>Dettagli</th>
          </tr>
        </thead>
        <tbody>
          {filteredRows.map((d, idx) => (
            <tr key={d.id ?? idx}>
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
                  title="Mostra dettagli"
                  onClick={() => setSelected(d)}
                >
                  Dettagli
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selected ? (
        <Modal
          title={`Dettagli dipartimento — ${selected.name || ""}`}
          onClose={() => setSelected(null)}
        >
          <DepartmentDetails
            department={selected}
            hospitalsById={hospitalsById}
          />
        </Modal>
      ) : null}
    </div>
  );
}
