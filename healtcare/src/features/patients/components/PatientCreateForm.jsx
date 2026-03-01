import { useState } from "react";
import { useCreatePatient } from "../hooks";

function parseCsv(value) {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function PatientCreateForm({ onClose }) {
  const create = useCreatePatient();
  const [mode, setMode] = useState("withPerson"); // withPerson | patientOnly

  // campi PERSON
  const [givenName, setGivenName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState(""); // YYYY-MM-DD
  const [gender, setGender] = useState("male");

  // campi PATIENT
  const [personId, setPersonId] = useState(""); // utile se backend vuole solo person_id
  const [acceptedDate, setAcceptedDate] = useState("");
  const [allergies, setAllergies] = useState("");
  const [prescriptions, setPrescriptions] = useState("");
  const [sicknessHistory, setSicknessHistory] = useState("");
  const [specialReqs, setSpecialReqs] = useState("");
  const [codiceFiscale, setCodiceFiscale] = useState("");


  async function onSubmit(e) {
    e.preventDefault();

    const payload = {
      given_name: givenName,
      family_name: familyName,
      phone: phone || null,
      birth_date: birthDate || null,
      gender: gender || null,

      codice_fiscale: codiceFiscale || null,   // <--- nuovo

      accepted_date: acceptedDate || null,
      allergies: allergies ? parseCsv(allergies) : [],
      prescriptions: prescriptions ? parseCsv(prescriptions) : [],
      sickness_history: sicknessHistory || null,
      special_reqs: specialReqs || null,
    };


    if (!givenName || !familyName) {
      alert("Nome e cognome sono obbligatori");
      return;
    }

    if (codiceFiscale && !/^[A-Z0-9]{11,16}$/.test(codiceFiscale)) {
      alert("Codice fiscale non sembra valido (controlla formato).");
      return;
    }

    try {
      await create.mutateAsync(payload);
      onClose();
    } catch (err) {
      console.error(err);
    }
  }


  const errMsg =
    create.error?.response?.data?.detail ||
    create.error?.message ||
    null;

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
          Crea Person + Patient
        </button>
        <button
          type="button"
          className="pill"
          onClick={() => setMode("patientOnly")}
          style={{
            cursor: "pointer",
            borderColor: mode === "patientOnly" ? "rgba(37,99,235,.35)" : undefined,
          }}
        >
          Solo Patient (ho già person_id)
        </button>
      </div>

      {mode === "withPerson" ? (
        <div className="card" style={{ padding: 12 }}>
          <div className="cardTitle">Dati persona</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <label>
              <small>Nome</small>
              <input className="search" style={{ width: "100%" }} value={givenName} onChange={(e) => setGivenName(e.target.value)} />
            </label>
            <label>
              <small>Cognome</small>
              <input className="search" style={{ width: "100%" }} value={familyName} onChange={(e) => setFamilyName(e.target.value)} />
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

            <label>
              <small>Telefono</small>
              <input className="search" style={{ width: "100%" }} value={phone} onChange={(e) => setPhone(e.target.value)} />
            </label>
            <label>
              <small>Data nascita</small>
              <input type="date" className="search" style={{ width: "100%" }} value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
            </label>
            <label>
              <small>Genere</small>
              <select className="search" style={{ width: "100%" }} value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="male">male</option>
                <option value="female">female</option>
                <option value="other">other</option>
              </select>
            </label>
          </div>
        </div>
      ) : (
        <div className="card" style={{ padding: 12 }}>
          <div className="cardTitle">Associa a persona esistente</div>
          <label>
            <small>person_id</small>
            <input className="search" style={{ width: "100%" }} value={personId} onChange={(e) => setPersonId(e.target.value)} placeholder="UUID della persona" />
          </label>
        </div>
      )}

      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Dati paziente</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label>
            <small>Data accettazione</small>
            <input type="date" className="search" style={{ width: "100%" }} value={acceptedDate} onChange={(e) => setAcceptedDate(e.target.value)} />
          </label>
          <label>
            <small>Allergie (separate da virgola)</small>
            <input className="search" style={{ width: "100%" }} value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="es: Polline, Lattosio" />
          </label>
          <label>
            <small>Prescrizioni (separate da virgola)</small>
            <input className="search" style={{ width: "100%" }} value={prescriptions} onChange={(e) => setPrescriptions(e.target.value)} placeholder="es: Aspirina, Tachipirina" />
          </label>
          <label style={{ gridColumn: "1 / -1" }}>
            <small>Storia clinica</small>
            <textarea className="search" style={{ width: "100%", height: 90 }} value={sicknessHistory} onChange={(e) => setSicknessHistory(e.target.value)} />
          </label>
          <label style={{ gridColumn: "1 / -1" }}>
            <small>Richieste speciali</small>
            <textarea className="search" style={{ width: "100%", height: 70 }} value={specialReqs} onChange={(e) => setSpecialReqs(e.target.value)} />
          </label>
        </div>
      </div>

      {errMsg ? <div style={{ color: "crimson" }}>{String(errMsg)}</div> : null}

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button type="button" onClick={onClose} className="pill" style={{ cursor: "pointer" }}>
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
          }}
          disabled={create.isPending}
        >
          {create.isPending ? "Salvataggio..." : "Crea paziente"}
        </button>
      </div>
    </form>
  );
}
