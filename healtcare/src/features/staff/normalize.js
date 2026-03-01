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

export function normalizeStaffWithPerson(row) {
  const staff = row?.staff ?? row ?? {};
  const person = row?.person ?? row?.person ?? row?.rawPerson ?? {};
  const doctorProfile = row?.doctor_profile ?? row?.doctorProfile ?? staff?.doctor_profile ?? null;

  const fullName =
    person?.full_name ||
    `${person?.given_name ?? person?.first_name ?? ""} ${person?.family_name ?? person?.last_name ?? ""}`.trim() ||
    "-";

  return {
    id: staff.person_id ?? person.id ?? null,
    personId: staff.person_id ?? person.id ?? null,

    fullName,
    email: person?.email ?? null,
    phone: person?.phone ?? null,
    birthDate: person?.birth_date ?? null,
    gender: person?.gender ?? null,
    fiscalCode:
      person?.codice_fiscale ??
      person?.fiscal_code ??
      staff?.codice_fiscale ??
      null,

    role: staff?.role ?? null,
    category: staff?.category ?? null,
    departmentId: staff?.department_id ?? null,
    joinedDate: staff?.joined_date ?? null,

    education: toArray(staff?.education),
    certifications: toArray(staff?.certifications),
    languages: toArray(staff?.languages),

    specialty: doctorProfile?.specialty ?? null,
    locations: toArray(doctorProfile?.locations),

    rawPerson: person,
    rawStaff: staff,
    rawDoctorProfile: doctorProfile,
  };
}
