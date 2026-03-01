export function normalizePersonHospital(row) {
  const person =
    row?.person ??
    row?.person_id ??
    row?.personId ??
    row?.person?.id ??
    null;
  const hospital =
    row?.hospital ??
    row?.hospital_id ??
    row?.hospitalId ??
    row?.hospital?.id ??
    null;

  const personId =
    typeof person === "string" ? person : person?.id ?? person?.person_id ?? null;
  const hospitalId =
    typeof hospital === "string"
      ? hospital
      : hospital?.id ?? hospital?.hospital_id ?? null;

  return {
    personId,
    hospitalId,
    relationType: row?.relation_type ?? row?.relationType ?? null,
    raw: row,
  };
}

export function buildPersonHospitalIndex(rows) {
  const personToHospitals = new Map();
  const hospitalToPersons = new Map();

  (rows ?? []).forEach((row) => {
    const { personId, hospitalId } = normalizePersonHospital(row);
    if (!personId || !hospitalId) return;

    if (!personToHospitals.has(personId)) {
      personToHospitals.set(personId, new Set());
    }
    personToHospitals.get(personId).add(hospitalId);

    if (!hospitalToPersons.has(hospitalId)) {
      hospitalToPersons.set(hospitalId, new Set());
    }
    hospitalToPersons.get(hospitalId).add(personId);
  });

  return { personToHospitals, hospitalToPersons };
}

export function getHospitalIdsForPerson(personToHospitals, personId) {
  if (!personId || !personToHospitals) return [];
  const set = personToHospitals.get(personId);
  return set ? Array.from(set) : [];
}

export function mergeHospitalIds(...entries) {
  const set = new Set();
  entries.forEach((entry) => {
    if (!entry) return;
    if (Array.isArray(entry)) {
      entry.forEach((id) => {
        if (id) set.add(id);
      });
      return;
    }
    if (typeof entry === "string") {
      set.add(entry);
    }
  });
  return Array.from(set);
}

export function formatHospitalNames(hospitalIds, hospitalsById) {
  if (!hospitalIds || hospitalIds.length === 0) return "";
  const names = hospitalIds
    .map((id) => {
      const hospital = hospitalsById?.get(id);
      return hospital?.name || id;
    })
    .filter(Boolean);
  return names.length ? names.join(", ") : "";
}
