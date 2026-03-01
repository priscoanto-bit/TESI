import { http } from "../../api/http";

export async function listStaffWithPerson() {
  const { data } = await http.get("/staff/with-person");
  return data;
}

export async function createStaff(payload) {
  const { data } = await http.post("/staff", payload);
  return data;
}

export async function updateStaff(personId, payload) {
  const { data } = await http.put(`/staff/${personId}`, payload);
  return data;
}

export async function deleteStaff(personId) {
  const { data } = await http.delete(`/staff/${personId}`);
  return data;
}
