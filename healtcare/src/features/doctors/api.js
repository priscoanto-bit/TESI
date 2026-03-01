import { http } from "../../api/http";

export async function listDoctorProfiles() {
  const { data } = await http.get("/doctor-profile");
  return data;
}

export async function createDoctorProfile(payload) {
  const { data } = await http.post("/doctor-profile", payload);
  return data;
}

export async function updateDoctorProfile(staffPersonId, payload) {
  const { data } = await http.put(`/doctor-profile/${staffPersonId}`, payload);
  return data;
}

export async function deleteDoctorProfile(staffPersonId) {
  const { data } = await http.delete(`/doctor-profile/${staffPersonId}`);
  return data;
}
