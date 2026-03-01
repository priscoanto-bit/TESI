import { useMemo, useState } from "react";
import { useHospitals } from "../hooks";
import Modal from "../../../components/Modal";

function formatAddress(address) {
  if (!address) return "-";
  if (typeof address === "string") return address;

  const line1 =
    address.line1 || address.street || address.address_line1 || "";
  const line2 =
    address.line2 || address.address_line2 || address.line_2 || "";
  const city = address.city || "";
  const province = address.province || address.state || "";
  const postal =
    address.postal_code || address.postalCode || address.zip || address.cap || "";
  const country = address.country || "";

  const parts = [line1, line2, city, province, postal, country]
    .map((s) => String(s).trim())
    .filter(Boolean);

  return parts.length ? parts.join(", ") : "-";
}

function HospitalDetails({ hospital }) {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 900, marginBottom: 8 }}>Ospedale</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div>
            <small>Nome</small>
            <div style={{ fontWeight: 700 }}>{hospital.name || "-"}</div>
          </div>
          <div>
            <small>Telefono</small>
            <div>{hospital.phone || "-"}</div>
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <small>Indirizzo</small>
            <div>{formatAddress(hospital.address)}</div>
          </div>
        </div>
      </div>

      <details>
        <summary style={{ cursor: "pointer", color: "var(--muted)" }}>
          Raw JSON
        </summary>
        <pre style={{ marginTop: 8, fontSize: 12, overflow: "auto" }}>
          {JSON.stringify(hospital, null, 2)}
        </pre>
      </details>
    </div>
  );
}

export function HospitalsList() {
  const { data, isLoading, error } = useHospitals();
  const [selected, setSelected] = useState(null);

  const rows = useMemo(() => data ?? [], [data]);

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
        <h2 style={{ margin: 0 }}>Hospitals</h2>
        <div className="pill">Vista sola lettura</div>
      </div>

      <div style={{ height: 12 }} />

      <table className="table">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Telefono</th>
            <th>Indirizzo</th>
            <th style={{ width: 90 }}>Dettagli</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((h, idx) => (
            <tr key={h.id ?? idx}>
              <td style={{ fontWeight: 700 }}>{h.name ?? "-"}</td>
              <td>{h.phone ?? "-"}</td>
              <td>{formatAddress(h.address)}</td>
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
                  onClick={() => setSelected(h)}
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
          title={`Dettagli ospedale — ${selected.name || ""}`}
          onClose={() => setSelected(null)}
        >
          <HospitalDetails hospital={selected} />
        </Modal>
      ) : null}
    </div>
  );
}
