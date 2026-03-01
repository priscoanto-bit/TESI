import { useMemo, useState } from "react";
import { useCreateAppointment } from "../hooks";
import { usePatientsWithPerson } from "../../patients/hooks";
import { normalizePatientWithPerson } from "../../patients/normalize";
import { useStaffWithPerson } from "../../staff/hooks";
import { useDepartments } from "../../departments/hooks";
import { useHospitals } from "../../hospitals/hooks";

function normalizeDatetimeLocal(value) {
  if (!value) return null;
  const s = String(value);
  return s.length === 16 ? `${s}:00` : s;
}

function normalizeStaffRow(row) {
  const staff = row?.staff ?? row ?? {};
  const person = row?.person ?? {};

  const fullName =
    person?.full_name ||
    `${person?.given_name ?? person?.first_name ?? ""} ${
      person?.family_name ?? person?.last_name ?? ""
    }`.trim() ||
    person?.email ||
    "-";

  return {
    id: staff.person_id ?? staff.id ?? person.id ?? null,
    fullName,
  };
}

export default function AppointmentCreateForm({ onClose, fieldNames }) {
  const create = useCreateAppointment();
  const patientsQuery = usePatientsWithPerson();
  const staffQuery = useStaffWithPerson();
  const departmentsQuery = useDepartments();
  const hospitalsQuery = useHospitals();

  const patients = useMemo(() => {
    return (patientsQuery.data ?? []).map((r) => normalizePatientWithPerson(r));
  }, [patientsQuery.data]);

  const staffList = useMemo(() => {
    return (staffQuery.data ?? []).map((r) => normalizeStaffRow(r));
  }, [staffQuery.data]);

  const hospitals = useMemo(
    () => hospitalsQuery.data ?? [],
    [hospitalsQuery.data]
  );
  const departments = useMemo(
    () => departmentsQuery.data ?? [],
    [departmentsQuery.data]
  );

  const [patientId, setPatientId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [status, setStatus] = useState("scheduled");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [hospitalId, setHospitalId] = useState("");
  const [dateKeyMode, setDateKeyMode] = useState(() =>
    fieldNames?.start === "starts_at" ? "starts_at" : "start_at"
  );

  const departmentOptions = useMemo(() => {
    if (!hospitalId) return departments;
    return departments.filter((d) => d.hospital_id === hospitalId);
  }, [departments, hospitalId]);

  async function onSubmit(e) {
    e.preventDefault();

    if (!patientId || !staffId || !startAt) {
      alert("Paziente, medico e data/ora di inizio sono obbligatori");
      return;
    }

    const payload = {
      patient_person_id: patientId,
      staff_person_id: staffId,
      status: status || null,
      reason: reason || null,
      notes: notes || null,
    };

    const startKey = dateKeyMode === "starts_at" ? "starts_at" : "start_at";
    const endKey = dateKeyMode === "starts_at" ? "ends_at" : "end_at";
    payload[startKey] = normalizeDatetimeLocal(startAt);
    payload[endKey] = endAt ? normalizeDatetimeLocal(endAt) : null;

    if (departmentId) payload.department_id = departmentId;
    if (hospitalId) payload.hospital_id = hospitalId;

    try {
      await create.mutateAsync(payload);
      onClose();
    } catch (err) {
      console.error(err);
    }
  }

  const errMsg =
    create.error?.response?.data?.detail || create.error?.message || null;

  const showManualIds =
    patientsQuery.isError ||
    staffQuery.isError ||
    patients.length === 0 ||
    staffList.length === 0;

  const showManualStructure =
    hospitalsQuery.isError ||
    departmentsQuery.isError ||
    hospitals.length === 0 ||
    departments.length === 0;

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Soggetti</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label>
            <small>Paziente</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              disabled={patientsQuery.isLoading}
            >
              <option value="">
                {patientsQuery.isLoading
                  ? "Caricamento..."
                  : "Seleziona paziente"}
              </option>
              {patients
                .filter((p) => p.id)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName || p.id}
                    {p.fiscalCode ? ` • ${p.fiscalCode}` : ""}
                  </option>
                ))}
            </select>
          </label>

          <label>
            <small>Medico / Staff</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              disabled={staffQuery.isLoading}
            >
              <option value="">
                {staffQuery.isLoading ? "Caricamento..." : "Seleziona staff"}
              </option>
              {staffList
                .filter((s) => s.id)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName || s.id}
                  </option>
                ))}
            </select>
          </label>
        </div>

        {showManualIds ? (
          <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
            <div style={{ color: "crimson" }}>
              Non riesco a caricare pazienti/staff: puoi inserire gli ID manualmente.
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <label>
                <small>patient_id</small>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  placeholder="UUID paziente"
                />
              </label>
              <label>
                <small>staff_id</small>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={staffId}
                  onChange={(e) => setStaffId(e.target.value)}
                  placeholder="UUID staff"
                />
              </label>
            </div>
          </div>
        ) : null}
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Appuntamento</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label>
            <small>Inizio</small>
            <input
              type="datetime-local"
              className="search"
              style={{ width: "100%" }}
              value={startAt}
              onChange={(e) => setStartAt(e.target.value)}
            />
          </label>
          <label>
            <small>Fine</small>
            <input
              type="datetime-local"
              className="search"
              style={{ width: "100%" }}
              value={endAt}
              onChange={(e) => setEndAt(e.target.value)}
            />
          </label>

          <label>
            <small>Stato</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="scheduled">scheduled</option>
              <option value="completed">completed</option>
              <option value="cancelled">cancelled</option>
            </select>
          </label>

          <label>
            <small>Motivo</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Es: visita di controllo"
            />
          </label>

          <label style={{ gridColumn: "1 / -1" }}>
            <small>Note</small>
            <textarea
              className="search"
              style={{ width: "100%", height: 90 }}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Struttura</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label>
            <small>Ospedale</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={hospitalId}
              onChange={(e) => {
                const nextHospitalId = e.target.value;
                setHospitalId(nextHospitalId);
                if (
                  departmentId &&
                  nextHospitalId &&
                  !departments.some(
                    (d) => d.id === departmentId && d.hospital_id === nextHospitalId
                  )
                ) {
                  setDepartmentId("");
                }
              }}
              disabled={hospitalsQuery.isLoading}
            >
              <option value="">
                {hospitalsQuery.isLoading
                  ? "Caricamento..."
                  : "Seleziona ospedale"}
              </option>
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name || h.id}
                </option>
              ))}
            </select>
          </label>

          <label>
            <small>Reparto</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              disabled={departmentsQuery.isLoading}
            >
              <option value="">
                {departmentsQuery.isLoading
                  ? "Caricamento..."
                  : "Seleziona reparto"}
              </option>
              {departmentOptions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name || d.id}
                </option>
              ))}
            </select>
          </label>
        </div>

        {showManualStructure ? (
          <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
            <div style={{ color: "crimson" }}>
              Non riesco a caricare reparti/ospedali: puoi inserire gli ID manualmente.
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <label>
                <small>hospital_id</small>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={hospitalId}
                  onChange={(e) => setHospitalId(e.target.value)}
                  placeholder="UUID ospedale (opzionale)"
                />
              </label>
              <label>
                <small>department_id</small>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  placeholder="UUID reparto (opzionale)"
                />
              </label>
            </div>
          </div>
        ) : null}
      </div>

      <details className="card" style={{ padding: 12 }}>
        <summary style={{ cursor: "pointer", color: "var(--muted)" }}>
          Campi avanzati
        </summary>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
            marginTop: 10,
          }}
        >
          <label>
            <small>Chiavi date</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={dateKeyMode}
              onChange={(e) => setDateKeyMode(e.target.value)}
            >
              <option value="start_at">start_at / end_at</option>
              <option value="starts_at">starts_at / ends_at</option>
            </select>
          </label>
        </div>
      </details>

      {errMsg ? <div style={{ color: "crimson" }}>{String(errMsg)}</div> : null}

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button
          type="button"
          onClick={onClose}
          className="pill"
          style={{ cursor: "pointer" }}
        >
          Annulla
        </button>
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
          disabled={create.isPending}
        >
          {create.isPending ? "Salvataggio..." : "Crea appuntamento"}
        </button>
      </div>
    </form>
  );
}
