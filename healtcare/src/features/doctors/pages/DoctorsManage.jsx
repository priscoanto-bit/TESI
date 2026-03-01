import { useEffect, useMemo, useState } from "react";
import {
  useCreateDoctorProfile,
  useDeleteDoctorProfile,
  useDoctorProfiles,
  useUpdateDoctorProfile,
} from "../hooks";
import { useStaffWithPerson, useUpdateStaff } from "../../staff/hooks";
import { useDepartments } from "../../departments/hooks";
import { useHospitals } from "../../hospitals/hooks";
import { usePersonHospitals } from "../../personHospital/hooks";
import {
  buildPersonHospitalIndex,
  formatHospitalNames,
  getHospitalIdsForPerson,
  mergeHospitalIds,
} from "../../personHospital/utils";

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

function toCsv(value) {
  return Array.isArray(value) ? value.join(", ") : "";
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

function DoctorProfileForm({
  initialProfile,
  initialDepartmentId,
  staffList,
  staffInfoById,
  departments,
  hospitalsById,
  onSubmit,
  isPending,
  isEdit,
}) {
  const [staffPersonId, setStaffPersonId] = useState(
    () => initialProfile?.staffPersonId ?? ""
  );
  const [specialty, setSpecialty] = useState(() =>
    toCsv(initialProfile?.specialty)
  );
  const [locations, setLocations] = useState(() =>
    toCsv(initialProfile?.locations)
  );
  const [departmentId, setDepartmentId] = useState(
    () => initialDepartmentId ?? ""
  );
  const [departmentTouched, setDepartmentTouched] = useState(false);
  const [manualStaffId, setManualStaffId] = useState("");

  const showManualId = staffList.length === 0;

  const departmentOptions = useMemo(() => {
    return (departments ?? []).map((dept) => {
      const hospitalName = dept?.hospital_id
        ? hospitalsById.get(dept.hospital_id)?.name || dept.hospital_id
        : "";
      const label = hospitalName
        ? `${dept.name || dept.id} â€¢ ${hospitalName}`
        : dept.name || dept.id;
      return { id: dept.id, label };
    });
  }, [departments, hospitalsById]);

  useEffect(() => {
    if (!staffPersonId || departmentTouched) return;
    const info = staffInfoById.get(staffPersonId);
    if (!info?.departmentId) return;
    setDepartmentId(info.departmentId);
  }, [staffPersonId, staffInfoById, departmentTouched]);

  function handleSubmit(event) {
    event.preventDefault();

    const finalStaffId = showManualId ? manualStaffId : staffPersonId;

    if (!finalStaffId) {
      alert("Seleziona uno staff");
      return;
    }

    const payload = {
      staff_person_id: finalStaffId,
      specialty: specialty ? toArray(specialty) : [],
      locations: locations ? toArray(locations) : [],
    };

    onSubmit({
      profilePayload: payload,
      staffPersonId: finalStaffId,
      departmentId,
      departmentTouched,
    });
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Dati dottore</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {showManualId ? (
            <label style={{ gridColumn: "1 / -1" }}>
              <small>staff_person_id</small>
              <input
                className="search"
                style={{ width: "100%" }}
                value={manualStaffId}
                onChange={(event) => setManualStaffId(event.target.value)}
                placeholder="UUID staff"
                disabled={isEdit}
              />
            </label>
          ) : (
            <label style={{ gridColumn: "1 / -1" }}>
              <small>Staff</small>
              <select
                className="search"
                style={{ width: "100%" }}
                value={staffPersonId}
                onChange={(event) => {
                  setStaffPersonId(event.target.value);
                  setDepartmentTouched(false);
                }}
                disabled={isEdit}
              >
                <option value="">Seleziona staff</option>
                {staffList.map((staff) => {
                  const info = staffInfoById.get(staff.id);
                  const label = info
                    ? `${info.fullName} • ${info.departmentName || "No dept"} • ${
                        info.hospitalLabel || info.hospitalName || "No hospital"
                      }`
                    : staff.id;
                  return (
                    <option key={staff.id} value={staff.id}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </label>
          )}

          <label style={{ gridColumn: "1 / -1" }}>
            <small>Reparto</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={departmentId}
              onChange={(event) => {
                setDepartmentId(event.target.value);
                setDepartmentTouched(true);
              }}
            >
              <option value="">Nessun reparto</option>
              {departmentOptions.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.label}
                </option>
              ))}
            </select>
          </label>

          <label style={{ gridColumn: "1 / -1" }}>
            <small>Specialita (virgola)</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={specialty}
              onChange={(event) => setSpecialty(event.target.value)}
              placeholder="Cardiologia, Pneumologia"
            />
          </label>

          <label style={{ gridColumn: "1 / -1" }}>
            <small>Sedi / locations (virgola)</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={locations}
              onChange={(event) => setLocations(event.target.value)}
              placeholder="Ambulatorio 1, Piano 2"
            />
          </label>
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
          {isPending ? "Salvataggio..." : isEdit ? "Salva modifiche" : "Crea dottore"}
        </button>
      </div>
    </form>
  );
}

export function DoctorsManage() {
  const { data, isLoading, error } = useDoctorProfiles();
  const staffQuery = useStaffWithPerson();
  const departmentsQuery = useDepartments();
  const hospitalsQuery = useHospitals();
  const personHospitalsQuery = usePersonHospitals();
  const create = useCreateDoctorProfile();
  const update = useUpdateDoctorProfile();
  const updateStaff = useUpdateStaff();
  const del = useDeleteDoctorProfile();

  const [selectedId, setSelectedId] = useState(null);
  const [confirmName, setConfirmName] = useState("");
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

  const staffList = useMemo(() => {
    const list = [];
    (staffQuery.data ?? []).forEach((row) => {
      const staff = row?.staff ?? row ?? {};
      const person = row?.person ?? {};
      const id = staff.person_id ?? staff.id ?? person.id;
      if (id) list.push({ id });
    });
    return list;
  }, [staffQuery.data]);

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

  const selected = rows.find((d) => d.id === selectedId) ?? null;
  const selectedName =
    (selected && staffInfoById.get(selected.staffPersonId)?.fullName) ||
    selected?.staffPersonId;
  const selectedDepartmentId =
    (selected && staffInfoById.get(selected.staffPersonId)?.departmentId) || "";

  function resetSelection() {
    setSelectedId(null);
    setConfirmName("");
  }

  async function handleCreate({
    profilePayload,
    staffPersonId,
    departmentId,
    departmentTouched,
  }) {
    try {
      await create.mutateAsync(profilePayload);
      if (departmentTouched) {
        await updateStaff.mutateAsync({
          personId: staffPersonId,
          payload: { department_id: departmentId || null },
        });
      }
      resetSelection();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleUpdate({
    profilePayload,
    staffPersonId,
    departmentId,
    departmentTouched,
  }) {
    if (!selected?.staffPersonId) return;
    try {
      await update.mutateAsync({
        staffPersonId: selected.staffPersonId,
        payload: profilePayload,
      });
      if (departmentTouched) {
        await updateStaff.mutateAsync({
          personId: staffPersonId || selected.staffPersonId,
          payload: { department_id: departmentId || null },
        });
      }
      resetSelection();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDelete() {
    if (!selected?.staffPersonId) return;
    try {
      await del.mutateAsync({ staffPersonId: selected.staffPersonId });
      resetSelection();
    } catch (err) {
      console.error(err);
    }
  }

  const deleteEnabled =
    selected &&
    confirmName.trim().toLowerCase() === (selectedName ?? "").toLowerCase();

  if (isLoading && !listUnavailable) {
    return <div style={{ padding: 16 }}>Caricamento...</div>;
  }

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
        <h2 style={{ margin: 0 }}>Doctor Profile — Gestione controllata</h2>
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
          + Nuovo dottore
        </button>
      </div>

      {listUnavailable ? (
        <div style={{ marginTop: 8, color: "var(--bad)" }}>
          Endpoint doctor-profile non disponibile: puoi creare, ma l'elenco resta vuoto.
        </div>
      ) : null}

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
          <div className="cardTitle">Elenco dottori</div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
            <label style={{ minWidth: 200 }}>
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

            <label style={{ minWidth: 200 }}>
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
                <th style={{ width: 90 }}>Seleziona</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((d, idx) => {
                const staffInfo = staffInfoById.get(d.staffPersonId);
                return (
                  <tr
                    key={d.id ?? idx}
                    style={{
                      background:
                        d.id && d.id === selectedId ? "rgba(37,99,235,.05)" : "",
                    }}
                  >
                    <td style={{ fontWeight: 700 }}>
                      {staffInfo?.fullName || d.staffPersonId || "-"}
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
                    <td>{d.specialty?.length ? d.specialty.join(", ") : "-"}</td>
                    <td>{d.locations?.length ? d.locations.join(", ") : "-"}</td>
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
                );
              })}
            </tbody>
          </table>
        </div>

        <div>
          <DoctorProfileForm
            key={selected?.id ?? "new-doctor"}
            initialProfile={selected}
            initialDepartmentId={selectedDepartmentId}
            staffList={staffList}
            staffInfoById={staffInfoById}
            departments={departments}
            hospitalsById={hospitalsById}
            onSubmit={selected ? handleUpdate : handleCreate}
            isPending={selected ? update.isPending : create.isPending}
            isEdit={Boolean(selected)}
          />

          {selected ? (
            <div className="card" style={{ padding: 12, marginTop: 12 }}>
              <div className="cardTitle">Eliminazione controllata</div>
              <div style={{ display: "grid", gap: 10 }}>
                <div style={{ color: "var(--muted)" }}>
                  Per eliminare, digita il nome dottore esatto:
                </div>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={confirmName}
                  onChange={(event) => setConfirmName(event.target.value)}
                  placeholder={selectedName ?? ""}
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
                      `Confermi eliminazione di ${selectedName ?? "dottore"}?`
                    );
                    if (!ok) return;
                    handleDelete();
                  }}
                  disabled={!deleteEnabled || del.isPending}
                >
                  {del.isPending ? "Eliminazione..." : "Elimina dottore"}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
