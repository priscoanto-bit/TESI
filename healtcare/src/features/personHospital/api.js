import { http } from "../../api/http";

export async function listPersonHospitals() {
  const { data } = await http.get("/person-hospital");
  return data;
}

export async function getPersonHospital(personId, hospitalId) {
  const { data } = await http.get(
    `/person-hospital/${personId}/${hospitalId}`
  );
  return data;
}

export async function createPersonHospital(payload) {
  const { data } = await http.post("/person-hospital", payload);
  return data;
}

export async function updatePersonHospital(personId, hospitalId, payload) {
  const { data } = await http.put(
    `/person-hospital/${personId}/${hospitalId}`,
    payload
  );
  return data;
}

export async function deletePersonHospital(personId, hospitalId) {
  const { data } = await http.delete(
    `/person-hospital/${personId}/${hospitalId}`
  );
  return data;
}
