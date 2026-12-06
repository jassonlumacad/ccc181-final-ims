import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import PatientLayout from './components/PatientLayout';
import PatientDashboard from './pages/PatientDashboard';
import BookAppointment from './pages/BookAppointment';
import PatientHistory from './pages/PatientHistory';
import PatientDocuments from './pages/PatientDocuments';
import PatientProfile from './pages/PatientProfile';
import AdminLogin from './pages/AdminLogin';
import AdminRoute from './components/AdminRoute';
import AdminLayout from './components/AdminLayout';
import AdminDashboard from './pages/AdminDashboard';
import AdminAppointments from './pages/AdminAppointments';
import AdminAppointmentDetails from './pages/AdminAppointmentDetails';
import AdminConsultationForm from './pages/AdminConsultationForm';
import AdminConsultationPrint from './pages/AdminConsultationPrint';
import AdminChangePassword from './pages/AdminChangePassword';
import AdminPlaceholder from './pages/AdminPlaceholder';
import AdminPatients from './pages/AdminPatients';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Patient side */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/patient" element={<PatientLayout />}>
          <Route path="dashboard" element={<PatientDashboard />} />
          <Route path="book" element={<BookAppointment />} />
          <Route path="history" element={<PatientHistory />} />
          <Route path="documents" element={<PatientDocuments />} />
          <Route path="profile" element={<PatientProfile />} />
        </Route>

        {/* Admin side */}
        <Route path="/admin/login" element={<AdminLogin />} />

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
          <Route path="medicines" element={<AdminPlaceholder title="Medicine Inventory" />} />
          <Route path="documents" element={<AdminPlaceholder title="Document Issuance" />} />
          <Route path="password" element={<AdminChangePassword />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}