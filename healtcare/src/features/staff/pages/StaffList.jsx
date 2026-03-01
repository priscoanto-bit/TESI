import { useMemo, useState } from "react";
import { useDeleteStaff, useStaffWithPerson } from "../hooks";
import { normalizeStaffWithPerson } from "../normalize";
import { useHospitals } from "../../hospitals/hooks";
import { usePersonHospitals } from "../../personHospital/hooks";
import {
  buildPersonHospitalIndex,
  formatHospitalNames,
  getHospitalIdsForPerson,
} from "../../personHospital/utils";
import Modal from "../../../components/Modal";
import StaffCreateForm from "../components/StaffCreateForm";
import StaffEditForm from "../components/StaffEditForm";

function StaffDetails({ staff }) {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 900, marginBottom: 8 }}>Anagrafica</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div>
            <small>Nome</small>
            <div style={{ fontWeight: 700 }}>{staff.fullName || "-"}</div>
          </div>
          <div>
            <small>Email</small>
            <div>{staff.email || "-"}</div>
          </div>
          <div>
            <small>Telefono</small>
            <div>{staff.phone || "-"}</div>
          </div>
          <div>
            <small>Data nascita</small>
            <div>{staff.birthDate || "-"}</div>
          </div>
          <div>
            <small>Genere</small>
            <div>{staff.gender || "-"}</div>
          </div>
          <div>
            <small>Codice fiscale</small>
            <div style={{ fontFamily: "monospace" }}>
              {staff.fiscalCode || "-"}
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 900, marginBottom: 8 }}>Dati staff</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div>
            <small>Ruolo</small>
            <div>{staff.role || "-"}</div>
          </div>
          <div>
            <small>Categoria</small>
            <div>{staff.category || "-"}</div>
          </div>
          <div>
            <small>Ospedale</small>
            <div>{staff.hospitalLabel || "-"}</div>
          </div>
          <div>
            <small>Department</small>
            <div>{staff.departmentId || "-"}</div>
          </div>
          <div>
            <small>Data assunzione</small>
            <div>{staff.joinedDate || "-"}</div>
          </div>
          <div>
            <small>Formazione</small>
            <div>{staff.education?.length ? staff.education.join(", ") : "-"}</div>
          </div>
          <div>
            <small>Certificazioni</small>
            <div>
              {staff.certifications?.length ? staff.certifications.join(", ") : "-"}
            </div>
          </div>
          <div>
            <small>Lingue</small>
            <div>{staff.languages?.length ? staff.languages.join(", ") : "-"}</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 900, marginBottom: 8 }}>Profilo medico</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div>
            <small>Specialita</small>
            <div>{staff.specialty || "-"}</div>
          </div>
          <div>
            <small>Sedi</small>
            <div>{staff.locations?.length ? staff.locations.join(", ") : "-"}</div>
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
              person: staff.rawPerson,
              staff: staff.rawStaff,
              doctor_profile: staff.rawDoctorProfile,
            },
            null,
            2
          )}
        </pre>
      </details>
    </div>
  );
}

export function StaffList() {
  const { data, isLoading, error } = useStaffWithPerson();
  const del = useDeleteStaff();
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
    return (data ?? []).map((row) => {
      const staffMember = normalizeStaffWithPerson(row);
      const hospitalIds = getHospitalIdsForPerson(
        personHospitalsIndex.personToHospitals,
        staffMember.personId ?? staffMember.id
      );
      const hospitalLabel = formatHospitalNames(hospitalIds, hospitalsById);
      return {
        ...staffMember,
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
    return rows.filter((staffMember) =>
      staffMember.hospitalIds?.includes(filterHospitalId)
    );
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
        <h2 style={{ margin: 0 }}>Staff (with person)</h2>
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
          + Nuovo staff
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
            <th>Email</th>
            <th>Telefono</th>
            <th>Ruolo</th>
            <th>Categoria</th>
            <th>Ospedale</th>
            <th>Department</th>
            <th>Assunzione</th>
            <th style={{ width: 90 }}>Dettagli</th>
            <th style={{ width: 90 }}>Modifica</th>
            <th style={{ width: 90 }}>Elimina</th>
          </tr>
        </thead>
        <tbody>
          {filteredRows.map((staffMember, idx) => (
            <tr key={staffMember.id ?? idx}>
              <td style={{ fontWeight: 700 }}>{staffMember.fullName || "-"}</td>
              <td>{staffMember.email || "-"}</td>
              <td>{staffMember.phone || "-"}</td>
              <td>{staffMember.role || "-"}</td>
              <td>{staffMember.category || "-"}</td>
              <td>{staffMember.hospitalLabel || "-"}</td>
              <td>{staffMember.departmentId || "-"}</td>
              <td>{staffMember.joinedDate || "-"}</td>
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
                  onClick={() => setSelected(staffMember)}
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
                  title="Modifica staff"
                  onClick={() => setSelectedEdit(staffMember)}
                  disabled={!staffMember.id}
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
                  title="Elimina staff"
                  onClick={async () => {
                    if (!staffMember.id) return;
                    const ok = window.confirm(
                      `Eliminare ${staffMember.fullName || "questo staff"}?`
                    );
                    if (!ok) return;
                    try {
                      await del.mutateAsync({ personId: staffMember.id });
                    } catch (err) {
                      console.error(err);
                    }
                  }}
                  disabled={!staffMember.id || del.isPending}
                >
                  Elimina
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {openCreate ? (
        <Modal title="Nuovo staff" onClose={() => setOpenCreate(false)}>
          <StaffCreateForm onClose={() => setOpenCreate(false)} />
        </Modal>
      ) : null}

      {selected ? (
        <Modal
          title={`Dettagli staff â€” ${selected.fullName || ""}`}
          onClose={() => setSelected(null)}
        >
          <StaffDetails staff={selected} />
        </Modal>
      ) : null}

      {selectedEdit ? (
        <Modal
          title={`Modifica staff â€” ${selectedEdit.fullName || ""}`}
          onClose={() => setSelectedEdit(null)}
        >
          <StaffEditForm
            key={selectedEdit.id ?? selectedEdit.fullName ?? "edit-staff"}
            staff={selectedEdit}
            onClose={() => setSelectedEdit(null)}
          />
        </Modal>
      ) : null}
    </div>
  );
}
