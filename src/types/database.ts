// ============================================================
// TYPES untuk skema EXISTING (hybrid)
// ============================================================

export type StaffRole = 'admin' | 'guru';
export type AssignmentType = 'pilihan_ganda' | 'esai' | 'file';
export type SubmissionStatus = 'belum_kumpul' | 'sedang_mengerjakan' | 'sudah_kumpul' | 'telat' | 'sudah_dinilai';
export type AttachmentEntityType = 'assignment' | 'submission';

// -------------------- MASTER DATA --------------------
export interface Profile {
  id: string;
  nama: string;
  role: StaffRole;
  created_at: string;
  updated_at?: string;
}

export interface Class {
  id: string;
  nama_kelas: string;
  wali_kelas_id: string | null;
  created_at: string;
  updated_at?: string;
}

export interface Subject {
  id: string;
  nama_mapel: string;
  guru_id: string;
  kelas_id: string;
  created_at: string;
  updated_at?: string;
}

export interface Student {
  id: string;
  nama: string;
  kode_reg: string;
  pin_hash: string;
  kelas_id: string;
  is_active: boolean;
  created_at: string;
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
  tipe_tugas: AssignmentType;
  judul: string;
  deskripsi: string | null;
  deadline: string;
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
