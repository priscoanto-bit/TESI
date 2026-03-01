import { useMemo, useState } from "react";
import { useAppointmentsWithDetails, useDeleteAppointment } from "../hooks";
import { normalizeAppointmentWithDetails } from "../normalize";
import { useHospitals } from "../../hospitals/hooks";
import { usePersonHospitals } from "../../personHospital/hooks";
import {
  buildPersonHospitalIndex,
  formatHospitalNames,
  getHospitalIdsForPerson,
  mergeHospitalIds,
} from "../../personHospital/utils";
import Modal from "../../../components/Modal";
import AppointmentCreateForm from "../components/AppointmentCreateForm";
import AppointmentEditForm from "../components/AppointmentEditForm";

function AppointmentDetails({ a }) {
  const statusClass =
    a.status === "completed" ? "good" : a.status === "cancelled" ? "bad" : "warn";

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 900, marginBottom: 8 }}>Appuntamento</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div>
            <small>Inizio</small>
            <div style={{ fontWeight: 700 }}>{a.startAt || "-"}</div>
          </div>
          <div>
            <small>Fine</small>
            <div style={{ fontWeight: 700 }}>{a.endAt || "-"}</div>
          </div>
          <div>
            <small>Stato</small>
            <div>
              <span className={`badge ${statusClass}`}>{a.status || "-"}</span>
            </div>
          </div>
          <div>
            <small>Motivo</small>
            <div>{a.reason || "-"}</div>
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <small>Note</small>
            <div>{a.notes || "-"}</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 900, marginBottom: 8 }}>Soggetti</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div>
            <small>Paziente</small>
            <div style={{ fontWeight: 700 }}>{a.patientName || "-"}</div>
          </div>
          <div>
            <small>Telefono</small>
            <div>{a.patientPhone || "-"}</div>
          </div>
          <div>
            <small>Medico / Staff</small>
            <div style={{ fontWeight: 700 }}>{a.staffName || "-"}</div>
          </div>
          <div>
            <small>Reparto</small>
            <div>{a.departmentName || "-"}</div>
          </div>
          <div>
            <small>Ospedale</small>
            <div>{a.hospitalLabel || a.hospitalName || "-"}</div>
          </div>
        </div>
      </div>

      <details>
        <summary style={{ cursor: "pointer", color: "var(--muted)" }}>
          Raw JSON
        </summary>
        <pre style={{ marginTop: 8, fontSize: 12, overflow: "auto" }}>
          {JSON.stringify(
            {
              appointment: a.rawAppointment,
              patient: a.rawPatient,
              staff: a.rawStaff,
              department: a.rawDepartment,
              hospital: a.rawHospital,
            },
            null,
            2
          )}
        </pre>
      </details>
    </div>
  );
}

export function AppointmentsList() {
  const { data, isLoading, error } = useAppointmentsWithDetails();
  const del = useDeleteAppointment();
  const hospitalsQuery = useHospitals();
  const personHospitalsQuery = usePersonHospitals();

  const [openCreate, setOpenCreate] = useState(false);
  const [selected, setSelected] = useState(null);
  const [selectedEdit, setSelectedEdit] = useState(null);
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
      const appt = normalizeAppointmentWithDetails(r);
      const patientHospitals = getHospitalIdsForPerson(
        personHospitalsIndex.personToHospitals,
        appt.patientId
      );
      const staffHospitals = getHospitalIdsForPerson(
        personHospitalsIndex.personToHospitals,
        appt.staffId
      );
      const hospitalIds = mergeHospitalIds(
        appt.hospitalId,
        patientHospitals,
        staffHospitals
      );
      const hospitalLabel =
        formatHospitalNames(hospitalIds, hospitalsById) ||
        appt.hospitalName ||
        appt.hospitalId ||
        "";
      return {
        ...appt,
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
    return rows.filter((a) => a.hospitalIds?.includes(filterHospitalId));
  }, [rows, filterHospitalId]);

  const fieldNames = useMemo(() => {
    const sample = data?.[0]?.appointment ?? data?.[0] ?? {};
    const start =
      sample?.start_at !== undefined
        ? "start_at"
        : sample?.starts_at !== undefined
        ? "starts_at"
        : "start_at";
    const end =
      sample?.end_at !== undefined
        ? "end_at"
        : sample?.ends_at !== undefined
        ? "ends_at"
        : "end_at";
    return { start, end };
  }, [data]);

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
        <h2 style={{ margin: 0 }}>Appointments (with details)</h2>

        <button
          onClick={() => setOpenCreate(true)}
          className="pill"
          style={{
            cursor: "pointer",
            borderColor: "rgba(37,99,235,.35)",
            color: "var(--accent)",
            fontWeight: 800,
            background: "#fff",
          }}
        >
          + Nuovo appuntamento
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
            <th>Inizio</th>
            <th>Fine</th>
            <th>Paziente</th>
            <th>Telefono</th>
            <th>Medico</th>
            <th>Reparto</th>
            <th>Ospedale</th>
            <th>Stato</th>
            <th style={{ width: 90 }}>Dettagli</th>
            <th style={{ width: 90 }}>Modifica</th>
            <th style={{ width: 90 }}>Elimina</th>
          </tr>
        </thead>

        <tbody>
          {filteredRows.map((a, idx) => {
            const badgeClass =
              a.status === "completed"
                ? "good"
                : a.status === "cancelled"
                ? "bad"
                : "warn";

            return (
              <tr key={a.id ?? idx}>
                <td>{a.startAt ?? "-"}</td>
                <td>{a.endAt ?? "-"}</td>
                <td style={{ fontWeight: 700 }}>{a.patientName}</td>
                <td>{a.patientPhone ?? "-"}</td>
                <td>{a.staffName}</td>
                <td>{a.departmentName ?? "-"}</td>
                <td>{a.hospitalLabel || a.hospitalName || "-"}</td>
                <td>
                  <span className={`badge ${badgeClass}`}>
                    {a.status ?? "-"}
                  </span>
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
                    title="Mostra dettagli"
                    onClick={() => setSelected(a)}
                  >
                    Dettagli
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
                    title="Modifica appuntamento"
                    onClick={() => setSelectedEdit(a)}
                    disabled={!a.id}
                  >
                    Modifica
                  </button>
                </td>

                <td>
                  <button
                    className="pill"
                    style={{
                      cursor: "pointer",
                      padding: "6px 10px",
                      lineHeight: 1,
                      color: "var(--bad)",
                      borderColor: "rgba(220,38,38,.25)",
                      background: "#fff",
                    }}
                    title="Elimina appuntamento"
                    onClick={async () => {
                      if (!a.id) return;
                      const ok = window.confirm(
                        `Eliminare l'appuntamento di ${a.patientName || "questo paziente"}?`
                      );
                      if (!ok) return;
                      try {
                        await del.mutateAsync({ appointmentId: a.id });
                      } catch (err) {
                        console.error(err);
                      }
                    }}
                    disabled={!a.id || del.isPending}
                  >
                    Elimina
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {openCreate ? (
        <Modal title="Nuovo appuntamento" onClose={() => setOpenCreate(false)}>
          <AppointmentCreateForm
            onClose={() => setOpenCreate(false)}
            fieldNames={fieldNames}
          />
        </Modal>
      ) : null}

      {selected ? (
        <Modal
          title={`Dettagli appuntamento — ${selected.patientName || ""}`}
          onClose={() => setSelected(null)}
        >
          <AppointmentDetails a={selected} />
        </Modal>
      ) : null}

      {selectedEdit ? (
        <Modal
          title={`Modifica appuntamento — ${selectedEdit.patientName || ""}`}
          onClose={() => setSelectedEdit(null)}
        >
          <AppointmentEditForm
            key={selectedEdit.id ?? selectedEdit.startAt ?? "edit-appointment"}
            appointment={selectedEdit}
            onClose={() => setSelectedEdit(null)}
            fieldNames={fieldNames}
          />
        </Modal>
      ) : null}
    </div>
  );
}
