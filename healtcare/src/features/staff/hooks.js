import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createStaff,
  deleteStaff,
  listStaffWithPerson,
  updateStaff,
} from "./api";

export function useStaffWithPerson() {
  return useQuery({
    queryKey: ["staff", "with-person"],
    queryFn: listStaffWithPerson,
  });
}

export function useCreateStaff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createStaff(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["staff", "with-person"] }),
  });
}

export function useUpdateStaff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ personId, payload }) => updateStaff(personId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["staff", "with-person"] }),
  });
}

export function useDeleteStaff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ personId }) => deleteStaff(personId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["staff", "with-person"] }),
  });
}
