import { walkInEn, walkInTl } from './walkInTranslations';
export const clerkEn = {
  'ck.profileName': 'Infirmary Clerk',

  /* Dashboard */
  'ck.dashTitle': 'Clerk Dashboard',
  'ck.statToday': 'Today\'s Appointments',
  'ck.statPatients': 'Total Patients',
  'ck.statWeek': '+{n} this week',
  'ck.statDocs': 'Documents Issued',
  'ck.noToday': 'No appointments today.',
  'ck.qaManage': 'Manage Appointments',
  'ck.qaWalkIn': 'Register Walk-in Patient',
  'ck.qaRecords': 'View Patient Records',

  /* Appointment list */
  'ck.apptTitle': 'Appointment Management',
  'ck.walkInBtn': 'Register Walk-in',
  'ck.today': 'Today',
  'ck.noAppts': 'No appointments found.',
  'ck.walkInSaved': 'Walk-in recorded.',
  'ck.visit.walkin': 'Walk-in',
  'ck.visit.emergency': 'Emergency',

  /* Record walk-in */
  'ck.wiTitle': 'Record Walk-in',
  'ck.wiSub': 'Add a patient who arrived without a booking.',
  'ck.wiPatient': 'Patient',
  'ck.wiPatientPh': 'Select patient',
  'ck.wiVisitType': 'Visit Type',
  'ck.wiVisitPh': 'Walk-in / Emergency',
  'ck.wiPurpose': 'Purpose of Visit',
  'ck.wiPurposePh': 'Select purpose',
  'ck.wiDental': 'Dental service',
  'ck.wiDentalPh': 'Select dental service',
  'ck.wiReason': 'Reason for Visit',
  'ck.wiReasonPh': 'e.g. Headache and fever',
  'ck.wiNote': 'Date and time are set to the current time for walk-ins.',
  'ck.wiSubmit': 'Record Walk-in',
  'ck.errPatient': 'Please select a patient.',
  'ck.errVisit': 'Please select a visit type.',
  'ck.errDental': 'Please select a dental service.',
  'ck.errReason': 'Please enter the reason for the visit.',

  /* Appointment details */
  'ck.visitType': 'Visit Type',
  'ck.noShowReason': 'No-show reason',
  'ck.doneTitle': 'Mark as Completed?',
  'ck.doneText': 'Are you sure you want to mark this appointment as completed?',
  'ck.doneNote': 'This will update the appointment status to Completed.',
  'ck.doneConfirm': 'Confirm Completion',
  'ck.nsTitle': 'Mark as No-Show?',
  'ck.nsText': 'Confirm that the patient did not attend the scheduled appointment.',
  'ck.nsReason': 'Reason',
  'ck.nsPh': 'Enter reason, if known.',
  'ck.nsNote': 'The appointment will be recorded as No-Show.',
  'ck.nsConfirm': 'Confirm No-Show',
  'ck.infoSaved': 'Patient information updated.',

  /* Update patient information */
  'ck.upTitle': 'Update Patient Information',
  'ck.upSub': 'Please review and update the patient\'s information.',
  'ck.personal': 'Personal Information',
  'ck.idLabel': 'Student / Employee ID',
  'ck.emergency': 'Emergency Contact',
  'ck.contactName': 'Contact Name',
  'ck.contactNumber': 'Contact Number',
  'ck.contactInfo': 'Contact Information',
  'ck.save': 'Save Changes',
  'ck.lockedHint': 'This field cannot be changed.',
  'ck.emailLocked': 'The email is the patient\'s login, so it cannot be changed here.',

    /* Patient records */
  'ck.recTitle': 'Patient Records',
  ...walkInEn,
};

export const clerkTl = {
  'ck.profileName': 'Klerk ng Infirmary',

  /* Dashboard */
  'ck.dashTitle': 'Dashboard ng Klerk',
  'ck.statToday': 'Mga Appointment Ngayon',
  'ck.statPatients': 'Kabuuang Pasyente',
  'ck.statWeek': '+{n} ngayong linggo',
  'ck.statDocs': 'Mga Naibigay na Dokumento',
  'ck.noToday': 'Walang appointment ngayon.',
  'ck.qaManage': 'Pamahalaan ang mga Appointment',
  'ck.qaWalkIn': 'Irehistro ang Walk-in na Pasyente',
  'ck.qaRecords': 'Tingnan ang mga Record ng Pasyente',

  /* Appointment list */
  'ck.apptTitle': 'Pamamahala ng Appointment',
  'ck.walkInBtn': 'Magrehistro ng Walk-in',
  'ck.today': 'Ngayon',
  'ck.noAppts': 'Walang nahanap na appointment.',
  'ck.walkInSaved': 'Naitala na ang walk-in.',
  'ck.visit.walkin': 'Walk-in',
  'ck.visit.emergency': 'Emergency',

  /* Record walk-in */
  'ck.wiTitle': 'Itala ang Walk-in',
  'ck.wiSub': 'Magdagdag ng pasyenteng dumating nang walang booking.',
  'ck.wiPatient': 'Pasyente',
  'ck.wiPatientPh': 'Pumili ng pasyente',
  'ck.wiVisitType': 'Uri ng Pagbisita',
  'ck.wiVisitPh': 'Walk-in / Emergency',
  'ck.wiPurpose': 'Dahilan ng Pagbisita',
  'ck.wiPurposePh': 'Pumili ng dahilan',
  'ck.wiDental': 'Serbisyong dental',
  'ck.wiDentalPh': 'Pumili ng serbisyong dental',
  'ck.wiReason': 'Dahilan ng Pagbisita',
  'ck.wiReasonPh': 'hal. Sakit ng ulo at lagnat',
  'ck.wiNote': 'Ang petsa at oras ay awtomatikong itatakda sa kasalukuyang oras para sa mga walk-in.',
  'ck.wiSubmit': 'Itala ang Walk-in',
  'ck.errPatient': 'Pumili ng pasyente.',
  'ck.errVisit': 'Pumili ng uri ng pagbisita.',
  'ck.errDental': 'Pumili ng serbisyong dental.',
  'ck.errReason': 'Ilagay ang dahilan ng pagbisita.',

  /* Appointment details */
  'ck.visitType': 'Uri ng Pagbisita',
  'ck.noShowReason': 'Dahilan ng hindi pagsipot',
  'ck.doneTitle': 'Markahan bilang Tapos?',
  'ck.doneText': 'Sigurado ka bang gusto mong markahang tapos na ang appointment na ito?',
  'ck.doneNote': 'Gagawing Tapos na ang katayuan ng appointment.',
  'ck.doneConfirm': 'Kumpirmahin ang Pagtatapos',
  'ck.nsTitle': 'Markahan bilang Hindi Sumipot?',
  'ck.nsText': 'Kumpirmahing hindi dumalo ang pasyente sa naka-iskedyul na appointment.',
  'ck.nsReason': 'Dahilan',
  'ck.nsPh': 'Ilagay ang dahilan, kung alam.',
  'ck.nsNote': 'Itatala ang appointment bilang Hindi Sumipot.',
  'ck.nsConfirm': 'Kumpirmahin ang Hindi Pagsipot',
  'ck.infoSaved': 'Na-update ang impormasyon ng pasyente.',

  /* Update patient information */
  'ck.upTitle': 'I-update ang Impormasyon ng Pasyente',
  'ck.upSub': 'Pakisuri at i-update ang impormasyon ng pasyente.',
  'ck.personal': 'Personal na Impormasyon',
  'ck.idLabel': 'ID ng Estudyante / Empleyado',
  'ck.emergency': 'Contact sa Oras ng Emergency',
  'ck.contactName': 'Pangalan ng Contact',
  'ck.contactNumber': 'Numero ng Contact',
  'ck.contactInfo': 'Impormasyon sa Pakikipag-ugnayan',
  'ck.save': 'I-save ang mga Pagbabago',
  'ck.lockedHint': 'Hindi maaaring baguhin ang field na ito.',
  'ck.emailLocked': 'Ang email ang login ng pasyente, kaya hindi ito mababago rito.',

  /* Patient records */
  'ck.recTitle': 'Mga Record ng Pasyente',
  ...walkInTl,
};