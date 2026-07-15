export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  ADMIN_DASHBOARD: '/dashboard/admin',
  TEACHER_DASHBOARD: '/dashboard/teacher',
  STUDENT_LOGIN: '/student/login',
  STUDENT_DASHBOARD: '/dashboard/student',
  ASSIGNMENTS: '/assignments',
  SUBMISSIONS: '/submissions',
  CLASSES: '/classes',
  SUBJECTS: '/subjects',
  STUDENTS: '/students',
  USERS: '/users',
  ACADEMIC_YEARS: '/academic-years',
  GRADE_LEVELS: '/grade-levels',
  SUBJECT_ASSIGNMENTS: '/subject-assignments',
  SCHEDULES: '/schedules',
  SETTINGS: '/settings',
  REPORTS: '/reports',
  NOTIFICATIONS: '/notifications',
  HELP: '/help',
};

export const SEMESTERS = ['ganjil', 'genap'];
export const GRADE_LEVELS = ['10', '11', '12'];
export const ASSIGNMENT_TYPES = [
  { value: 'pilihan_ganda', label: 'Pilihan Ganda' },
  { value: 'esai', label: 'Esai' },
  { value: 'file', label: 'File' },
];
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const SUBJECT_CATEGORIES = [
  { value: 'wajib', label: 'Wajib' },
  { value: 'pilihan', label: 'Pilihan' },
  { value: 'muatan_lokal', label: 'Muatan Lokal' },
];

export const STUDENT_STATUSES = [
  { value: 'aktif', label: 'Aktif' },
  { value: 'nonaktif', label: 'Nonaktif' },
  { value: 'lulus', label: 'Lulus' },
  { value: 'keluar', label: 'Keluar' },
];

export const STAFF_STATUSES = [
  { value: 'aktif', label: 'Aktif' },
  { value: 'nonaktif', label: 'Nonaktif' },
  { value: 'cuti', label: 'Cuti' },
];

export const DAYS = [
  { value: 1, label: 'Senin' },
  { value: 2, label: 'Selasa' },
  { value: 3, label: 'Rabu' },
  { value: 4, label: 'Kamis' },
  { value: 5, label: 'Jumat' },
  { value: 6, label: 'Sabtu' },
];

export const GENDERS = [
  { value: 'L', label: 'Laki-laki' },
  { value: 'P', label: 'Perempuan' },
];
