import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createDoctorProfile,
  deleteDoctorProfile,
  listDoctorProfiles,
  updateDoctorProfile,
} from "./api";

export function useDoctorProfiles() {
  return useQuery({
    queryKey: ["doctor-profiles"],
    queryFn: listDoctorProfiles,
  });
}

export function useCreateDoctorProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createDoctorProfile(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["doctor-profiles"] }),
  });
}

export function useUpdateDoctorProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ staffPersonId, payload }) =>
      updateDoctorProfile(staffPersonId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["doctor-profiles"] }),
  });
}

export function useDeleteDoctorProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ staffPersonId }) => deleteDoctorProfile(staffPersonId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["doctor-profiles"] }),
  });
}

