import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  annulMedicalReport,
  createMedicalReport,
  getMedicalReport,
  listMedicalReports,
  listMedicalReportsByAppointment,
  listMedicalReportsByPatient,
  listMedicalReportsByStaff,
  printMedicalReport,
  rectifyMedicalReport,
  signMedicalReport,
  updateMedicalReport,
} from "./api";

export function useMedicalReport(reportId, enabled = true) {
  return useQuery({
    queryKey: ["medical-reports", reportId],
    queryFn: () => getMedicalReport(reportId),
    enabled: Boolean(enabled && reportId),
  });
}

export function useMedicalReportsList(filters = {}) {
  const {
    patientPersonId,
    appointmentId,
    staffPersonId,
    status,
    type,
    from,
    to,
    limit,
    offset,
  } = filters;

  const source = patientPersonId
    ? "patient"
    : appointmentId
    ? "appointment"
    : staffPersonId
    ? "staff"
    : "all";

  return useQuery({
    queryKey: [
      "medical-reports",
      "list",
      source,
      patientPersonId ?? "",
      appointmentId ?? "",
      staffPersonId ?? "",
      status ?? "",
      type ?? "",
      from ?? "",
      to ?? "",
      limit ?? "",
      offset ?? "",
    ],
    queryFn: () => {
      if (source === "patient") {
        return listMedicalReportsByPatient(patientPersonId, {
          status,
          type,
          from,
          to,
          limit,
          offset,
        });
      }
      if (source === "appointment") {
        return listMedicalReportsByAppointment(appointmentId, { limit, offset });
      }
      if (source === "staff") {
        return listMedicalReportsByStaff(staffPersonId, { limit, offset });
      }
      return listMedicalReports({ status, type, from, to, limit, offset });
    },
    enabled: Boolean(source),
  });
}

export function useUpdateMedicalReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, payload }) => updateMedicalReport(reportId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["medical-reports"] }),
  });
}

export function useCreateMedicalReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createMedicalReport(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["medical-reports"] }),
  });
}

export function useSignMedicalReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId }) => signMedicalReport(reportId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["medical-reports"] }),
  });
}

export function useAnnulMedicalReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, payload }) => annulMedicalReport(reportId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["medical-reports"] }),
  });
}

export function useRectifyMedicalReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, payload }) =>
      rectifyMedicalReport(reportId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["medical-reports"] }),
  });
}

export function usePrintMedicalReport() {
  return useMutation({
    mutationFn: ({ reportId }) => printMedicalReport(reportId),
  });
}
