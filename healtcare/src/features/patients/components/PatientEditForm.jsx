import { useState } from "react";
import { useUpdatePatient } from "../hooks";

function toCsv(arr) {
  return Array.isArray(arr) ? arr.join(", ") : "";
}
function parseCsv(value) {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function PatientEditForm({ patient, onClose }) {
  const update = useUpdatePatient();

  // PERSON
  const [givenName, setGivenName] = useState(
    () => patient?.rawPerson?.given_name ?? ""
  );
  const [familyName, setFamilyName] = useState(
    () => patient?.rawPerson?.family_name ?? ""
  );
  const [phone, setPhone] = useState(() => patient?.rawPerson?.phone ?? "");
  const [birthDate, setBirthDate] = useState(
    () => patient?.rawPerson?.birth_date ?? ""
  );
  const [gender, setGender] = useState(
    () => patient?.rawPerson?.gender ?? "male"
  );
  const [codiceFiscale, setCodiceFiscale] = useState(
    () =>
      patient?.rawPerson?.codice_fiscale ??
      patient?.rawPatient?.codice_fiscale ??
      patient?.fiscalCode ??
      ""
  );

  // PATIENT
  const [acceptedDate, setAcceptedDate] = useState(
    () => patient?.rawPatient?.accepted_date ?? ""
  );
  const [allergies, setAllergies] = useState(() =>
    toCsv(patient?.rawPatient?.allergies)
  );
  const [prescriptions, setPrescriptions] = useState(() =>
    toCsv(patient?.rawPatient?.prescriptions)
  );
  const [sicknessHistory, setSicknessHistory] = useState(
    () => patient?.rawPatient?.sickness_history ?? ""
  );
  const [specialReqs, setSpecialReqs] = useState(
    () => patient?.rawPatient?.special_reqs ?? ""
  );

  async function onSubmit(e) {
    e.preventDefault();

    if (!givenName || !familyName) {
      alert('Nome e cognome sono obbligatori');
      return;
    }

    const payload = {
      given_name: givenName,
      family_name: familyName,
      phone: phone || null,
      birth_date: birthDate || null,
      gender: gender || null,
      codice_fiscale: codiceFiscale || null,

      accepted_date: acceptedDate || null,
      allergies: allergies ? parseCsv(allergies) : [],
      prescriptions: prescriptions ? parseCsv(prescriptions) : [],
      sickness_history: sicknessHistory || null,
      special_reqs: specialReqs || null,
    };

    try {
      await update.mutateAsync({ personId: patient.id, payload });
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
              onChange={(e) => setGivenName(e.target.value)}
            />
          </label>

          <label>
            <small>Cognome</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={familyName}
              onChange={(e) => setFamilyName(e.target.value)}
            />
          </label>

          <label>
            <small>Telefono</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>

          <label>
            <small>Data nascita</small>
            <input
              type="date"
              className="search"
              style={{ width: "100%" }}
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </label>

          <label>
            <small>Genere</small>
            <select
              className="search"
              style={{ width: "100%" }}
              value={gender}
              onChange={(e) => setGender(e.target.value)}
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
              onChange={(e) => setCodiceFiscale(e.target.value.toUpperCase())}
              placeholder="RSSMRA85M10H501Z"
            />
          </label>
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 900, marginBottom: 8 }}>Dati clinici</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label>
            <small>Data accettazione</small>
            <input
              type="date"
              className="search"
              style={{ width: "100%" }}
              value={acceptedDate}
              onChange={(e) => setAcceptedDate(e.target.value)}
            />
          </label>

          <label>
            <small>Allergie (virgola)</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
            />
          </label>

          <label>
            <small>Prescrizioni (virgola)</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={prescriptions}
              onChange={(e) => setPrescriptions(e.target.value)}
            />
          </label>

          <label style={{ gridColumn: "1 / -1" }}>
            <small>Storia clinica</small>
            <textarea
              className="search"
              style={{ width: "100%", height: 90 }}
              value={sicknessHistory}
              onChange={(e) => setSicknessHistory(e.target.value)}
            />
          </label>

          <label style={{ gridColumn: "1 / -1" }}>
            <small>Richieste speciali</small>
            <textarea
              className="search"
              style={{ width: "100%", height: 70 }}
              value={specialReqs}
              onChange={(e) => setSpecialReqs(e.target.value)}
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

