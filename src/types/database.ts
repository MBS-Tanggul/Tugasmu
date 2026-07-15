// ============================================================
// TYPES untuk skema EXISTING (hybrid) + ADVANCED MASTER DATA
// ============================================================

export type StaffRole = 'admin' | 'guru';
export type AssignmentType = 'pilihan_ganda' | 'esai' | 'file';
export type SubmissionStatus = 'belum_kumpul' | 'sedang_mengerjakan' | 'sudah_kumpul' | 'telat' | 'sudah_dinilai';
export type AttachmentEntityType = 'assignment' | 'submission';
export type SemesterType = 'ganjil' | 'genap';
export type StudentStatus = 'aktif' | 'nonaktif' | 'lulus' | 'keluar';
export type StaffStatus = 'aktif' | 'nonaktif' | 'cuti';

// -------------------- MASTER DATA --------------------
export interface Profile {
  id: string;
  nama: string;
  role: StaffRole;
  nip?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  birth_date?: string | null;
  gender?: 'L' | 'P' | null;
  status: StaffStatus;
  avatar_url?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface AcademicYear {
  id: string;
  name: string;           // e.g., "2024/2025"
  start_date: string;
  end_date: string;
  is_active: boolean;
  semester: SemesterType;
  created_at: string;
  updated_at?: string;
}

export interface GradeLevel {
  id: string;
  code: string;           // X, XI, XII
  name: string;           // Kelas 10, 11, 12
  order_index: number;
  created_at: string;
}

export interface Class {
  id: string;
  nama_kelas: string;     // X-A, XI-B, XII-C
  grade_level_id: string;
  academic_year_id: string;
  wali_kelas_id: string | null;
  max_students: number;
  room_number?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface Subject {
  id: string;
  nama_mapel: string;
  code?: string | null;       // Kode mapel: MTK, BIND, BING, IPA, IPS
  category?: string | null;   // Wajib, Pilihan, Muatan Lokal
  description?: string | null;
  credits?: number | null;    // SKS
  created_at: string;
  updated_at?: string;
}

export interface SubjectAssignment {
  id: string;
  subject_id: string;
  teacher_id: string;
  class_id: string;
  academic_year_id: string;
  semester: SemesterType;
  schedule?: ScheduleItem[];  // JSON array of schedule items
  created_at: string;
  updated_at?: string;
}

export interface ScheduleItem {
  day: number;        // 1=Senin, 2=Selasa, ..., 6=Sabtu
  start_time: string; // HH:mm
  end_time: string;   // HH:mm
  room?: string;
}

export interface Student {
  id: string;
  nama: string;
  nis: string;              // NIS (Nomor Induk Siswa)
  nisn?: string | null;     // NISN Nasional
  kode_reg: string;         // Kode registrasi login
  pin_hash: string;
  kelas_id: string;
  academic_year_id: string;
  nisn?: string | null;
  nis?: string | null;
  nisn?: string | null;
  birth_date?: string | null;
  birth_place?: string | null;
  gender?: 'L' | 'P' | null;
  religion?: string | null;
  address?: string | null;
  phone?: string | null;
  parent_name?: string | null;
  parent_phone?: string | null;
  parent_email?: string | null;
  enrollment_date?: string | null;
  status: StudentStatus;
  is_active: boolean;
  avatar_url?: string | null;
  created_at: string;
  updated_at?: string;
  // legacy fields for compatibility
  kelas_id: string;
}

export interface StudentSession {
  id: string;
  student_id: string;
  token: string;
  expires_at: string;
  created_at: string;
}

// -------------------- TEACHER SUBJECTS (baru) --------------------
export interface TeacherSubject {
  id: string;
  teacher_id: string;
  subject_id: string;
  class_id: string;
  semester: string;
  school_year: string;
  created_at: string;
}

// -------------------- ASSIGNMENTS --------------------
export interface Assignment {
  id: string;
  subject_id: string;
  kelas_id: string;
  academic_year_id: string;
  semester: SemesterType;
  tipe_tugas: AssignmentType;
  judul: string;
  deskripsi: string | null;
  deadline: string;
  max_score: number;
  weight?: number | null;       // bobot nilai
  allow_late_submission: boolean;
  late_penalty?: number | null; // persen potongan per hari
  created_by: string;
  created_at: string;
  updated_at?: string;
}

export interface QuizQuestion {
  id: string;
  assignment_id: string;
  pertanyaan: string;
  poin: number;
  urutan: number;
  explanation?: string | null;
  created_at: string;
}

export interface QuizOption {
  id: string;
  question_id: string;
  opsi_text: string;
  is_correct: boolean;
  urutan: number;
}

// -------------------- SUBMISSIONS --------------------
export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  file_url: string | null;
  file_name: string | null;
  jawaban_text: string | null;
  submitted_at: string | null;
  status: SubmissionStatus;
  nilai: number | null;
  feedback: string | null;
  graded_at: string | null;
  graded_by: string | null;
  created_at: string;
  updated_at?: string;
}

export interface QuizAnswer {
  id: string;
  submission_id: string;
  question_id: string;
  selected_option_id: string | null;
  answer_text?: string | null;
  is_correct: boolean;
  poin_diperoleh: number;
}

// -------------------- ATTACHMENTS (baru) --------------------
export interface Attachment {
  id: string;
  file_url: string;
  file_name: string;
  file_size: number;
  file_type: string;
  entity_type: AttachmentEntityType;
  entity_id: string;
  uploader_id: string;
  created_at: string;
}

// -------------------- VIEWS --------------------
export interface VAssignment {
  id: string;
  title: string;
  description: string | null;
  type: AssignmentType;
  deadline: string;
  due_date: string;
  created_at: string;
  updated_at: string | null;
  subject_name: string;
  subject_id: string;
  class_name: string;
  class_id: string;
  teacher_name: string;
  total_submissions: number;
  graded_count: number;
  academic_year_name: string;
  semester: string;
}

export interface VSubmission {
  id: string;
  assignment_id: string;
  student_id: string;
  submitted_at: string | null;
  content: string | null;
  file_url: string | null;
  file_name: string | null;
  status: SubmissionStatus;
  score: number | null;
  feedback: string | null;
  graded_at: string | null;
  graded_by: string | null;
  created_at: string;
  assignment_title: string;
  due_date: string;
  subject_name: string;
  class_name: string;
  student_name: string;
  student_code: string;
  graded_by_name: string | null;
}

// Extended views with joins
export interface VClass extends Class {
  grade_level_name?: string;
  grade_level_code?: string;
  academic_year_name?: string;
  wali_kelas_nama?: string;
  student_count?: number;
  subject_count?: number;
}

export interface VSubject extends Subject {
  teacher_name?: string;
  class_name?: string;
  class_count?: number;
  student_count?: number;
}

export interface VStudent extends Student {
  kelas_nama?: string;
  grade_level_name?: string;
  academic_year_name?: string;
}

export interface VSubjectAssignment extends SubjectAssignment {
  subject_name?: string;
  teacher_name?: string;
  class_name?: string;
  academic_year_name?: string;
}

export interface VProfile extends Profile {
  subject_count?: number;
  class_count?: number;
}
