import { createBrowserRouter } from "react-router-dom";
import App from "../App.jsx";

import Dashboard from "../features/dashboard/Dashboard.jsx";
import { StaffList } from "../features/staff/pages/StaffList.jsx";
import { AppointmentsList } from "../features/appointments/pages/AppointmentsList.jsx";
import { PatientsList } from "../features/patients/pages/PatientsList.jsx";
import { HospitalsList } from "../features/hospitals/pages/HospitalsList.jsx";
import { HospitalsManage } from "../features/hospitals/pages/HospitalsManage.jsx";
import { DepartmentsList } from "../features/departments/pages/DepartmentsList.jsx";
import { DepartmentsManage } from "../features/departments/pages/DepartmentsManage.jsx";
import { DoctorsList } from "../features/doctors/pages/DoctorsList.jsx";
import { DoctorsManage } from "../features/doctors/pages/DoctorsManage.jsx";
import { MedicalReportsList } from "../features/medicalReports/pages/MedicalReportsList.jsx";

export const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      { path: "/", element: <Dashboard /> },
      { path: "/patients", element: <PatientsList /> },
      { path: "/staff", element: <StaffList /> },
      { path: "/appointments", element: <AppointmentsList /> },
      { path: "/hospitals", element: <HospitalsList /> },
      { path: "/hospitals/manage", element: <HospitalsManage /> },
      { path: "/departments", element: <DepartmentsList /> },
      { path: "/departments/manage", element: <DepartmentsManage /> },
      { path: "/doctors", element: <DoctorsList /> },
      { path: "/doctors/manage", element: <DoctorsManage /> },
      { path: "/referti", element: <MedicalReportsList /> },
    ],
  },
]);
