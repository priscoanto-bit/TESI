import { http } from "../../api/http";

function buildParams(params) {
  const clean = {};
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    clean[key] = value;
  });
  return clean;
}

export async function getMedicalReport(reportId) {
  const { data } = await http.get(`/medical-reports/${reportId}`);
  return data;
}

export async function updateMedicalReport(reportId, payload) {
  const { data } = await http.put(`/medical-reports/${reportId}`, payload);
  return data;
}

export async function createMedicalReport(payload) {
  const { data } = await http.post("/medical-reports", payload);
  return data;
}

export async function signMedicalReport(reportId) {
  const { data } = await http.post(`/medical-reports/${reportId}/sign`);
  return data;
}

export async function annulMedicalReport(reportId, payload = {}) {
  const { data } = await http.post(
    `/medical-reports/${reportId}/annul`,
    payload
  );
  return data;
}

export async function rectifyMedicalReport(reportId, payload = {}) {
  const { data } = await http.post(
    `/medical-reports/${reportId}/rectify`,
    payload
  );
  return data;
}

export async function printMedicalReport(reportId) {
  const { data } = await http.get(`/medical-reports/${reportId}/print`);
  return data;
}

export async function listMedicalReports(params = {}) {
  const { data } = await http.get("/medical-reports", {
    params: buildParams(params),
  });
  return data;
}

export async function listMedicalReportsByPatient(patientPersonId, params = {}) {
  const { data } = await http.get(
    `/patients/${patientPersonId}/medical-reports`,
    { params: buildParams(params) }
  );
  return data;
}

export async function listMedicalReportsByAppointment(appointmentId, params = {}) {
  const { data } = await http.get(
    `/appointments/${appointmentId}/medical-reports`,
    { params: buildParams(params) }
  );
  return data;
}

export async function listMedicalReportsByStaff(staffPersonId, params = {}) {
  const { data } = await http.get(
    `/staff/${staffPersonId}/medical-reports`,
    { params: buildParams(params) }
  );
  return data;
}
