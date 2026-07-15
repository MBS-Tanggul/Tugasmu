import { supabase } from './supabase';
import type {
  Profile, Class, Subject, Student, TeacherSubject,
  Assignment, Submission, Attachment, QuizQuestion, QuizOption, QuizAnswer,
  VAssignment, VSubmission
} from '@/types/database';

// ==================== AUTH (Custom — Students) ====================
export async function studentLogin(kodeReg: string, pin: string) {
  const { data: student, error } = await supabase
    .from('students')
    .select('*')
    .eq('kode_reg', kodeReg)
    .eq('is_active', true)
    .single();

  if (error || !student) return { data: null, error: new Error('Kode registrasi tidak ditemukan') };

  // Verifikasi PIN (pastikan pin_hash di DB adalah hash)
  const { data: verifyData, error: verifyError } = await supabase.rpc('verify_student_pin', {
    p_student_id: student.id,
    p_pin: pin,
  });

  if (verifyError || !verifyData) {
    return { data: null, error: new Error('PIN salah') };
  }

  return { data: student, error: null };
}

export async function staffLogin(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { data, error };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error };
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return data;
}

// ==================== PROFILES (Staff) ====================
export async function getProfiles(role?: string): Promise<Profile[]> {
  let query = supabase.from('profiles').select('*');
  if (role) query = query.eq('role', role);
  const { data } = await query.order('nama');
  return data || [];
}

export async function updateProfile(id: string, updates: Partial<Profile>) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

// ==================== STUDENTS ====================
export async function getStudents(kelasId?: string): Promise<Student[]> {
  let query = supabase.from('students').select('*');
  if (kelasId) query = query.eq('kelas_id', kelasId);
  const { data } = await query.order('nama');
  return data || [];
}

export async function getStudent(id: string): Promise<Student | null> {
  const { data } = await supabase
    .from('students')
    .select('*')
    .eq('id', id)
    .single();
  return data;
}

export async function createStudent(student: Omit<Student, 'id' | 'created_at'>) {
  const { data, error } = await supabase
    .from('students')
    .insert(student)
    .select()
    .single();
  return { data, error };
}

export async function updateStudent(id: string, updates: Partial<Student>) {
  const { data, error } = await supabase
    .from('students')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

export async function deleteStudent(id: string) {
  const { error } = await supabase.from('students').delete().eq('id', id);
  return { error };
}

// ==================== CLASSES ====================
export async function getClasses(): Promise<Class[]> {
  const { data } = await supabase
    .from('classes')
    .select('*')
    .order('nama_kelas');
  return data || [];
}

export async function createClass(cls: Omit<Class, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('classes')
    .insert(cls)
    .select()
    .single();
  return { data, error };
}

export async function updateClass(id: string, updates: Partial<Class>) {
  const { data, error } = await supabase
    .from('classes')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

export async function deleteClass(id: string) {
  const { error } = await supabase.from('classes').delete().eq('id', id);
  return { error };
}

// ==================== SUBJECTS ====================
export async function getSubjects(): Promise<Subject[]> {
  const { data } = await supabase
    .from('subjects')
    .select('*')
    .order('nama_mapel');
  return data || [];
}

export async function createSubject(subject: Omit<Subject, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('subjects')
    .insert(subject)
    .select()
    .single();
  return { data, error };
}

export async function updateSubject(id: string, updates: Partial<Subject>) {
  const { data, error } = await supabase
    .from('subjects')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

export async function deleteSubject(id: string) {
  const { error } = await supabase.from('subjects').delete().eq('id', id);
  return { error };
}

// ==================== TEACHER SUBJECTS ====================
export async function getTeacherSubjects(): Promise<TeacherSubject[]> {
  const { data } = await supabase
    .from('teacher_subjects')
    .select('*')
    .order('created_at', { ascending: false });
  return data || [];
}

// ==================== ASSIGNMENTS ====================
export async function getAssignments(): Promise<VAssignment[]> {
  const { data } = await supabase
    .from('v_assignments')
    .select('*')
    .order('deadline', { ascending: false });
  return data || [];
}

export async function getAssignment(id: string): Promise<VAssignment | null> {
  const { data } = await supabase
    .from('v_assignments')
    .select('*')
    .eq('id', id)
    .single();
  return data;
}

export async function createAssignment(
  assignment: Omit<Assignment, 'id' | 'created_at' | 'updated_at'>
) {
  const { data, error } = await supabase
    .from('assignments')
    .insert(assignment)
    .select()
    .single();
  return { data, error };
}

export async function updateAssignment(id: string, updates: Partial<Assignment>) {
  const { data, error } = await supabase
    .from('assignments')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

export async function deleteAssignment(id: string) {
  const { error } = await supabase.from('assignments').delete().eq('id', id);
  return { error };
}

// ==================== QUIZ ====================
export async function getQuizQuestions(assignmentId: string): Promise<QuizQuestion[]> {
  const { data } = await supabase
    .from('quiz_questions')
    .select('*')
    .eq('assignment_id', assignmentId)
    .order('urutan');
  return data || [];
}

export async function getQuizOptions(questionId: string): Promise<QuizOption[]> {
  const { data } = await supabase
    .from('quiz_options')
    .select('*')
    .eq('question_id', questionId)
    .order('urutan');
  return data || [];
}

export async function createQuizQuestion(
  question: Omit<QuizQuestion, 'id' | 'created_at'>
) {
  const { data, error } = await supabase
    .from('quiz_questions')
    .insert(question)
    .select()
    .single();
  return { data, error };
}

export async function createQuizOptions(options: Omit<QuizOption, 'id'>[]) {
  const { data, error } = await supabase
    .from('quiz_options')
    .insert(options)
    .select();
  return { data, error };
}

// ==================== SUBMISSIONS ====================
export async function getSubmissions(assignmentId?: string): Promise<VSubmission[]> {
  let query = supabase.from('v_submissions').select('*');
  if (assignmentId) query = query.eq('assignment_id', assignmentId);
  const { data } = await query.order('submitted_at', { ascending: false });
  return data || [];
}

export async function getMySubmission(assignmentId: string, studentId: string): Promise<VSubmission | null> {
  const { data } = await supabase
    .from('v_submissions')
    .select('*')
    .eq('assignment_id', assignmentId)
    .eq('student_id', studentId)
    .maybeSingle();
  return data;
}

export async function createSubmission(
  submission: Omit<Submission, 'id' | 'created_at' | 'updated_at'>
) {
  const { data, error } = await supabase
    .from('submissions')
    .insert(submission)
    .select()
    .single();
  return { data, error };
}

export async function gradeSubmission(
  id: string,
  nilai: number,
  feedback: string,
  gradedBy: string
) {
  const { data, error } = await supabase
    .from('submissions')
    .update({ nilai, feedback, graded_by: gradedBy })
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

// ==================== QUIZ ANSWERS ====================
export async function submitQuizAnswers(answers: Omit<QuizAnswer, 'id'>[]) {
  const { data, error } = await supabase
    .from('quiz_answers')
    .insert(answers)
    .select();
  return { data, error };
}

export async function getQuizAnswers(submissionId: string): Promise<QuizAnswer[]> {
  const { data } = await supabase
    .from('quiz_answers')
    .select('*')
    .eq('submission_id', submissionId);
  return data || [];
}

// ==================== ATTACHMENTS ====================
export async function uploadFile(
  bucket: string,
  path: string,
  file: File
): Promise<string | null> {
  const { data } = await supabase.storage
    .from(bucket)
    .upload(path, file);
  if (!data) return null;

  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path);

  return publicUrl;
}

export async function createAttachment(
  attachment: Omit<Attachment, 'id' | 'created_at'>
) {
  const { data, error } = await supabase
    .from('attachments')
    .insert(attachment)
    .select()
    .single();
  return { data, error };
}
