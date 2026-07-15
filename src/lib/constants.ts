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
};

export const SEMESTERS = ['Ganjil', 'Genap'];
export const GRADE_LEVELS = ['10', '11', '12'];
export const ASSIGNMENT_TYPES = [
  { value: 'pilihan_ganda', label: 'Pilihan Ganda' },
  { value: 'esai', label: 'Esai' },
  { value: 'file', label: 'File' },
];
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
