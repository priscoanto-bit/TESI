import { http } from "../../api/http";

export async function listAppointmentsWithDetails() {
  const { data } = await http.get("/appointments/with-details");
  return data;
}

export async function createAppointment(payload) {
  const { data } = await http.post("/appointments", payload);
  return data;
}

export async function updateAppointment(appointmentId, payload) {
  const { data } = await http.put(`/appointments/${appointmentId}`, payload);
  return data;
}

export async function deleteAppointment(appointmentId) {
  const { data } = await http.delete(`/appointments/${appointmentId}`);
  return data;
}
