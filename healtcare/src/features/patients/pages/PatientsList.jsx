import { useMemo, useState } from "react";
import { usePatientsWithPerson } from "../hooks";
import { normalizePatientWithPerson } from "../normalize";
import { useHospitals } from "../../hospitals/hooks";
import { usePersonHospitals } from "../../personHospital/hooks";
import {
  buildPersonHospitalIndex,
  formatHospitalNames,
  getHospitalIdsForPerson,
} from "../../personHospital/utils";
import Modal from "../../../components/Modal";
import PatientCreateForm from "../components/PatientCreateForm";
import PatientEditForm from "../components/PatientEditForm";


function PatientDetails({ p }) {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 900, marginBottom: 8 }}>Anagrafica</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div><small>Nome</small><div style={{ fontWeight: 700 }}>{p.fullName || "-"}</div></div>
          <div><small>Codice fiscale</small><div style={{ fontFamily: "monospace" }}>{p.fiscalCode || "-"}</div></div>
          <div><small>Telefono</small><div>{p.phone || "-"}</div></div>
          <div><small>Ospedale</small><div>{p.hospitalLabel || "-"}</div></div>
          <div><small>Data nascita</small><div>{p.birthDate || "-"}</div></div>
          <div><small>Genere</small><div>{p.gender || "-"}</div></div>
          <div><small>Accettazione</small><div>{p.acceptedDate || "-"}</div></div>
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 900, marginBottom: 8 }}>Dati clinici</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div>
            <small>Allergie</small>
            <div>{p.allergies?.length ? p.allergies.join(", ") : "-"}</div>
          </div>
          <div>
            <small>Prescrizioni</small>
            <div>{p.prescriptions?.length ? p.prescriptions.join(", ") : "-"}</div>
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <small>Storia clinica</small>
            <div>{p.sicknessHistory || "-"}</div>
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <small>Richieste speciali</small>
            <div>{p.specialReqs || "-"}</div>
          </div>
        </div>
      </div>

      {/* opzionale: raw JSON */}
      <details>
        <summary style={{ cursor: "pointer", color: "var(--muted)" }}>Raw JSON</summary>
        <pre style={{ marginTop: 8, fontSize: 12, overflow: "auto" }}>
          {JSON.stringify({ person: p.rawPerson, patient: p.rawPatient }, null, 2)}
        </pre>
      </details>
    </div>
  );
}

export function PatientsList() {
  const { data, isLoading, error } = usePatientsWithPerson();
  const hospitalsQuery = useHospitals();
  const personHospitalsQuery = usePersonHospitals();
  const [open, setOpen] = useState(false);
  const [selectedEdit, setSelectedEdit] = useState(null);


  // modal dettagli
  const [selected, setSelected] = useState(null);
  const [filterHospitalId, setFilterHospitalId] = useState("");

  const hospitalsById = useMemo(() => {
    const map = new Map();
    (hospitalsQuery.data ?? []).forEach((h) => {
      if (h?.id) map.set(h.id, h);
    });
    return map;
  }, [hospitalsQuery.data]);

  const personHospitalsIndex = useMemo(
    () => buildPersonHospitalIndex(personHospitalsQuery.data),
    [personHospitalsQuery.data]
  );

  const rows = useMemo(() => {
    return (data ?? []).map((r) => {
      const patient = normalizePatientWithPerson(r);
      const hospitalIds = getHospitalIdsForPerson(
        personHospitalsIndex.personToHospitals,
        patient.personId ?? patient.id
      );
      const hospitalLabel = formatHospitalNames(hospitalIds, hospitalsById);
      return {
        ...patient,
        hospitalIds,
        hospitalLabel,
      };
    });
  }, [data, hospitalsById, personHospitalsIndex]);

  const hospitals = useMemo(
    () => hospitalsQuery.data ?? [],
    [hospitalsQuery.data]
  );

  const filteredRows = useMemo(() => {
    if (!filterHospitalId) return rows;
    return rows.filter((p) => p.hospitalIds?.includes(filterHospitalId));
  }, [rows, filterHospitalId]);

  if (isLoading) return <div style={{ padding: 16 }}>Caricamento...</div>;

  if (error) {
    const msg =
      error?.response?.data?.detail ||
      error?.message ||
      "Errore nel caricamento";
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
        <h2 style={{ margin: 0 }}>Patients (with person)</h2>

        <button
          onClick={() => setOpen(true)}
          className="pill"
          style={{
            cursor: "pointer",
            borderColor: "rgba(37,99,235,.35)",
            color: "var(--accent)",
            fontWeight: 800,
            background: "#fff",
          }}
        >
          + Nuovo paziente
        </button>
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
            <th>Codice fiscale</th>
            <th>Telefono</th>
            <th>Ospedale</th>
            <th>Nascita</th>
            <th>Genere</th>
            <th>Accettazione</th>
            <th>Allergie</th>
            <th>Prescrizioni</th>
            <th style={{ width: 70 }}>Dettagli</th>
            <th style={{ width: 70 }}>Modifica</th>
          </tr>
        </thead>

        <tbody>
          {filteredRows.map((p, idx) => (
            <tr key={p.id ?? idx}>
              <td style={{ fontWeight: 700 }}>{p.fullName || "-"}</td>
              <td style={{ fontFamily: "monospace", fontSize: 13 }}>{p.fiscalCode ?? "-"}</td>
              <td>{p.phone ?? "-"}</td>
              <td>{p.hospitalLabel || "-"}</td>
              <td>{p.birthDate ?? "-"}</td>
              <td>{p.gender ?? "-"}</td>
              <td>{p.acceptedDate ?? "-"}</td>
              <td>{p.allergies?.length ? p.allergies.join(", ") : "-"}</td>
              <td>{p.prescriptions?.length ? p.prescriptions.join(", ") : "-"}</td>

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
                  onClick={() => setSelected(p)}
                >
                  🔎
                </button>
              </td>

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
                  title="Modifica paziente"
                  onClick={() => setSelectedEdit(p)}
                >
                  ✏️
                </button>
              </td>

            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal create */}
      {open ? (
        <Modal title="Nuovo paziente" onClose={() => setOpen(false)}>
          <PatientCreateForm onClose={() => setOpen(false)} />
        </Modal>
      ) : null}

      {/* Modal dettagli */}
      {selected ? (
        <Modal
          title={`Dettagli paziente — ${selected.fullName || ""}`}
          onClose={() => setSelected(null)}
        >
          <PatientDetails p={selected} />
        </Modal>
      ) : null}

      {selectedEdit ? (
        <Modal
          title={`Modifica paziente — ${selectedEdit.fullName || ""}`}
          onClose={() => setSelectedEdit(null)}
        >
          <PatientEditForm
            key={selectedEdit.id ?? selectedEdit.fullName ?? "edit-patient"}
            patient={selectedEdit}
            onClose={() => setSelectedEdit(null)}
          />
        </Modal>
      ) : null}

    </div>
  );
}
