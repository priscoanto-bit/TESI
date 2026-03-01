import { http } from "../../api/http";

export async function listDepartments() {
  const { data } = await http.get("/departments");
  return data;
}

export async function createDepartment(payload) {
  const { data } = await http.post("/departments", payload);
  return data;
}

export async function updateDepartment(departmentId, payload) {
  const { data } = await http.put(`/departments/${departmentId}`, payload);
  return data;
}

export async function deleteDepartment(departmentId) {
  const { data } = await http.delete(`/departments/${departmentId}`);
  return data;
}

