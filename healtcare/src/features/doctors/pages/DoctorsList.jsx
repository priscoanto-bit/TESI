import { useMemo, useState } from "react";
import { useDoctorProfiles } from "../hooks";
import { useStaffWithPerson } from "../../staff/hooks";
import { useDepartments } from "../../departments/hooks";
import { useHospitals } from "../../hospitals/hooks";
import { usePersonHospitals } from "../../personHospital/hooks";
import {
  buildPersonHospitalIndex,
  formatHospitalNames,
  getHospitalIdsForPerson,
  mergeHospitalIds,
} from "../../personHospital/utils";
import Modal from "../../../components/Modal";

function toArray(value) {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  if (typeof value === "string") {
    return value
      .split(",")
      .map((segment) => segment.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeDoctorProfile(row) {
  const staffPersonId =
    row?.staff_person_id ??
    row?.staffPersonId ??
    row?.staff_id ??
    row?.person_id ??
    row?.id ??
    null;

  return {
    id: staffPersonId,
    staffPersonId,
    specialty: toArray(row?.specialty),
    locations: toArray(row?.locations),
    createdAt: row?.created_at ?? null,
    raw: row,
  };
}

function buildHospitalsMap(hospitals) {
  const map = new Map();
  (hospitals ?? []).forEach((h) => {
    if (h?.id) map.set(h.id, h);
  });
  return map;
}

function buildDepartmentsMap(departments) {
  const map = new Map();
  (departments ?? []).forEach((d) => {
    if (d?.id) map.set(d.id, d);
  });
  return map;
}

function buildStaffInfoMap(
  staffRows,
  departmentsById,
  hospitalsById,
  personToHospitals
) {
  const map = new Map();
  (staffRows ?? []).forEach((row) => {
    const staff = row?.staff ?? row ?? {};
    const person = row?.person ?? {};
    const id = staff.person_id ?? staff.id ?? person.id;
    if (!id) return;

    const fullName =
      person?.full_name ||
      `${person?.given_name ?? person?.first_name ?? ""} ${
        person?.family_name ?? person?.last_name ?? ""
      }`.trim() ||
      person?.email ||
      id;

    const departmentId = staff.department_id ?? null;
    const department = departmentId ? departmentsById.get(departmentId) : null;
    const departmentHospitalId = department?.hospital_id ?? null;
    const personHospitalIds = getHospitalIdsForPerson(personToHospitals, id);
    const hospitalIds = mergeHospitalIds(
      personHospitalIds,
      departmentHospitalId ? [departmentHospitalId] : []
    );
    const hospitalLabel = formatHospitalNames(hospitalIds, hospitalsById);
    const hospitalId = departmentHospitalId || hospitalIds[0] || null;
    const hospital = hospitalId ? hospitalsById.get(hospitalId) : null;

    map.set(id, {
      id,
      fullName,
      email: person?.email ?? null,
      phone: person?.phone ?? null,
      role: staff?.role ?? null,
      category: staff?.category ?? null,
      departmentId,
      departmentName: department?.name ?? null,
      hospitalId,
      hospitalName: hospital?.name ?? null,
      hospitalIds,
      hospitalLabel,
    });
  });
  return map;
}

function DoctorDetails({ profile, staffInfo }) {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 900, marginBottom: 8 }}>Dottore</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div>
            <small>Nome</small>
            <div style={{ fontWeight: 700 }}>{staffInfo?.fullName || "-"}</div>
          </div>
          <div>
            <small>Email</small>
            <div>{staffInfo?.email || "-"}</div>
          </div>
          <div>
            <small>Telefono</small>
            <div>{staffInfo?.phone || "-"}</div>
          </div>
          <div>
            <small>Ruolo</small>
            <div>{staffInfo?.role || "-"}</div>
          </div>
          <div>
            <small>Categoria</small>
            <div>{staffInfo?.category || "-"}</div>
          </div>
          <div>
            <small>Dipartimento</small>
            <div>{staffInfo?.departmentName || staffInfo?.departmentId || "-"}</div>
          </div>
          <div>
            <small>Ospedale</small>
            <div>
              {staffInfo?.hospitalLabel ||
                staffInfo?.hospitalName ||
                staffInfo?.hospitalId ||
                "-"}
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 900, marginBottom: 8 }}>Profilo medico</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div>
            <small>Specialita</small>
            <div>
              {profile.specialty?.length ? profile.specialty.join(", ") : "-"}
            </div>
          </div>
          <div>
            <small>Sedi</small>
            <div>
              {profile.locations?.length ? profile.locations.join(", ") : "-"}
            </div>
          </div>
          <div>
            <small>Creato il</small>
            <div>{profile.createdAt || "-"}</div>
          </div>
        </div>
      </div>

      <details>
        <summary style={{ cursor: "pointer", color: "var(--muted)" }}>
          Raw JSON
        </summary>
        <pre style={{ marginTop: 8, fontSize: 12, overflow: "auto" }}>
          {JSON.stringify(profile.raw, null, 2)}
        </pre>
      </details>
    </div>
  );
}

export function DoctorsList() {
  const { data, isLoading, error } = useDoctorProfiles();
  const staffQuery = useStaffWithPerson();
  const departmentsQuery = useDepartments();
  const hospitalsQuery = useHospitals();
  const personHospitalsQuery = usePersonHospitals();
  const [selected, setSelected] = useState(null);
  const [filterHospitalId, setFilterHospitalId] = useState("");
  const [filterDepartmentId, setFilterDepartmentId] = useState("");

  const listUnavailable = error?.response?.status === 404;

  const rows = useMemo(
    () => (data ?? []).map(normalizeDoctorProfile),
    [data]
  );
  const hospitalsById = useMemo(
    () => buildHospitalsMap(hospitalsQuery.data),
    [hospitalsQuery.data]
  );
  const personHospitalsIndex = useMemo(
    () => buildPersonHospitalIndex(personHospitalsQuery.data),
    [personHospitalsQuery.data]
  );
  const departmentsById = useMemo(
    () => buildDepartmentsMap(departmentsQuery.data),
    [departmentsQuery.data]
  );
  const staffInfoById = useMemo(
    () =>
      buildStaffInfoMap(
        staffQuery.data,
        departmentsById,
        hospitalsById,
        personHospitalsIndex.personToHospitals
      ),
    [staffQuery.data, departmentsById, hospitalsById, personHospitalsIndex]
  );

  const hospitals = useMemo(
    () => hospitalsQuery.data ?? [],
    [hospitalsQuery.data]
  );
  const departments = useMemo(
    () => departmentsQuery.data ?? [],
    [departmentsQuery.data]
  );

  const departmentOptions = useMemo(() => {
    if (!filterHospitalId) return departments;
    return departments.filter((d) => d.hospital_id === filterHospitalId);
  }, [departments, filterHospitalId]);

  const filteredRows = useMemo(() => {
    return rows.filter((profile) => {
      const staffInfo = staffInfoById.get(profile.staffPersonId);
      if (filterHospitalId) {
        if (!staffInfo || !staffInfo.hospitalIds?.includes(filterHospitalId)) {
          return false;
        }
      }
      if (filterDepartmentId) {
        if (!staffInfo || staffInfo.departmentId !== filterDepartmentId) return false;
      }
      return true;
    });
  }, [rows, staffInfoById, filterHospitalId, filterDepartmentId]);

  if (isLoading) return <div style={{ padding: 16 }}>Caricamento...</div>;

  if (error && !listUnavailable) {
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
        <h2 style={{ margin: 0 }}>Doctor Profile</h2>
        <div className="pill">Vista sola lettura</div>
      </div>

      {listUnavailable ? (
        <div style={{ marginTop: 8, color: "var(--bad)" }}>
          Endpoint doctor-profile non disponibile: elenco vuoto, puoi comunque creare
          nuovi dottori dalla vista di gestione.
        </div>
      ) : null}

      <div style={{ height: 12 }} />

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
        <label style={{ minWidth: 220 }}>
          <small>Filtro ospedale</small>
          <select
            className="search"
            style={{ width: "100%" }}
            value={filterHospitalId}
            onChange={(event) => {
              setFilterHospitalId(event.target.value);
              setFilterDepartmentId("");
            }}
          >
            <option value="">Tutti</option>
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name || h.id}
              </option>
            ))}
          </select>
        </label>

        <label style={{ minWidth: 220 }}>
          <small>Filtro dipartimento</small>
          <select
            className="search"
            style={{ width: "100%" }}
            value={filterDepartmentId}
            onChange={(event) => setFilterDepartmentId(event.target.value)}
          >
            <option value="">Tutti</option>
            {departmentOptions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name || d.id}
              </option>
            ))}
          </select>
        </label>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Dottore</th>
            <th>Dipartimento</th>
            <th>Ospedale</th>
            <th>Specialita</th>
            <th>Sedi</th>
            <th style={{ width: 90 }}>Dettagli</th>
          </tr>
        </thead>
        <tbody>
          {filteredRows.map((profile, idx) => {
            const staffInfo = staffInfoById.get(profile.staffPersonId);
            return (
              <tr key={profile.id ?? idx}>
                <td style={{ fontWeight: 700 }}>
                  {staffInfo?.fullName || profile.staffPersonId || "-"}
                </td>
                <td>
                  {staffInfo?.departmentName || staffInfo?.departmentId || "-"}
                </td>
                <td>
                  {staffInfo?.hospitalLabel ||
                    staffInfo?.hospitalName ||
                    staffInfo?.hospitalId ||
                    "-"}
                </td>
                <td>
                  {profile.specialty?.length ? profile.specialty.join(", ") : "-"}
                </td>
                <td>
                  {profile.locations?.length ? profile.locations.join(", ") : "-"}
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
                    onClick={() => setSelected(profile)}
                  >
                    Dettagli
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {selected ? (
        <Modal
          title={`Dettagli dottore — ${
            staffInfoById.get(selected.staffPersonId)?.fullName ||
            selected.staffPersonId ||
            ""
          }`}
          onClose={() => setSelected(null)}
        >
          <DoctorDetails
            profile={selected}
            staffInfo={staffInfoById.get(selected.staffPersonId)}
          />
        </Modal>
      ) : null}
    </div>
  );
}
