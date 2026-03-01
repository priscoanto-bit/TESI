export function normalizeMedicalReport(row) {
  const report = row ?? {};
  return {
    id: report.id ?? report.report_id ?? null,
    patientPersonId: report.patient_person_id ?? report.patientPersonId ?? null,
    authorStaffPersonId:
      report.author_staff_person_id ?? report.authorStaffPersonId ?? null,
    appointmentId: report.appointment_id ?? report.appointmentId ?? null,
    hospitalId: report.hospital_id ?? report.hospitalId ?? null,
    departmentId: report.department_id ?? report.departmentId ?? null,
    reportType: report.report_type ?? report.reportType ?? null,
    title: report.title ?? null,
    protocolNumber: report.protocol_number ?? report.protocolNumber ?? null,
    performedAt: report.performed_at ?? report.performedAt ?? null,
    clinicalQuestion: report.clinical_question ?? report.clinicalQuestion ?? null,
    findingsText: report.findings_text ?? report.findingsText ?? null,
    conclusionText: report.conclusion_text ?? report.conclusionText ?? null,
    status: report.status ?? null,
    signedAt: report.signed_at ?? report.signedAt ?? null,
    signedBy: report.signed_by ?? report.signedBy ?? null,
    signatureHash: report.signature_hash ?? report.signatureHash ?? null,
    replacesReportId: report.replaces_report_id ?? report.replacesReportId ?? null,
    annulReason: report.annul_reason ?? report.annulReason ?? null,
    annulledAt: report.annulled_at ?? report.annulledAt ?? null,
    annulledBy: report.annulled_by ?? report.annulledBy ?? null,
    createdAt: report.created_at ?? report.createdAt ?? null,
    updatedAt: report.updated_at ?? report.updatedAt ?? null,
    raw: report,
  };
}
