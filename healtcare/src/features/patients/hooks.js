import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listPatientsWithPerson, createPatient, updatePatient } from "./api";

export function usePatientsWithPerson() {
  return useQuery({
    queryKey: ["patients", "with-person"],
    queryFn: listPatientsWithPerson,
  });
}

export function useCreatePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createPatient(payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["patients", "with-person"] }),
  });
}

export function useUpdatePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ personId, payload }) => updatePatient(personId, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["patients", "with-person"] }),
  });
}
