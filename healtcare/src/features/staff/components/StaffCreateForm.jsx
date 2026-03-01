import { useState } from "react";
import { useCreateStaff } from "../hooks";

function parseCsv(value) {
  return value
    .split(",")
    .map((segment) => segment.trim())
    .filter(Boolean);
}

export default function StaffCreateForm({ onClose }) {
  const create = useCreateStaff();
  const [mode, setMode] = useState("withPerson"); // withPerson | staffOnly

  // PERSON
  const [givenName, setGivenName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("male");
  const [codiceFiscale, setCodiceFiscale] = useState("");

  // STAFF
  const [personId, setPersonId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [joinedDate, setJoinedDate] = useState("");
  const [role, setRole] = useState("");
  const [category, setCategory] = useState("");
  const [education, setEducation] = useState("");
  const [certifications, setCertifications] = useState("");
  const [languages, setLanguages] = useState("");

  // Doctor profile (optional)
  const [specialty, setSpecialty] = useState("");
  const [locations, setLocations] = useState("");

  async function onSubmit(event) {
    event.preventDefault();

    if (mode === "withPerson" && (!givenName || !familyName)) {
      alert("Nome e cognome sono obbligatori");
      return;
    }
    if (mode === "staffOnly" && !personId) {
      alert("person_id è obbligatorio");
      return;
    }

    const payload = {
      department_id: departmentId || null,
      joined_date: joinedDate || null,
      role: role || null,
      category: category || null,
      education: education ? parseCsv(education) : [],
      certifications: certifications ? parseCsv(certifications) : [],
      languages: languages ? parseCsv(languages) : [],
    };

    if (mode === "withPerson") {
      payload.given_name = givenName;
      payload.family_name = familyName;
      payload.email = email || null;
      payload.phone = phone || null;
      payload.birth_date = birthDate || null;
      payload.gender = gender || null;
      payload.codice_fiscale = codiceFiscale || null;
    } else {
      payload.person_id = personId;
    }

    if (specialty) payload.specialty = specialty;
    if (locations) payload.locations = parseCsv(locations);

    try {
      await create.mutateAsync(payload);
      onClose();
    } catch (err) {
      console.error(err);
    }
  }

  const errMsg =
    create.error?.response?.data?.detail || create.error?.message || null;

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          type="button"
          className="pill"
          onClick={() => setMode("withPerson")}
          style={{
            cursor: "pointer",
            borderColor: mode === "withPerson" ? "rgba(37,99,235,.35)" : undefined,
          }}
        >
          Crea Person + Staff
        </button>
        <button
          type="button"
          className="pill"
          onClick={() => setMode("staffOnly")}
          style={{
            cursor: "pointer",
            borderColor: mode === "staffOnly" ? "rgba(37,99,235,.35)" : undefined,
          }}
        >
          Solo Staff (ho gia person_id)
        </button>
      </div>

      {mode === "withPerson" ? (
        <div className="card" style={{ padding: 12 }}>
          <div className="cardTitle">Dati persona</div>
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
      ) : (
        <div className="card" style={{ padding: 12 }}>
          <div className="cardTitle">Associa a persona esistente</div>
          <label>
            <small>person_id</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={personId}
              onChange={(event) => setPersonId(event.target.value)}
              placeholder="UUID della persona"
            />
          </label>
        </div>
      )}

      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Dati staff</div>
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
              placeholder="Laurea, Master..."
            />
          </label>
          <label>
            <small>Certificazioni (virgola)</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={certifications}
              onChange={(event) => setCertifications(event.target.value)}
              placeholder="BLSD, ACLS..."
            />
          </label>
          <label>
            <small>Lingue (virgola)</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={languages}
              onChange={(event) => setLanguages(event.target.value)}
              placeholder="Italiano, Inglese"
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
              placeholder="Cardiologia"
            />
          </label>
          <label>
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
          {create.isPending ? "Salvataggio..." : "Crea staff"}
        </button>
      </div>
    </form>
  );
}
