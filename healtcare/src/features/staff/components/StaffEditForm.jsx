import { useState } from "react";
import { useUpdateStaff } from "../hooks";

function toCsv(list) {
  return Array.isArray(list) ? list.join(", ") : "";
}

function parseCsv(value) {
  return value
    .split(",")
    .map((segment) => segment.trim())
    .filter(Boolean);
}

export default function StaffEditForm({ staff, onClose }) {
  const update = useUpdateStaff();

  const rawPerson = staff?.rawPerson ?? {};
  const rawStaff = staff?.rawStaff ?? {};
  const rawDoctorProfile = staff?.rawDoctorProfile ?? {};

  // PERSON
  const [givenName, setGivenName] = useState(
    () => rawPerson.given_name ?? rawPerson.first_name ?? ""
  );
  const [familyName, setFamilyName] = useState(
    () => rawPerson.family_name ?? rawPerson.last_name ?? ""
  );
  const [email, setEmail] = useState(() => rawPerson.email ?? "");
  const [phone, setPhone] = useState(() => rawPerson.phone ?? "");
  const [birthDate, setBirthDate] = useState(() => rawPerson.birth_date ?? "");
  const [gender, setGender] = useState(() => rawPerson.gender ?? "male");
  const [codiceFiscale, setCodiceFiscale] = useState(
    () =>
      rawPerson.codice_fiscale ??
      rawPerson.fiscal_code ??
      staff?.fiscalCode ??
      ""
  );

  // STAFF
  const [departmentId, setDepartmentId] = useState(
    () => rawStaff.department_id ?? staff?.departmentId ?? ""
  );
  const [joinedDate, setJoinedDate] = useState(
    () => rawStaff.joined_date ?? staff?.joinedDate ?? ""
  );
  const [role, setRole] = useState(() => rawStaff.role ?? staff?.role ?? "");
  const [category, setCategory] = useState(
    () => rawStaff.category ?? staff?.category ?? ""
  );
  const [education, setEducation] = useState(() =>
    toCsv(rawStaff.education ?? staff?.education)
  );
  const [certifications, setCertifications] = useState(() =>
    toCsv(rawStaff.certifications ?? staff?.certifications)
  );
  const [languages, setLanguages] = useState(() =>
    toCsv(rawStaff.languages ?? staff?.languages)
  );

  // Doctor profile (optional)
  const [specialty, setSpecialty] = useState(
    () => rawDoctorProfile.specialty ?? staff?.specialty ?? ""
  );
  const [locations, setLocations] = useState(() =>
    toCsv(rawDoctorProfile.locations ?? staff?.locations)
  );

  async function onSubmit(event) {
    event.preventDefault();

    if (!staff?.id) {
      alert("ID staff mancante");
      return;
    }

    if (!givenName || !familyName) {
      alert("Nome e cognome sono obbligatori");
      return;
    }

    const payload = {
      given_name: givenName,
      family_name: familyName,
      email: email || null,
      phone: phone || null,
      birth_date: birthDate || null,
      gender: gender || null,
      codice_fiscale: codiceFiscale || null,

      department_id: departmentId || null,
      joined_date: joinedDate || null,
      role: role || null,
      category: category || null,
      education: education ? parseCsv(education) : [],
      certifications: certifications ? parseCsv(certifications) : [],
      languages: languages ? parseCsv(languages) : [],
    };

    if (specialty) payload.specialty = specialty;
    if (locations) payload.locations = parseCsv(locations);

    try {
      await update.mutateAsync({ personId: staff.id, payload });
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
        <div style={{ fontWeight: 900, marginBottom: 8 }}>Anagrafica</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label>
            <small>Nome</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={givenName}
              onChange={(event) => setGivenName(event.target.value)}
            />
          </label>

          <label>
            <small>Cognome</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={familyName}
              onChange={(event) => setFamilyName(event.target.value)}
            />
          </label>

          <label>
            <small>Email</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label>
            <small>Telefono</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </label>

          <label>
            <small>Data nascita</small>
            <input
              type="date"
              className="search"
              style={{ width: "100%" }}
              value={birthDate}
              onChange={(event) => setBirthDate(event.target.value)}
            />
          </label>

          <label>
            <small>Genere</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={gender}
              onChange={(event) => setGender(event.target.value)}
            >
              <option value="male">male</option>
              <option value="female">female</option>
              <option value="other">other</option>
            </select>
          </label>

          <label>
            <small>Codice fiscale</small>
            <input
              className="search"
              style={{ width: "100%", fontFamily: "monospace" }}
              value={codiceFiscale}
              onChange={(event) =>
                setCodiceFiscale(event.target.value.toUpperCase())
              }
              placeholder="RSSMRA85M10H501Z"
            />
          </label>
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 900, marginBottom: 8 }}>Dati staff</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label>
            <small>Ruolo</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={role}
              onChange={(event) => setRole(event.target.value)}
            />
          </label>

          <label>
            <small>Categoria</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            />
          </label>

          <label>
            <small>department_id</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={departmentId}
              onChange={(event) => setDepartmentId(event.target.value)}
              placeholder="UUID reparto"
            />
          </label>

          <label>
            <small>Data assunzione</small>
            <input
              type="date"
              className="search"
              style={{ width: "100%" }}
              value={joinedDate}
              onChange={(event) => setJoinedDate(event.target.value)}
            />
          </label>

          <label>
            <small>Formazione (virgola)</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={education}
              onChange={(event) => setEducation(event.target.value)}
            />
          </label>

          <label>
            <small>Certificazioni (virgola)</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={certifications}
              onChange={(event) => setCertifications(event.target.value)}
            />
          </label>

          <label>
            <small>Lingue (virgola)</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={languages}
              onChange={(event) => setLanguages(event.target.value)}
            />
          </label>
        </div>
      </div>

      <details className="card" style={{ padding: 12 }}>
        <summary style={{ cursor: "pointer", color: "var(--muted)" }}>
          Profilo medico (opzionale)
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
            <small>Specialita</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={specialty}
              onChange={(event) => setSpecialty(event.target.value)}
            />
          </label>
          <label>
            <small>Sedi / locations (virgola)</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={locations}
              onChange={(event) => setLocations(event.target.value)}
            />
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
          disabled={update.isPending}
        >
          {update.isPending ? "Salvataggio..." : "Salva modifiche"}
        </button>
      </div>
    </form>
  );
}
