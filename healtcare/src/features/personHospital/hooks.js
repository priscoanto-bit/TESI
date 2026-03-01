import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createPersonHospital,
  deletePersonHospital,
  getPersonHospital,
  listPersonHospitals,
  updatePersonHospital,
} from "./api";

export function usePersonHospitals() {
  return useQuery({
    queryKey: ["person-hospital"],
    queryFn: listPersonHospitals,
  });
}

export function usePersonHospital(personId, hospitalId, enabled = true) {
  return useQuery({
    queryKey: ["person-hospital", personId, hospitalId],
    queryFn: () => getPersonHospital(personId, hospitalId),
    enabled: Boolean(enabled && personId && hospitalId),
  });
}

export function useCreatePersonHospital() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createPersonHospital(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["person-hospital"] }),
  });
}

export function useUpdatePersonHospital() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ personId, hospitalId, payload }) =>
      updatePersonHospital(personId, hospitalId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["person-hospital"] }),
  });
}

export function useDeletePersonHospital() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ personId, hospitalId }) =>
      deletePersonHospital(personId, hospitalId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["person-hospital"] }),
  });
}
