import { http } from "../../api/http";

export async function listPatientsWithPerson() {
  const { data } = await http.get("/patients/with-person");
  return data;
}

export async function createPatient(payload) {
  const { data } = await http.post("/patients", payload);
  return data;
}

export async function updatePatient(personId, payload) {
  const { data } = await http.put(`/patients/${personId}`, payload);
  return data;
}
