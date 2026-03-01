import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAppointment,
  deleteAppointment,
  listAppointmentsWithDetails,
  updateAppointment,
} from "./api";

export function useAppointmentsWithDetails() {
  return useQuery({
    queryKey: ["appointments", "with-details"],
    queryFn: listAppointmentsWithDetails,
  });
}

export function useCreateAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createAppointment(payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["appointments", "with-details"] }),
  });
}

export function useUpdateAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ appointmentId, payload }) =>
      updateAppointment(appointmentId, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["appointments", "with-details"] }),
  });
}

export function useDeleteAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ appointmentId }) => deleteAppointment(appointmentId),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["appointments", "with-details"] }),
  });
}
