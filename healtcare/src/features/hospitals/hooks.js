import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createHospital,
  deleteHospital,
  listHospitals,
  updateHospital,
} from "./api";

export function useHospitals() {
  return useQuery({
    queryKey: ["hospitals"],
    queryFn: listHospitals,
  });
}

export function useCreateHospital() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createHospital(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["hospitals"] }),
  });
}

export function useUpdateHospital() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ hospitalId, payload }) =>
      updateHospital(hospitalId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["hospitals"] }),
  });
}

export function useDeleteHospital() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ hospitalId }) => deleteHospital(hospitalId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["hospitals"] }),
  });
}

