export function normalizePatientWithPerson(row) {
  const person = row?.person ?? {};
  const patient = row?.patient ?? {};

  const fiscalCode =
    person.codice_fiscale ??
    patient.codice_fiscale ??
    person.fiscal_code ??
    patient.fiscal_code ??
    null;

  const personId = patient.person_id ?? person.id ?? null;

  return {
    id: personId,
    personId,

    // display
    fullName: `${person.given_name ?? ""} ${person.family_name ?? ""}`.trim(),
    phone: person.phone ?? null,
    birthDate: person.birth_date ?? null,
    gender: person.gender ?? null,
    fiscalCode,
    acceptedDate: patient.accepted_date ?? null,

    allergies: Array.isArray(patient.allergies) ? patient.allergies : [],
    prescriptions: Array.isArray(patient.prescriptions) ? patient.prescriptions : [],

    // dettagli extra
    sicknessHistory: patient.sickness_history ?? null,
    specialReqs: patient.special_reqs ?? null,

    // utile per modal (se ti servirà)
    rawPerson: person,
    rawPatient: patient,
  };
}
