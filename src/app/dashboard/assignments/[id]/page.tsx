'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getAssignment, getCurrentProfile, createSubmission, getSubmissions, getMySubmission, getQuizQuestionsWithOptions } from '@/lib/api';
import { formatDate, getTimeRemaining, getStatusLabel, getAssignmentTypeLabel } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Loading';
import type { Profile, VAssignment, VSubmission, QuizQuestion, QuizOption } from '@/types/database';
import { ArrowLeft, Clock, Send, BookOpen, Users, AlertTriangle, CheckCircle, Play, Upload, FileText, Paperclip } from 'lucide-react';
import Link from 'next/link';

interface QuestionWithOptions extends QuizQuestion {
  options: QuizOption[];
}

export default function AssignmentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [assignment, setAssignment] = useState<VAssignment | null>(null);
  const [submissions, setSubmissions] = useState<VSubmission[]>([]);
  const [mySubmission, setMySubmission] = useState<VSubmission | null>(null);
  const [jawaban, setJawaban] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [questions, setQuestions] = useState<QuestionWithOptions[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [studentId, setStudentId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function load() {
      const p = await getCurrentProfile();
      setProfile(p);
      const a = await getAssignment(params.id as string);
      setAssignment(a);
      if (a) {
        if (p?.role === 'guru' || p?.role === 'admin') {
          setSubmissions(await getSubmissions(a.id));
        }
        if (a.type === 'pilihan_ganda') {
          const qs = await getQuizQuestionsWithOptions(a.id);
          setQuestions(qs);
        }
      }
      setLoading(false);
    }
    load();
  }, [params.id]);

  useEffect(() => {
    async function loadStudentSubmission() {
      if (!profile && assignment) {
        const match = document.cookie.match(/(?:^|;\s*)student_token=([^;]*)/);
        if (match) {
          const { data: session } = await supabase
            .from('student_sessions')
            .select('student_id')
            .eq('token', match[1])
            .single();
          if (session) {
            setStudentId(session.student_id);
            const sub = await getMySubmission(assignment.id, session.student_id);
            setMySubmission(sub);
          }
        }
      }
    }
    loadStudentSubmission();
  }, [profile, assignment]);

  useEffect(() => {
    if (!loading) {
      requestAnimationFrame(() => setMounted(true));
    }
  }, [loading]);

  if (loading) return <Spinner />;
  if (!assignment) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Tugas tidak ditemukan</p>
        <Link href="/dashboard/assignments" className="text-blue-600 hover:text-blue-500 mt-2 inline-block">Kembali</Link>
      </div>
    );
  }

  const pastDue = new Date(assignment.deadline) < new Date();
  const isStudent = !profile && !!studentId;

  async function handleSubmitEssay(e: React.FormEvent) {
    e.preventDefault();
    if (!assignment || !studentId) return;
    setSubmitting(true);

    await createSubmission({
      assignment_id: assignment.id,
      student_id: studentId,
      jawaban_text: jawaban,
      submitted_at: new Date().toISOString(),
      status: 'sudah_kumpul',
      file_url: null,
      file_name: null,
      nilai: null,
      feedback: null,
      graded_by: null,
      graded_at: null,
    });

    setSubmitting(false);
    window.location.reload();
  }

  async function handleSubmitFile() {
    if (!assignment || !studentId || !selectedFile) return;
    setSubmitting(true);

    const fileExt = selectedFile.name.split('.').pop();
    const filePath = `submissions/${assignment.id}/${studentId}_${Date.now()}.${fileExt}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('files')
      .upload(filePath, selectedFile);

    if (uploadError || !uploadData) {
      alert('Gagal upload file');
      setSubmitting(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('files')
      .getPublicUrl(filePath);

    await createSubmission({
      assignment_id: assignment.id,
      student_id: studentId,
      jawaban_text: null,
      submitted_at: new Date().toISOString(),
      status: 'sudah_kumpul',
      file_url: publicUrl,
      file_name: selectedFile.name,
      nilai: null,
      feedback: null,
      graded_by: null,
      graded_at: null,
    });

    setSubmitting(false);
    window.location.reload();
  }

  async function handleSubmitQuiz() {
    if (!assignment || !studentId) return;
    setSubmitting(true);

    let correct = 0;
    const quizAns = questions.map(q => {
      const selected = quizAnswers[q.id] || null;
      const correctOpt = q.options.find(o => o.is_correct);
      const isCorrect = selected === correctOpt?.id;
      if (isCorrect) correct++;
      return {
        question_id: q.id,
        selected_option_id: selected,
        is_correct: isCorrect,
        poin_diperoleh: isCorrect ? (q.poin || 0) : 0,
      };
    });

    const { data: sub } = await supabase
      .from('submissions')
      .insert({
        assignment_id: assignment.id,
        student_id: studentId,
        submitted_at: new Date().toISOString(),
        status: 'sudah_kumpul',
      })
      .select()
      .single();

    if (sub) {
      const totalPoin = quizAns.reduce((sum, a) => sum + a.poin_diperoleh, 0);
      const maxPoin = questions.reduce((sum, q) => sum + (q.poin || 0), 0);
      const nilai = maxPoin > 0 ? Math.round((totalPoin / maxPoin) * 100) : 0;

      await supabase.from('quiz_answers').insert(
        quizAns.map(a => ({ ...a, submission_id: sub.id }))
      );

      await supabase
        .from('submissions')
        .update({ nilai, status: 'sudah_dinilai', graded_at: new Date().toISOString() })
        .eq('id', sub.id);
    }

    setSubmitting(false);
    window.location.reload();
  }

  const gradedCount = submissions.filter(s => s.score !== null).length;

  function renderStudentForm() {
    if (mySubmission) {
      return (
        <div className="premium-card" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s' }}>
          <div className="premium-card-header">
            <h2 className="text-sm font-semibold text-gray-900">Pengumpulan Saya</h2>
          </div>
          <div className="premium-card-body">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Status</span>
                <span className={mySubmission.status === 'sudah_dinilai' ? 'badge-green' : mySubmission.status === 'telat' ? 'badge-red' : 'badge-blue'}>
                  {getStatusLabel(mySubmission.status)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Dikumpulkan</span>
                <span className="text-sm text-gray-900">{formatDate(mySubmission.submitted_at)}</span>
              </div>
              {mySubmission.file_url && (
                <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
                  <Paperclip size={14} className="text-blue-600" />
                  <a href={mySubmission.file_url} target="_blank" className="text-sm text-blue-600 hover:underline">
                    {mySubmission.file_name || 'Lihat file'}
                  </a>
                </div>
              )}
              {mySubmission.score !== null && (
                <div className="flex justify-between items-center border-t pt-3">
                  <span className="text-sm text-muted-foreground">Nilai</span>
                  <span className="text-2xl font-bold text-gray-900">{mySubmission.score}</span>
                </div>
              )}
              {mySubmission.feedback && (
                <div className="border-t pt-3">
                  <p className="text-xs text-muted-foreground mb-1">Feedback:</p>
                  <p className="text-sm text-gray-900 whitespace-pre-wrap">{mySubmission.feedback}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (pastDue) {
      return (
        <div className="premium-card" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s' }}>
          <div className="premium-card-body text-center py-8">
            <AlertTriangle size={32} className="text-red-400 mx-auto mb-3" />
            <p className="text-gray-900 font-medium">Tenggat sudah lewat</p>
            <p className="text-sm text-gray-500 mt-1">Tidak bisa mengumpulkan tugas</p>
          </div>
        </div>
      );
    }

    switch (assignment.type) {
      case 'pilihan_ganda':
        return (
          <div className="premium-card" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s' }}>
            <div className="premium-card-header">
              <h2 className="text-sm font-semibold text-gray-900">Ujian Pilihan Ganda</h2>
            </div>
            <div className="premium-card-body text-center py-8">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <BookOpen size={32} className="text-blue-600" />
              </div>
              <p className="text-gray-900 font-semibold text-lg mb-2">{questions.length} Soal Pilihan Ganda</p>
              <p className="text-sm text-gray-500 mb-6">
                Ujian akan dilakukan secara fullscreen dengan timer. Pastikan koneksi stabil.
              </p>
              <Button
                onClick={() => window.open(`/exam/${assignment.id}`, '_blank')}
                icon={<Play size={16} />}
                size="lg"
              >
                Mulai Ujian
              </Button>
            </div>
          </div>
        );

      case 'esai':
        return (
          <div className="premium-card" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s' }}>
            <div className="premium-card-header">
              <h2 className="text-sm font-semibold text-gray-900">Kumpulkan Tugas Esai</h2>
            </div>
            <div className="premium-card-body">
              <form onSubmit={handleSubmitEssay} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Jawaban</label>
                  <textarea value={jawaban} onChange={e => setJawaban(e.target.value)}
                    className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[200px]"
                    placeholder="Tulis jawaban esai di sini..." required />
                </div>
                <Button type="submit" disabled={submitting} icon={<Send size={16} />}>
                  {submitting ? 'Mengirim...' : 'Kumpulkan'}
                </Button>
              </form>
            </div>
          </div>
        );

      case 'file':
        return (
          <div className="premium-card" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s' }}>
            <div className="premium-card-header">
              <h2 className="text-sm font-semibold text-gray-900">Upload File Tugas</h2>
            </div>
            <div className="premium-card-body">
              <div className="space-y-4">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all"
                >
                  <Upload size={32} className="text-gray-400 mx-auto mb-3" />
                  <p className="text-sm font-medium text-gray-700">
                    {selectedFile ? selectedFile.name : 'Klik untuk upload file'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    PDF, DOC, DOCX, ZIP max 10MB
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.zip,.rar,.jpg,.png"
                    onChange={e => setSelectedFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </div>
                {selectedFile && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <FileText size={20} className="text-blue-600" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{selectedFile.name}</p>
                      <p className="text-xs text-gray-500">{(selectedFile.size / 1024 / 1024).toFixed(1)} MB</p>
                    </div>
                    <Button type="button" onClick={handleSubmitFile} disabled={submitting} icon={<Send size={16} />}>
                      {submitting ? 'Upload...' : 'Kumpulkan'}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
    }
  }

  return (
    <div>
      <div className="mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <Link href="/dashboard/assignments" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-gray-900 mb-3 transition-colors">
          <ArrowLeft size={14} /> Kembali ke Tugas
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
            <BookOpen size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">{assignment.title}</h1>
            <p className="text-sm text-gray-500">Detail tugas dan pengumpulan</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Assignment Info */}
          <div className="premium-card" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s' }}>
            <div className="premium-card-body">
              <div className="flex items-center justify-between mb-4">
                <span className="badge-purple">{getAssignmentTypeLabel(assignment.type)}</span>
                <span className={pastDue ? 'badge-red' : 'badge-green'}>
                  {pastDue ? 'Ditutup' : getTimeRemaining(assignment.deadline)}
                </span>
              </div>
              <div className="flex flex-wrap gap-4 text-sm mb-4">
                <span className="text-muted-foreground">Kelas: <strong className="text-gray-900">{assignment.class_name}</strong></span>
                <span className="text-muted-foreground">Mapel: <strong className="text-gray-900">{assignment.subject_name}</strong></span>
                <span className="text-muted-foreground">Guru: <strong className="text-gray-900">{assignment.teacher_name}</strong></span>
                <span className="text-muted-foreground">Pengumpulan: <strong className="text-gray-900">{assignment.total_submissions}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-sm mb-4 p-3 bg-gray-50 rounded-lg">
                <Clock size={16} className={pastDue ? 'text-red-500' : 'text-muted-foreground'} />
                <span className={pastDue ? 'text-red-600 font-medium' : 'text-gray-600'}>
                  {pastDue ? 'Tenggat telah lewat' : `Tenggat: ${formatDate(assignment.deadline)}`}
                </span>
              </div>
              {assignment.description && (
                <div className="border-t pt-4">
                  <h3 className="font-medium text-gray-900 mb-2">Deskripsi</h3>
                  <p className="text-gray-600 whitespace-pre-wrap">{assignment.description}</p>
                </div>
              )}
            </div>
          </div>

          {/* Student section */}
          {isStudent && renderStudentForm()}
        </div>

        {/* Sidebar: Teacher view */}
        <div className="space-y-6">
          {profile && (profile?.role === 'guru' || profile?.role === 'admin') && (
            <div className="premium-card" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s' }}>
              <div className="premium-card-header">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-gray-900">Pengumpulan</h2>
                  <span className="text-xs text-muted-foreground">{submissions.length} siswa</span>
                </div>
              </div>
              <div className="premium-card-body">
                {submissions.length === 0 ? (
                  <p className="text-gray-500 text-center py-4 text-sm">Belum ada pengumpulan</p>
                ) : (
                  <div className="space-y-2">
                    {submissions.map((s) => (
                      <Link key={s.id} href={`/dashboard/submissions/${s.id}`}
                        className="block p-3 rounded-lg hover:bg-gray-50 border border-gray-100 transition-all hover:border-gray-200">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium text-gray-900 text-sm">{s.student_name}</p>
                          {s.score !== null && <CheckCircle size={14} className="text-emerald-500" />}
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">{formatDate(s.submitted_at)}</span>
                          <span className={s.status === 'sudah_dinilai' ? 'badge-green' : s.status === 'telat' ? 'badge-red' : 'badge-blue'}>
                            {getStatusLabel(s.status)}
                          </span>
                        </div>
                        {s.score !== null && (
                          <p className="text-xs font-bold text-gray-900 mt-1">Nilai: {s.score}</p>
                        )}
                      </Link>
                    ))}
                  </div>
                )}
                {submissions.length > 0 && (
                  <div className="mt-4 pt-3 border-t text-center">
                    <p className="text-xs text-muted-foreground">{gradedCount}/{submissions.length} sudah dinilai</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
