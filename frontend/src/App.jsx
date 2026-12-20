import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import PatientLayout from './components/PatientLayout';
import PatientDashboard from './pages/PatientDashboard';
import BookAppointment from './pages/BookAppointment';
import PatientHistory from './pages/PatientHistory';
import PatientRecords, { RecordDetails, RecordForm } from './pages/PatientRecords';
import PatientProfile from './pages/PatientProfile';
import PatientChangePassword from './pages/PatientChangePassword';
import AdminRoute from './components/AdminRoute';
import AdminLayout from './components/AdminLayout';
import AdminDashboard from './pages/AdminDashboard';
import AdminAppointments from './pages/AdminAppointments';
import AdminAppointmentDetails from './pages/AdminAppointmentDetails';
import AdminConsultationForm from './pages/AdminConsultationForm';
import AdminConsultationPrint from './pages/AdminConsultationPrint';
import AdminChangePassword from './pages/AdminChangePassword';
import AdminPatients from './pages/AdminPatients';
import AdminMedicines from './pages/AdminMedicines';
import AdminMedicineForm from './pages/AdminMedicineForm';
import AdminMedicineIssue from './pages/AdminMedicineIssue';
import AdminDocuments from './pages/AdminDocuments';
import RoleRoute from './components/RoleRoute';
import DentistLayout from './components/DentistLayout';
import DentistDashboard from './pages/DentistDashboard';
import DentistAppointments from './pages/DentistAppointments';
import DentistAppointmentDetails from './pages/DentistAppointmentDetails';
import DentistPatients from './pages/DentistPatients';
import DentistPatientProfile from './pages/DentistPatientProfile';
import StaffLayout from './components/StaffLayout';
import ClerkDashboard from './pages/ClerkDashboard';
import ClerkAppointments from './pages/ClerkAppointments';
import ClerkAppointmentDetails from './pages/ClerkAppointmentDetails';
import ClerkUpdatePatient from './pages/ClerkUpdatePatient';
import StaffPatients from './pages/StaffPatients';
import StaffPatientProfile from './pages/StaffPatientProfile';
import NurseDashboard from './pages/NurseDashboard';
import NurseAppointments from './pages/NurseAppointments';
import NurseAppointmentDetails from './pages/NurseAppointmentDetails';
import NurseConsultationForm from './pages/NurseConsultationForm';
import NurseConsultationDetails from './pages/NurseConsultationDetails';
import PhysicianDashboard from './pages/PhysicianDashboard';
import PhysicianAppointments from './pages/PhysicianAppointments';
import PhysicianAppointmentDetails from './pages/PhysicianAppointmentDetails';
import PhysicianConsultationForm from './pages/PhysicianConsultationForm';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public landing page, then the login page */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<Navigate to="/login" replace />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Patient side */}
        <Route path="/patient" element={<PatientLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<PatientDashboard />} />
          <Route path="book" element={<BookAppointment />} />
          <Route path="history" element={<PatientHistory />} />
          <Route path="documents" element={<PatientRecords />} />
          <Route path="documents/:id" element={<RecordDetails />} />
          <Route path="documents/:id/form" element={<RecordForm />} />
          <Route path="profile" element={<PatientProfile />} />
          <Route path="password" element={<PatientChangePassword />} />
        </Route>

        {/* Dentist side */}
        <Route
          path="/dentist"
          element={
            <RoleRoute role="dentist">
              <DentistLayout />
            </RoleRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DentistDashboard />} />
          <Route path="appointments" element={<DentistAppointments />} />
          <Route path="appointments/:email/:id" element={<DentistAppointmentDetails />} />
          <Route path="patients" element={<DentistPatients />} />
          <Route path="patients/:email" element={<DentistPatientProfile />} />
          <Route path="password" element={<PatientChangePassword />} />
        </Route>

        {/* Clerk side */}
        <Route
          path="/clerk"
          element={
            <RoleRoute role="clerk">
              <StaffLayout role="clerk" base="/clerk" profileKey="ck.profileName" />
            </RoleRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ClerkDashboard />} />
          <Route path="appointments" element={<ClerkAppointments />} />
          <Route path="appointments/:email/:id" element={<ClerkAppointmentDetails />} />
          <Route path="appointments/:email/:id/update" element={<ClerkUpdatePatient />} />
          <Route path="patients" element={<StaffPatients base="/clerk" titleKey="ck.recTitle" />} />
          <Route path="patients/:email" element={<StaffPatientProfile base="/clerk" />} />
          <Route path="password" element={<PatientChangePassword />} />
        </Route>

        {/* Nurse side */}
        <Route
          path="/nurse"
          element={
            <RoleRoute role="nurse">
              <StaffLayout role="nurse" base="/nurse" profileKey="nu.profileName" />
            </RoleRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<NurseDashboard />} />
          <Route path="appointments" element={<NurseAppointments />} />
          <Route path="appointments/:email/:id" element={<NurseAppointmentDetails />} />
          <Route path="appointments/:email/:id/consultation" element={<NurseConsultationForm />} />
          <Route path="patients" element={<StaffPatients base="/nurse" titleKey="dn.records" />} />
          <Route path="patients/:email" element={<StaffPatientProfile base="/nurse" consultView />} />
          <Route path="patients/:email/consultation/:id" element={<NurseConsultationDetails base="/nurse" />} />
          <Route path="password" element={<PatientChangePassword />} />
        </Route>

        {/* Physician side */}
        <Route
          path="/physician"
          element={
            <RoleRoute role="doctor">
              <StaffLayout role="doctor" base="/physician" profileKey="ph.profileName" />
            </RoleRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<PhysicianDashboard />} />
          <Route path="appointments" element={<PhysicianAppointments />} />
          <Route path="appointments/:email/:id" element={<PhysicianAppointmentDetails />} />
          <Route path="appointments/:email/:id/consultation" element={<PhysicianConsultationForm />} />
          <Route path="patients" element={<StaffPatients base="/physician" titleKey="dn.records" />} />
          <Route path="patients/:email" element={<StaffPatientProfile base="/physician" consultView />} />
          <Route path="patients/:email/consultation/:id" element={<NurseConsultationDetails base="/physician" />} />
          <Route path="documents" element={<AdminDocuments defaultIssuer="Infirmary Physician" />} />
          <Route path="password" element={<PatientChangePassword />} />
        </Route>

        {/* Staff / admin side */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="appointments" element={<AdminAppointments />} />
          <Route path="appointments/:email/:id" element={<AdminAppointmentDetails />} />
          <Route path="appointments/:email/:id/consultation" element={<AdminConsultationForm />} />
          <Route path="appointments/:email/:id/print" element={<AdminConsultationPrint />} />
          <Route path="patients" element={<AdminPatients />} />
          <Route path="medicines" element={<AdminMedicines />} />
          <Route path="medicines/new" element={<AdminMedicineForm />} />
          <Route path="medicines/issue" element={<AdminMedicineIssue />} />
          <Route path="medicines/:id/edit" element={<AdminMedicineForm />} />
          <Route path="documents" element={<AdminDocuments />} />
          <Route path="password" element={<AdminChangePassword />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}