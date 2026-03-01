import { http } from "../../api/http";

export async function listHospitals() {
  const { data } = await http.get("/hospitals");
  return data;
}

export async function createHospital(payload) {
  const { data } = await http.post("/hospitals", payload);
  return data;
}

export async function updateHospital(hospitalId, payload) {
  const { data } = await http.put(`/hospitals/${hospitalId}`, payload);
  return data;
}

export async function deleteHospital(hospitalId) {
  const { data } = await http.delete(`/hospitals/${hospitalId}`);
  return data;
}

