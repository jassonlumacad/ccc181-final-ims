import { useParams } from 'react-router-dom';
import { getAllAppointments } from './appointmentStore';

// Reads :email and :id from the URL and finds that appointment
export function useAppointment() {
  const { email: rawEmail, id } = useParams();
  const email = decodeURIComponent(rawEmail || '');
  const appt = getAllAppointments().find((a) => a.email === email && String(a.id) === String(id)) || null;
  return { email, id, appt };
}