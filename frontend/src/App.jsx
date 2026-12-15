import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import PatientLayout from './components/PatientLayout';
import PatientDashboard from './pages/PatientDashboard';
import BookAppointment from './pages/BookAppointment';
import PatientHistory from './pages/PatientHistory';
import PatientDocuments from './pages/PatientDocuments';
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

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* One welcome / login page for everyone */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/admin/login" element={<Navigate to="/" replace />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Patient side */}
        <Route path="/patient" element={<PatientLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<PatientDashboard />} />
          <Route path="book" element={<BookAppointment />} />
          <Route path="history" element={<PatientHistory />} />
          <Route path="documents" element={<PatientRecords />} />
          <Route path="documents/issued" element={<PatientDocuments />} />
          <Route path="documents/:id" element={<RecordDetails />} />
          <Route path="documents/:id/form" element={<RecordForm />} />
          <Route path="profile" element={<PatientProfile />} />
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