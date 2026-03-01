import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createDepartment,
  deleteDepartment,
  listDepartments,
  updateDepartment,
} from "./api";

export function useDepartments() {
  return useQuery({
    queryKey: ["departments"],
    queryFn: listDepartments,
  });
}

export function useCreateDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createDepartment(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["departments"] }),
  });
}

export function useUpdateDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ departmentId, payload }) =>
      updateDepartment(departmentId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["departments"] }),
  });
}

export function useDeleteDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ departmentId }) => deleteDepartment(departmentId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["departments"] }),
  });
}

