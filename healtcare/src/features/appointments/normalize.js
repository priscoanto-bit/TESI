export function normalizeAppointmentWithDetails(row) {
  const appt = row?.appointment ?? {};
  const patient = row?.patient ?? null;
  const staff = row?.staff ?? null;
  const department = row?.department ?? null;
  const hospital = row?.hospital ?? null;

  const patientName =
    patient?.full_name ||
    `${patient?.given_name ?? ""} ${patient?.family_name ?? ""}`.trim() ||
    "-";

  // staff potrebbe essere null: teniamo "-" in modo pulito
  const staffName = staff
    ? (staff.full_name ||
        `${staff.given_name ?? ""} ${staff.family_name ?? ""}`.trim() ||
        staff.email ||
        "-")
    : "-";

  return {
    id: appt.id,
    startAt: appt.start_at ?? appt.starts_at ?? null,
    endAt: appt.end_at ?? appt.ends_at ?? null,
    status: appt.status ?? null,
    reason: appt.reason ?? null,
    notes: appt.notes ?? null,

    patientId:
      appt.patient_person_id ??
      appt.patient_id ??
      patient?.id ??
      patient?.person_id ??
      null,
    patientName,
    patientPhone: patient?.phone ?? null,

    staffId:
      appt.staff_person_id ?? appt.staff_id ?? staff?.id ?? staff?.person_id ?? null,
    staffName,

    departmentId: appt.department_id ?? department?.id ?? null,
    departmentName: department?.name ?? null,

    hospitalId: appt.hospital_id ?? hospital?.id ?? null,
    hospitalName: hospital?.name ?? null,

    rawAppointment: appt,
    rawPatient: patient,
    rawStaff: staff,
    rawDepartment: department,
    rawHospital: hospital,
  };
}
