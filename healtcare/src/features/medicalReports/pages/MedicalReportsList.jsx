import { useEffect, useMemo, useState } from "react";
import Modal from "../../../components/Modal";
import {
  useAnnulMedicalReport,
  useCreateMedicalReport,
  useMedicalReport,
  useMedicalReportsList,
  useRectifyMedicalReport,
  useSignMedicalReport,
  useUpdateMedicalReport,
} from "../hooks";
import { normalizeMedicalReport } from "../normalize";
import { useAppointmentsWithDetails } from "../../appointments/hooks";
import { normalizeAppointmentWithDetails } from "../../appointments/normalize";
import { usePatientsWithPerson } from "../../patients/hooks";
import { normalizePatientWithPerson } from "../../patients/normalize";
import { useStaffWithPerson } from "../../staff/hooks";
import { normalizeStaffWithPerson } from "../../staff/normalize";
import { useHospitals } from "../../hospitals/hooks";
import { useDepartments } from "../../departments/hooks";
import { usePersonHospitals } from "../../personHospital/hooks";
import { buildPersonHospitalIndex, getHospitalIdsForPerson } from "../../personHospital/utils";

function extractList(data) {
  if (Array.isArray(data)) return data;
  if (!data) return [];
  return data.items ?? data.results ?? data.data ?? data.rows ?? [];
}

function formatValue(value) {
  if (value === null || value === undefined || value === "") return "-";
  return String(value);
}

function toDatetimeLocal(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
    d.getDate()
  )}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function normalizeDatetimeLocal(value) {
  if (!value) return null;
  const s = String(value);
  return s.length === 16 ? `${s}:00` : s;
}

function StatusBadge({ status }) {
  const value = status ?? "draft";
  const lc = String(value).toLowerCase();
  const cls =
    lc === "signed"
      ? "good"
      : lc === "annulled" || lc === "canceled" || lc === "cancelled"
      ? "bad"
      : "warn";
  return <span className={`badge ${cls}`}>{value}</span>;
}

function buildHospitalsMap(hospitals) {
  const map = new Map();
  (hospitals ?? []).forEach((h) => {
    if (h?.id) map.set(h.id, h);
  });
  return map;
}

function buildAppointmentsMap(appointments) {
  const map = new Map();
  (appointments ?? []).forEach((a) => {
    if (a?.id) map.set(a.id, a);
  });
  return map;
}

function MedicalReportEditForm({ report, onClose }) {
  const update = useUpdateMedicalReport();
  const patientsQuery = usePatientsWithPerson();
  const staffQuery = useStaffWithPerson();
  const appointmentsQuery = useAppointmentsWithDetails();
  const hospitalsQuery = useHospitals();
  const departmentsQuery = useDepartments();
  const personHospitalsQuery = usePersonHospitals();

  const [patientPersonId, setPatientPersonId] = useState(
    () => report.patientPersonId ?? ""
  );
  const [authorStaffPersonId, setAuthorStaffPersonId] = useState(
    () => report.authorStaffPersonId ?? ""
  );
  const [appointmentId, setAppointmentId] = useState(
    () => report.appointmentId ?? ""
  );
  const [hospitalId, setHospitalId] = useState(() => report.hospitalId ?? "");
  const [departmentId, setDepartmentId] = useState(
    () => report.departmentId ?? ""
  );
  const [reportType, setReportType] = useState(() => report.reportType ?? "");
  const [title, setTitle] = useState(() => report.title ?? "");
  const [protocolNumber, setProtocolNumber] = useState(
    () => report.protocolNumber ?? ""
  );
  const [performedAt, setPerformedAt] = useState(() =>
    toDatetimeLocal(report.performedAt)
  );
  const [clinicalQuestion, setClinicalQuestion] = useState(
    () => report.clinicalQuestion ?? ""
  );
  const [findingsText, setFindingsText] = useState(
    () => report.findingsText ?? ""
  );
  const [conclusionText, setConclusionText] = useState(
    () => report.conclusionText ?? ""
  );
  const [replacesReportId, setReplacesReportId] = useState(
    () => report.replacesReportId ?? ""
  );

  const patients = useMemo(
    () => (patientsQuery.data ?? []).map((row) => normalizePatientWithPerson(row)),
    [patientsQuery.data]
  );
  const staffList = useMemo(
    () => (staffQuery.data ?? []).map((row) => normalizeStaffWithPerson(row)),
    [staffQuery.data]
  );
  const appointments = useMemo(
    () =>
      (appointmentsQuery.data ?? []).map((row) =>
        normalizeAppointmentWithDetails(row)
      ),
    [appointmentsQuery.data]
  );
  const hospitals = useMemo(
    () => hospitalsQuery.data ?? [],
    [hospitalsQuery.data]
  );
  const departments = useMemo(
    () => departmentsQuery.data ?? [],
    [departmentsQuery.data]
  );

  const appointmentsById = useMemo(
    () => buildAppointmentsMap(appointments),
    [appointments]
  );
  const hospitalsById = useMemo(() => buildHospitalsMap(hospitals), [hospitals]);

  const personHospitalsIndex = useMemo(
    () => buildPersonHospitalIndex(personHospitalsQuery.data),
    [personHospitalsQuery.data]
  );

  const departmentOptions = useMemo(() => {
    if (!hospitalId) return departments;
    return departments.filter((d) => d.hospital_id === hospitalId);
  }, [departments, hospitalId]);

  const showManualRelations =
    patientsQuery.isError ||
    staffQuery.isError ||
    appointmentsQuery.isError ||
    hospitalsQuery.isError ||
    departmentsQuery.isError ||
    patients.length === 0 ||
    staffList.length === 0 ||
    hospitals.length === 0 ||
    departments.length === 0;

  useEffect(() => {
    if (!appointmentId) return;
    const appt = appointmentsById.get(appointmentId);
    if (!appt) return;
    if (!patientPersonId && appt.patientId) setPatientPersonId(appt.patientId);
    if (!authorStaffPersonId && appt.staffId) setAuthorStaffPersonId(appt.staffId);
    if (!hospitalId && appt.hospitalId) setHospitalId(appt.hospitalId);
    if (!departmentId && appt.departmentId) setDepartmentId(appt.departmentId);
  }, [
    appointmentId,
    appointmentsById,
    patientPersonId,
    authorStaffPersonId,
    hospitalId,
    departmentId,
  ]);

  useEffect(() => {
    if (hospitalId) return;
    if (patientPersonId) {
      const ids = getHospitalIdsForPerson(
        personHospitalsIndex.personToHospitals,
        patientPersonId
      );
      if (ids[0]) setHospitalId(ids[0]);
    }
  }, [patientPersonId, hospitalId, personHospitalsIndex]);

  useEffect(() => {
    if (hospitalId) return;
    if (authorStaffPersonId) {
      const ids = getHospitalIdsForPerson(
        personHospitalsIndex.personToHospitals,
        authorStaffPersonId
      );
      if (ids[0]) setHospitalId(ids[0]);
    }
  }, [authorStaffPersonId, hospitalId, personHospitalsIndex]);

  async function onSubmit(event) {
    event.preventDefault();
    if (!report.id) {
      alert("ID referto mancante");
      return;
    }

    const payload = {
      patient_person_id: patientPersonId || null,
      author_staff_person_id: authorStaffPersonId || null,
      appointment_id: appointmentId || null,
      hospital_id: hospitalId || null,
      department_id: departmentId || null,
      report_type: reportType || null,
      title: title || null,
      protocol_number: protocolNumber || null,
      performed_at: performedAt ? normalizeDatetimeLocal(performedAt) : null,
      clinical_question: clinicalQuestion || null,
      findings_text: findingsText || null,
      conclusion_text: conclusionText || null,
      replaces_report_id: replacesReportId || null,
    };

    try {
      await update.mutateAsync({ reportId: report.id, payload });
      onClose();
    } catch (err) {
      console.error(err);
    }
  }

  const errMsg =
    update.error?.response?.data?.detail || update.error?.message || null;

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Identificativi</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label>
            <small>report_type</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            />
          </label>
          <label>
            <small>title</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            <small>protocol_number</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={protocolNumber}
              onChange={(e) => setProtocolNumber(e.target.value)}
            />
          </label>
          <label>
            <small>performed_at</small>
            <input
              type="datetime-local"
              className="search"
              style={{ width: "100%" }}
              value={performedAt}
              onChange={(e) => setPerformedAt(e.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Relazioni</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label>
            <small>Paziente</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={patientPersonId}
              onChange={(e) => setPatientPersonId(e.target.value)}
              disabled={patientsQuery.isLoading}
            >
              <option value="">
                {patientsQuery.isLoading ? "Caricamento..." : "Seleziona paziente"}
              </option>
              {patients.map((p) => (
                <option key={p.personId ?? p.id} value={p.personId ?? p.id}>
                  {p.fullName || p.personId || p.id}
                  {p.fiscalCode ? ` • ${p.fiscalCode}` : ""}
                </option>
              ))}
            </select>
          </label>
          <label>
            <small>Staff autore</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={authorStaffPersonId}
              onChange={(e) => setAuthorStaffPersonId(e.target.value)}
              disabled={staffQuery.isLoading}
            >
              <option value="">
                {staffQuery.isLoading ? "Caricamento..." : "Seleziona staff"}
              </option>
              {staffList.map((s) => (
                <option key={s.personId ?? s.id} value={s.personId ?? s.id}>
                  {s.fullName || s.personId || s.id}
                  {s.role ? ` • ${s.role}` : ""}
                </option>
              ))}
            </select>
          </label>
          <label style={{ gridColumn: "1 / -1" }}>
            <small>Appuntamento</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={appointmentId}
              onChange={(e) => setAppointmentId(e.target.value)}
              disabled={appointmentsQuery.isLoading}
            >
              <option value="">
                {appointmentsQuery.isLoading
                  ? "Caricamento..."
                  : "Seleziona appuntamento"}
              </option>
              {appointments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.patientName || "Paziente"} • {a.staffName || "Staff"} •{" "}
                  {formatValue(a.startAt)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <small>Ospedale</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={hospitalId}
              onChange={(e) => {
                const next = e.target.value;
                setHospitalId(next);
                if (
                  departmentId &&
                  next &&
                  !departments.some(
                    (d) => d.id === departmentId && d.hospital_id === next
                  )
                ) {
                  setDepartmentId("");
                }
              }}
              disabled={hospitalsQuery.isLoading}
            >
              <option value="">
                {hospitalsQuery.isLoading ? "Caricamento..." : "Seleziona ospedale"}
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
                  {d.hospital_id
                    ? ` • ${hospitalsById.get(d.hospital_id)?.name || d.hospital_id}`
                    : ""}
                </option>
              ))}
            </select>
          </label>
          <label>
            <small>replaces_report_id</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={replacesReportId}
              onChange={(e) => setReplacesReportId(e.target.value)}
            />
          </label>
        </div>

        {showManualRelations ? (
          <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
            <div style={{ color: "crimson" }}>
              Non riesco a caricare relazioni: puoi inserire gli ID manualmente.
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <label>
                <small>patient_person_id</small>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={patientPersonId}
                  onChange={(e) => setPatientPersonId(e.target.value)}
                />
              </label>
              <label>
                <small>author_staff_person_id</small>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={authorStaffPersonId}
                  onChange={(e) => setAuthorStaffPersonId(e.target.value)}
                />
              </label>
              <label>
                <small>appointment_id</small>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={appointmentId}
                  onChange={(e) => setAppointmentId(e.target.value)}
                />
              </label>
              <label>
                <small>hospital_id</small>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={hospitalId}
                  onChange={(e) => setHospitalId(e.target.value)}
                />
              </label>
              <label>
                <small>department_id</small>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                />
              </label>
            </div>
          </div>
        ) : null}
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Contenuto</div>
        <div style={{ display: "grid", gap: 10 }}>
          <label>
            <small>clinical_question</small>
            <textarea
              className="search"
              style={{ width: "100%", height: 70 }}
              value={clinicalQuestion}
              onChange={(e) => setClinicalQuestion(e.target.value)}
            />
          </label>
          <label>
            <small>findings_text</small>
            <textarea
              className="search"
              style={{ width: "100%", height: 90 }}
              value={findingsText}
              onChange={(e) => setFindingsText(e.target.value)}
            />
          </label>
          <label>
            <small>conclusion_text</small>
            <textarea
              className="search"
              style={{ width: "100%", height: 90 }}
              value={conclusionText}
              onChange={(e) => setConclusionText(e.target.value)}
            />
          </label>
        </div>
      </div>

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
          disabled={update.isPending}
        >
          {update.isPending ? "Salvataggio..." : "Salva modifiche"}
        </button>
      </div>
    </form>
  );
}

function MedicalReportCreateForm({ defaults, onClose, onCreated }) {
  const create = useCreateMedicalReport();
  const seed = defaults ?? {};
  const patientsQuery = usePatientsWithPerson();
  const staffQuery = useStaffWithPerson();
  const appointmentsQuery = useAppointmentsWithDetails();
  const hospitalsQuery = useHospitals();
  const departmentsQuery = useDepartments();
  const personHospitalsQuery = usePersonHospitals();

  const [patientPersonId, setPatientPersonId] = useState(
    () => seed.patientPersonId ?? ""
  );
  const [authorStaffPersonId, setAuthorStaffPersonId] = useState(
    () => seed.authorStaffPersonId ?? ""
  );
  const [appointmentId, setAppointmentId] = useState(
    () => seed.appointmentId ?? ""
  );
  const [hospitalId, setHospitalId] = useState(() => seed.hospitalId ?? "");
  const [departmentId, setDepartmentId] = useState(
    () => seed.departmentId ?? ""
  );
  const [reportType, setReportType] = useState(() => seed.reportType ?? "");
  const [title, setTitle] = useState(() => seed.title ?? "");
  const [protocolNumber, setProtocolNumber] = useState(
    () => seed.protocolNumber ?? ""
  );
  const [performedAt, setPerformedAt] = useState(() =>
    toDatetimeLocal(seed.performedAt)
  );
  const [clinicalQuestion, setClinicalQuestion] = useState(
    () => seed.clinicalQuestion ?? ""
  );
  const [findingsText, setFindingsText] = useState(
    () => seed.findingsText ?? ""
  );
  const [conclusionText, setConclusionText] = useState(
    () => seed.conclusionText ?? ""
  );
  const [replacesReportId, setReplacesReportId] = useState(
    () => seed.replacesReportId ?? ""
  );
  const [status, setStatus] = useState(() => seed.status ?? "");

  const patients = useMemo(
    () => (patientsQuery.data ?? []).map((row) => normalizePatientWithPerson(row)),
    [patientsQuery.data]
  );
  const staffList = useMemo(
    () => (staffQuery.data ?? []).map((row) => normalizeStaffWithPerson(row)),
    [staffQuery.data]
  );
  const appointments = useMemo(
    () =>
      (appointmentsQuery.data ?? []).map((row) =>
        normalizeAppointmentWithDetails(row)
      ),
    [appointmentsQuery.data]
  );
  const hospitals = useMemo(
    () => hospitalsQuery.data ?? [],
    [hospitalsQuery.data]
  );
  const departments = useMemo(
    () => departmentsQuery.data ?? [],
    [departmentsQuery.data]
  );

  const appointmentsById = useMemo(
    () => buildAppointmentsMap(appointments),
    [appointments]
  );
  const hospitalsById = useMemo(() => buildHospitalsMap(hospitals), [hospitals]);

  const personHospitalsIndex = useMemo(
    () => buildPersonHospitalIndex(personHospitalsQuery.data),
    [personHospitalsQuery.data]
  );

  const departmentOptions = useMemo(() => {
    if (!hospitalId) return departments;
    return departments.filter((d) => d.hospital_id === hospitalId);
  }, [departments, hospitalId]);

  const showManualRelations =
    patientsQuery.isError ||
    staffQuery.isError ||
    appointmentsQuery.isError ||
    hospitalsQuery.isError ||
    departmentsQuery.isError ||
    patients.length === 0 ||
    staffList.length === 0 ||
    hospitals.length === 0 ||
    departments.length === 0;

  useEffect(() => {
    if (!appointmentId) return;
    const appt = appointmentsById.get(appointmentId);
    if (!appt) return;
    if (appt.patientId) setPatientPersonId(appt.patientId);
    if (appt.staffId) setAuthorStaffPersonId(appt.staffId);
    if (appt.hospitalId) setHospitalId(appt.hospitalId);
    if (appt.departmentId) setDepartmentId(appt.departmentId);
  }, [appointmentId, appointmentsById]);

  useEffect(() => {
    if (hospitalId) return;
    if (patientPersonId) {
      const ids = getHospitalIdsForPerson(
        personHospitalsIndex.personToHospitals,
        patientPersonId
      );
      if (ids[0]) setHospitalId(ids[0]);
    }
  }, [patientPersonId, hospitalId, personHospitalsIndex]);

  useEffect(() => {
    if (hospitalId) return;
    if (authorStaffPersonId) {
      const ids = getHospitalIdsForPerson(
        personHospitalsIndex.personToHospitals,
        authorStaffPersonId
      );
      if (ids[0]) setHospitalId(ids[0]);
    }
  }, [authorStaffPersonId, hospitalId, personHospitalsIndex]);

  async function onSubmit(event) {
    event.preventDefault();

    const payload = {
      patient_person_id: patientPersonId || null,
      author_staff_person_id: authorStaffPersonId || null,
      appointment_id: appointmentId || null,
      hospital_id: hospitalId || null,
      department_id: departmentId || null,
      report_type: reportType || null,
      title: title || null,
      protocol_number: protocolNumber || null,
      performed_at: performedAt ? normalizeDatetimeLocal(performedAt) : null,
      clinical_question: clinicalQuestion || null,
      findings_text: findingsText || null,
      conclusion_text: conclusionText || null,
      replaces_report_id: replacesReportId || null,
      status: status || null,
    };

    try {
      const created = await create.mutateAsync(payload);
      const result = created ?? payload;
      if (onCreated) onCreated(result);
      onClose();
    } catch (err) {
      console.error(err);
    }
  }

  const errMsg =
    create.error?.response?.data?.detail || create.error?.message || null;

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Identificativi</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label>
            <small>report_type</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            />
          </label>
          <label>
            <small>title</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            <small>protocol_number</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={protocolNumber}
              onChange={(e) => setProtocolNumber(e.target.value)}
            />
          </label>
          <label>
            <small>performed_at</small>
            <input
              type="datetime-local"
              className="search"
              style={{ width: "100%" }}
              value={performedAt}
              onChange={(e) => setPerformedAt(e.target.value)}
            />
          </label>
          <label>
            <small>status</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              placeholder="draft, signed, annulled"
            />
          </label>
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Relazioni</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label>
            <small>Paziente</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={patientPersonId}
              onChange={(e) => setPatientPersonId(e.target.value)}
              disabled={patientsQuery.isLoading}
            >
              <option value="">
                {patientsQuery.isLoading ? "Caricamento..." : "Seleziona paziente"}
              </option>
              {patients.map((p) => (
                <option key={p.personId ?? p.id} value={p.personId ?? p.id}>
                  {p.fullName || p.personId || p.id}
                  {p.fiscalCode ? ` • ${p.fiscalCode}` : ""}
                </option>
              ))}
            </select>
          </label>
          <label>
            <small>Staff autore</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={authorStaffPersonId}
              onChange={(e) => setAuthorStaffPersonId(e.target.value)}
              disabled={staffQuery.isLoading}
            >
              <option value="">
                {staffQuery.isLoading ? "Caricamento..." : "Seleziona staff"}
              </option>
              {staffList.map((s) => (
                <option key={s.personId ?? s.id} value={s.personId ?? s.id}>
                  {s.fullName || s.personId || s.id}
                  {s.role ? ` • ${s.role}` : ""}
                </option>
              ))}
            </select>
          </label>
          <label style={{ gridColumn: "1 / -1" }}>
            <small>Appuntamento</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={appointmentId}
              onChange={(e) => setAppointmentId(e.target.value)}
              disabled={appointmentsQuery.isLoading}
            >
              <option value="">
                {appointmentsQuery.isLoading
                  ? "Caricamento..."
                  : "Seleziona appuntamento"}
              </option>
              {appointments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.patientName || "Paziente"} • {a.staffName || "Staff"} •{" "}
                  {formatValue(a.startAt)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <small>Ospedale</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={hospitalId}
              onChange={(e) => {
                const next = e.target.value;
                setHospitalId(next);
                if (
                  departmentId &&
                  next &&
                  !departments.some(
                    (d) => d.id === departmentId && d.hospital_id === next
                  )
                ) {
                  setDepartmentId("");
                }
              }}
              disabled={hospitalsQuery.isLoading}
            >
              <option value="">
                {hospitalsQuery.isLoading ? "Caricamento..." : "Seleziona ospedale"}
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
                  {d.hospital_id
                    ? ` • ${hospitalsById.get(d.hospital_id)?.name || d.hospital_id}`
                    : ""}
                </option>
              ))}
            </select>
          </label>
{/*           <label>
            <small>replaces_report_id</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={replacesReportId}
              onChange={(e) => setReplacesReportId(e.target.value)}
            />
          </label> */}
        </div>

        {showManualRelations ? (
          <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
            <div style={{ color: "crimson" }}>
              Non riesco a caricare relazioni: puoi inserire gli ID manualmente.
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <label>
                <small>patient_person_id</small>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={patientPersonId}
                  onChange={(e) => setPatientPersonId(e.target.value)}
                />
              </label>
              <label>
                <small>author_staff_person_id</small>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={authorStaffPersonId}
                  onChange={(e) => setAuthorStaffPersonId(e.target.value)}
                />
              </label>
              <label>
                <small>appointment_id</small>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={appointmentId}
                  onChange={(e) => setAppointmentId(e.target.value)}
                />
              </label>
              <label>
                <small>hospital_id</small>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={hospitalId}
                  onChange={(e) => setHospitalId(e.target.value)}
                />
              </label>
              <label>
                <small>department_id</small>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                />
              </label>
            </div>
          </div>
        ) : null}
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Contenuto</div>
        <div style={{ display: "grid", gap: 10 }}>
          <label>
            <small>clinical_question</small>
            <textarea
              className="search"
              style={{ width: "100%", height: 70 }}
              value={clinicalQuestion}
              onChange={(e) => setClinicalQuestion(e.target.value)}
            />
          </label>
          <label>
            <small>findings_text</small>
            <textarea
              className="search"
              style={{ width: "100%", height: 90 }}
              value={findingsText}
              onChange={(e) => setFindingsText(e.target.value)}
            />
          </label>
          <label>
            <small>conclusion_text</small>
            <textarea
              className="search"
              style={{ width: "100%", height: 90 }}
              value={conclusionText}
              onChange={(e) => setConclusionText(e.target.value)}
            />
          </label>
        </div>
      </div>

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
          {create.isPending ? "Creazione..." : "Crea referto"}
        </button>
      </div>
    </form>
  );
}

export function MedicalReportsList() {
  const [limit, setLimit] = useState(20);
  const [offset, setOffset] = useState(0);

  const [selectedId, setSelectedId] = useState(null);
  const [selectedEditId, setSelectedEditId] = useState(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [annulReason, setAnnulReason] = useState("");

  const listQuery = useMedicalReportsList();
  const detailQuery = useMedicalReport(selectedId, Boolean(selectedId));
  const editDetailQuery = useMedicalReport(
    selectedEditId,
    Boolean(selectedEditId)
  );
  const patientsListQuery = usePatientsWithPerson();
  const staffListQuery = useStaffWithPerson();

  const patientsList = useMemo(
    () =>
      (patientsListQuery.data ?? []).map((row) =>
        normalizePatientWithPerson(row)
      ),
    [patientsListQuery.data]
  );
  const staffList = useMemo(
    () =>
      (staffListQuery.data ?? []).map((row) => normalizeStaffWithPerson(row)),
    [staffListQuery.data]
  );

  const patientNameById = useMemo(() => {
    const map = new Map();
    patientsList.forEach((p) => {
      if (!p?.personId && !p?.id) return;
      const id = p.personId ?? p.id;
      const name = p.fullName?.trim();
      if (name) map.set(id, name);
    });
    return map;
  }, [patientsList]);

  const staffNameById = useMemo(() => {
    const map = new Map();
    staffList.forEach((s) => {
      if (!s?.personId && !s?.id) return;
      const id = s.personId ?? s.id;
      const name = s.fullName?.trim();
      if (name) map.set(id, name);
    });
    return map;
  }, [staffList]);
  const sign = useSignMedicalReport();
  const annul = useAnnulMedicalReport();
  const rectify = useRectifyMedicalReport();

  const rows = useMemo(() => {
    const list = extractList(listQuery.data);
    return list.map((row) => normalizeMedicalReport(row));
  }, [listQuery.data]);

  const numericLimit = Math.max(1, Number(limit) || 20);
  const numericOffset = Math.max(0, Number(offset) || 0);

  const pagedRows = useMemo(
    () => rows.slice(numericOffset, numericOffset + numericLimit),
    [rows, numericOffset, numericLimit]
  );

  const selectedReport = useMemo(() => {
    if (!selectedId) return null;
    if (detailQuery.data) return normalizeMedicalReport(detailQuery.data);
    return rows.find((r) => r.id === selectedId) ?? null;
  }, [selectedId, detailQuery.data, rows]);

  const selectedEditReport = useMemo(() => {
    if (!selectedEditId) return null;
    if (editDetailQuery.data) return normalizeMedicalReport(editDetailQuery.data);
    return rows.find((r) => r.id === selectedEditId) ?? null;
  }, [selectedEditId, editDetailQuery.data, rows]);


  async function handleSign(reportId) {
    try {
      await sign.mutateAsync({ reportId });
    } catch (err) {
      console.error(err);
    }
  }

  async function handleAnnul(reportId) {
    try {
      await annul.mutateAsync({
        reportId,
        payload: annulReason ? { annul_reason: annulReason } : {},
      });
      setAnnulReason("");
    } catch (err) {
      console.error(err);
    }
  }

  async function handleRectify(reportId) {
    try {
      await rectify.mutateAsync({ reportId, payload: {} });
    } catch (err) {
      console.error(err);
    }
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
        <h2 style={{ margin: 0 }}>Referti</h2>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            className="pill"
            style={{
              cursor: "pointer",
              borderColor: "rgba(37,99,235,.35)",
              color: "var(--accent)",
              fontWeight: 800,
              background: "#fff",
            }}
            onClick={() => setOpenCreate(true)}
          >
            + Nuovo referto
          </button>
          <div className="pill">Medical reports</div>
        </div>
      </div>

      <div style={{ height: 12 }} />

      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Paginazione</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
          <label>
            <small>limit</small>
            <input
              type="number"
              className="search"
              style={{ width: "100%" }}
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              min="1"
            />
          </label>
          <label>
            <small>offset</small>
            <input
              type="number"
              className="search"
              style={{ width: "100%" }}
              value={offset}
              onChange={(e) => setOffset(e.target.value)}
              min="0"
            />
          </label>
        </div>
      </div>

      <div style={{ height: 12 }} />

      {listQuery.isLoading ? (
        <div style={{ padding: 16 }}>Caricamento...</div>
      ) : listQuery.error ? (
        <div style={{ padding: 16, color: "crimson" }}>
          {listQuery.error?.response?.data?.detail ||
            listQuery.error?.message ||
            "Errore nel caricamento referti"}
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Status</th>
              <th>Performed</th>
              <th>Patient</th>
              <th>Staff</th>
              <th style={{ width: 90 }}>Dettagli</th>
              <th style={{ width: 90 }}>Modifica</th>
            </tr>
          </thead>
          <tbody>
            {pagedRows.map((r, idx) => {
              const patientName =
                (r.patientPersonId && patientNameById.get(r.patientPersonId)) ||
                r.patientPersonId ||
                "";
              const staffName =
                (r.authorStaffPersonId &&
                  staffNameById.get(r.authorStaffPersonId)) ||
                r.authorStaffPersonId ||
                "";
              return (
              <tr key={r.id ?? idx}>
                <td style={{ fontWeight: 700 }}>{formatValue(r.title)}</td>
                <td>{formatValue(r.reportType)}</td>
                <td>
                  <StatusBadge status={r.status} />
                </td>
                <td>{formatValue(r.performedAt)}</td>
                <td>{formatValue(patientName)}</td>
                <td>{formatValue(staffName)}</td>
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
                    onClick={() => setSelectedId(r.id ?? null)}
                    disabled={!r.id}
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
                    onClick={() => setSelectedEditId(r.id ?? null)}
                    disabled={!r.id}
                  >
                    Modifica
                  </button>
                </td>
              </tr>
            );
            })}
            {pagedRows.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ color: "var(--muted)" }}>
                  Nessun referto trovato.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      )}

      {selectedReport ? (
        <Modal
          title={`Dettagli referto - ${selectedReport.title || selectedReport.id || ""}`}
          onClose={() => setSelectedId(null)}
        >
          <div style={{ display: "grid", gap: 12 }}>
            <div className="card" style={{ padding: 12 }}>
              <div className="cardTitle">Identificativi</div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                }}
              >
                <div>
                  <small>ID</small>
                  <div style={{ fontFamily: "monospace" }}>
                    {formatValue(selectedReport.id)}
                  </div>
                </div>
                <div>
                  <small>report_type</small>
                  <div>{formatValue(selectedReport.reportType)}</div>
                </div>
                <div>
                  <small>title</small>
                  <div>{formatValue(selectedReport.title)}</div>
                </div>
                <div>
                  <small>protocol_number</small>
                  <div>{formatValue(selectedReport.protocolNumber)}</div>
                </div>
                <div>
                  <small>status</small>
                  <StatusBadge status={selectedReport.status} />
                </div>
                <div>
                  <small>performed_at</small>
                  <div>{formatValue(selectedReport.performedAt)}</div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 12 }}>
              <div className="cardTitle">Relazioni</div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                }}
              >
                <div>
                  <small>patient_person_id</small>
                  <div>{formatValue(selectedReport.patientPersonId)}</div>
                </div>
                <div>
                  <small>author_staff_person_id</small>
                  <div>{formatValue(selectedReport.authorStaffPersonId)}</div>
                </div>
                <div>
                  <small>appointment_id</small>
                  <div>{formatValue(selectedReport.appointmentId)}</div>
                </div>
                <div>
                  <small>hospital_id</small>
                  <div>{formatValue(selectedReport.hospitalId)}</div>
                </div>
                <div>
                  <small>department_id</small>
                  <div>{formatValue(selectedReport.departmentId)}</div>
                </div>
                <div>
                  <small>replaces_report_id</small>
                  <div>{formatValue(selectedReport.replacesReportId)}</div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 12 }}>
              <div className="cardTitle">Contenuto</div>
              <div style={{ display: "grid", gap: 10 }}>
                <div>
                  <small>clinical_question</small>
                  <div>{formatValue(selectedReport.clinicalQuestion)}</div>
                </div>
                <div>
                  <small>findings_text</small>
                  <div>{formatValue(selectedReport.findingsText)}</div>
                </div>
                <div>
                  <small>conclusion_text</small>
                  <div>{formatValue(selectedReport.conclusionText)}</div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 12 }}>
              <div className="cardTitle">Firma e annullo</div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                }}
              >
                <div>
                  <small>signed_at</small>
                  <div>{formatValue(selectedReport.signedAt)}</div>
                </div>
                <div>
                  <small>signed_by</small>
                  <div>{formatValue(selectedReport.signedBy)}</div>
                </div>
                <div>
                  <small>signature_hash</small>
                  <div style={{ fontFamily: "monospace" }}>
                    {formatValue(selectedReport.signatureHash)}
                  </div>
                </div>
                <div>
                  <small>annul_reason</small>
                  <div>{formatValue(selectedReport.annulReason)}</div>
                </div>
                <div>
                  <small>annulled_at</small>
                  <div>{formatValue(selectedReport.annulledAt)}</div>
                </div>
                <div>
                  <small>annulled_by</small>
                  <div>{formatValue(selectedReport.annulledBy)}</div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 12 }}>
              <div className="cardTitle">Timeline</div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                }}
              >
                <div>
                  <small>created_at</small>
                  <div>{formatValue(selectedReport.createdAt)}</div>
                </div>
                <div>
                  <small>updated_at</small>
                  <div>{formatValue(selectedReport.updatedAt)}</div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 12 }}>
              <div className="cardTitle">Azioni</div>
              <div style={{ display: "grid", gap: 10 }}>
                <label>
                  <small>annul_reason</small>
                  <input
                    className="search"
                    style={{ width: "100%" }}
                    value={annulReason}
                    onChange={(e) => setAnnulReason(e.target.value)}
                    placeholder="Motivo annullo (opzionale)"
                  />
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  <button
                    className="pill"
                    style={{
                      cursor: "pointer",
                      borderColor: "rgba(22,163,74,.35)",
                      color: "var(--good)",
                      fontWeight: 800,
                      background: "#fff",
                    }}
                    onClick={() => handleSign(selectedReport.id)}
                    disabled={!selectedReport.id || sign.isPending}
                  >
                    {sign.isPending ? "Firma..." : "Firma"}
                  </button>
                  <button
                    className="pill"
                    style={{
                      cursor: "pointer",
                      borderColor: "rgba(239,68,68,.35)",
                      color: "var(--bad)",
                      fontWeight: 800,
                      background: "#fff",
                    }}
                    onClick={() => handleAnnul(selectedReport.id)}
                    disabled={!selectedReport.id || annul.isPending}
                  >
                    {annul.isPending ? "Annulla..." : "Annulla"}
                  </button>
                  <button
                    className="pill"
                    style={{
                      cursor: "pointer",
                      borderColor: "rgba(245,158,11,.35)",
                      color: "var(--warn)",
                      fontWeight: 800,
                      background: "#fff",
                    }}
                    onClick={() => handleRectify(selectedReport.id)}
                    disabled={!selectedReport.id || rectify.isPending}
                  >
                    {rectify.isPending ? "Rettifica..." : "Rettifica"}
                  </button>
                  <button
                    className="pill"
                    style={{
                      cursor: "pointer",
                      borderColor: "rgba(37,99,235,.35)",
                      color: "var(--accent)",
                      fontWeight: 800,
                      background: "#fff",
                    }}
                    onClick={() => {
                      if (!selectedReport.id) return;
                      const url = `${import.meta.env.VITE_API_BASE_URL}/medical-reports/${selectedReport.id}/print`;
                      window.open(url, "_blank", "noopener,noreferrer");
                    }}
                    disabled={!selectedReport.id}
                  >
                    Stampa
                  </button>
                </div>
              </div>
            </div>

            <details>
              <summary style={{ cursor: "pointer", color: "var(--muted)" }}>
                Raw JSON
              </summary>
              <pre style={{ marginTop: 8, fontSize: 12, overflow: "auto" }}>
                {JSON.stringify(selectedReport.raw, null, 2)}
              </pre>
            </details>
          </div>
        </Modal>
      ) : null}

      {selectedEditReport ? (
        <Modal
          title={`Modifica referto - ${
            selectedEditReport.title || selectedEditReport.id || ""
          }`}
          onClose={() => setSelectedEditId(null)}
        >
          <MedicalReportEditForm
            report={selectedEditReport}
            onClose={() => setSelectedEditId(null)}
          />
        </Modal>
      ) : null}

      {openCreate ? (
        <Modal title="Nuovo referto" onClose={() => setOpenCreate(false)}>
          <MedicalReportCreateForm
            onClose={() => setOpenCreate(false)}
          />
        </Modal>
      ) : null}
    </div>
  );
}
