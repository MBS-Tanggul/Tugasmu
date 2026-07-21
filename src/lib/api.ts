import { supabase } from './supabase';
import type {
  Profile, Class, Subject, Student, TeacherSubject, SubjectAssignment,
  Assignment, Submission, Attachment, QuizQuestion, QuizOption, QuizAnswer,
  VAssignment, VSubmission, AcademicYear, GradeLevel, VClass, VSubject,
  VStudent, VSubjectAssignment, VProfile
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
  if (error) return { data: null, error };

  const user = data.user;
  let role = (user?.user_metadata?.role as string) || '';

  // Fallback: coba ambil dari profiles kalau metadata kosong
  if (!role && user) {
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();
      role = profile?.role || '';
    } catch {
      // profiles query gagal — role tetap kosong
    }
  }

  return { data: { ...data, role }, error: null };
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

// Get questions with options in one call
export async function getQuizQuestionsWithOptions(assignmentId: string): Promise<(QuizQuestion & { options: QuizOption[] })[]> {
  const { data: questions } = await supabase
    .from('quiz_questions')
    .select('*')
    .eq('assignment_id', assignmentId)
    .order('urutan');

  if (!questions) return [];

  const questionsWithOptions = await Promise.all(
    questions.map(async (q) => {
      const options = await getQuizOptions(q.id);
      return { ...q, options };
    })
  );

  return questionsWithOptions;
}

// Submit quiz: creates submission + quiz_answers, auto-calculates score for pilihan_ganda
export async function submitQuiz(
  assignmentId: string,
  studentId: string,
  answers: { question_id: string; selected_option_id: string | null; answer_text?: string | null }[],
  tipeTugas: string
) {
  // 1. Create submission
  const { data: submission, error: subError } = await supabase
    .from('submissions')
    .insert({
      assignment_id: assignmentId,
      student_id: studentId,
      submitted_at: new Date().toISOString(),
      status: 'sudah_kumpul',
      jawaban_text: null,
      file_url: null,
      file_name: null,
    })
    .select()
    .single();

  if (subError || !submission) return { data: null, error: subError || new Error('Gagal membuat submission') };

  // 2. For pilihan_ganda, fetch correct options to calculate score
  let totalPoin = 0;
  let maxPoin = 0;

  if (tipeTugas === 'pilihan_ganda') {
    const { data: questions } = await supabase
      .from('quiz_questions')
      .select('*, quiz_options(*)')
      .eq('assignment_id', assignmentId);

    if (questions) {
      for (const answer of answers) {
        const question = questions.find(q => q.id === answer.question_id);
        if (!question) continue;

        const correctOption = (question.quiz_options as any[]).find((o: any) => o.is_correct);
        const isCorrect = answer.selected_option_id === correctOption?.id;
        const poin = isCorrect ? (question.poin || 0) : 0;

        totalPoin += poin;
        maxPoin += question.poin || 0;
      }
    }
  }

  // For essay, don't auto-calculate
  const nilai = tipeTugas === 'pilihan_ganda' ? (maxPoin > 0 ? Math.round((totalPoin / maxPoin) * 100) : null) : null;
  const status = tipeTugas === 'pilihan_ganda' ? 'sudah_dinilai' : 'sudah_kumpul';

  // 3. Insert quiz_answers
  const quizAnswers = answers.map(a => ({
    submission_id: submission.id,
    question_id: a.question_id,
    selected_option_id: a.selected_option_id,
    answer_text: a.answer_text || null,
    is_correct: false, // will be updated below
    poin_diperoleh: 0,
  }));

  const { data: insertedAnswers, error: ansError } = await supabase
    .from('quiz_answers')
    .insert(quizAnswers)
    .select();

  if (ansError) return { data: null, error: ansError };

  // 4. Update quiz_answers with is_correct for pilihan_ganda
  if (tipeTugas === 'pilihan_ganda') {
    const { data: questions } = await supabase
      .from('quiz_questions')
      .select('*, quiz_options(*)')
      .eq('assignment_id', assignmentId);

    if (questions && insertedAnswers) {
      for (const insertedAns of insertedAnswers) {
        const question = questions.find(q => q.id === insertedAns.question_id);
        if (!question) continue;
        const correctOption = (question.quiz_options as any[]).find((o: any) => o.is_correct);
        const isCorrect = insertedAns.selected_option_id === correctOption?.id;
        const poin = isCorrect ? (question.poin || 0) : 0;

        await supabase
          .from('quiz_answers')
          .update({ is_correct: isCorrect, poin_diperoleh: poin })
          .eq('id', insertedAns.id);
      }
    }
  }

  // 5. Update submission with nilai and status
  if (nilai !== null) {
    await supabase
      .from('submissions')
      .update({ nilai, status })
      .eq('id', submission.id);
  }

  return { data: { ...submission, nilai, status }, error: null };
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

// ==================== ACADEMIC YEAR ====================
export async function getAcademicYears(): Promise<AcademicYear[]> {
  const { data } = await supabase
    .from('academic_years')
    .select('*')
    .order('start_date', { ascending: false });
  return data || [];
}

export async function getActiveAcademicYear(): Promise<AcademicYear | null> {
  const { data } = await supabase
    .from('academic_years')
    .select('*')
    .eq('is_active', true)
    .maybeSingle();
  return data;
}

export async function createAcademicYear(ay: Omit<AcademicYear, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('academic_years')
    .insert(ay)
    .select()
    .single();
  return { data, error };
}

export async function updateAcademicYear(id: string, updates: Partial<AcademicYear>) {
  const { data, error } = await supabase
    .from('academic_years')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

export async function deleteAcademicYear(id: string) {
  const { error } = await supabase.from('academic_years').delete().eq('id', id);
  return { error };
}

export async function setActiveAcademicYear(id: string) {
  await supabase.from('academic_years').update({ is_active: false }).neq('id', id);
  const { data, error } = await supabase
    .from('academic_years')
    .update({ is_active: true })
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

// ==================== GRADE LEVEL ====================
export async function getGradeLevels(): Promise<GradeLevel[]> {
  const { data } = await supabase
    .from('grade_levels')
    .select('*')
    .order('order_index');
  return data || [];
}

export async function createGradeLevel(gl: Omit<GradeLevel, 'id' | 'created_at'>) {
  const { data, error } = await supabase
    .from('grade_levels')
    .insert(gl)
    .select()
    .single();
  return { data, error };
}

export async function updateGradeLevel(id: string, updates: Partial<GradeLevel>) {
  const { data, error } = await supabase
    .from('grade_levels')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

export async function deleteGradeLevel(id: string) {
  const { error } = await supabase.from('grade_levels').delete().eq('id', id);
  return { error };
}

// ==================== CLASSES (Enhanced) ====================
export async function getClassesWithDetails(academicYearId?: string): Promise<VClass[]> {
  let query = supabase
    .from('classes')
    .select(`
      *,
      grade_level:grade_levels(*),
      academic_year:academic_years(*),
      wali_kelas:profiles(nama),
      students:students(count)
    `)
    .order('nama_kelas');

  if (academicYearId) query = query.eq('academic_year_id', academicYearId);

  const { data } = await query;
  return (data || []).map(cls => ({
    ...cls,
    grade_level_name: cls.grade_level?.name,
    grade_level_code: cls.grade_level?.code,
    academic_year_name: cls.academic_year?.name,
    wali_kelas_nama: cls.wali_kelas?.nama,
    student_count: cls.students?.[0]?.count || 0,
  }));
}
export async function getSubjectAssignments(academicYearId?: string): Promise<VSubjectAssignment[]> {
  let query = supabase
    .from('subject_assignments')
    .select(`
      *,
      subject:subjects(nama_mapel),
      teacher:profiles(nama),
      class:classes(nama_kelas),
      academic_year:academic_years(name)
    `)
    .order('created_at', { ascending: false });

  if (academicYearId) query = query.eq('academic_year_id', academicYearId);

  const { data } = await query;
  return (data || []).map(sa => ({
    ...sa,
    subject_name: sa.subject?.nama_mapel,
    teacher_name: sa.teacher?.nama,
    class_name: sa.class?.nama_kelas,
    academic_year_name: sa.academic_year?.name,
  }));
}

export async function createSubjectAssignment(sa: Omit<SubjectAssignment, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('subject_assignments')
    .insert(sa)
    .select()
    .single();
  return { data, error };
}

export async function updateSubjectAssignment(id: string, updates: Partial<SubjectAssignment>) {
  const { data, error } = await supabase
    .from('subject_assignments')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

export async function deleteSubjectAssignment(id: string) {
  const { error } = await supabase.from('subject_assignments').delete().eq('id', id);
  return { error };
}

export async function bulkCreateStudents(students: Omit<Student, 'id' | 'created_at' | 'updated_at'>[]) {
  const { data, error } = await supabase
    .from('students')
    .insert(students)
    .select();
  return { data, error };
}
