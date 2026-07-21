'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getAssignment, getQuizQuestionsWithOptions } from '@/lib/api';
import { getAssignmentTypeLabel } from '@/lib/utils';
import type { VAssignment, QuizQuestion, QuizOption } from '@/types/database';
import { AlertTriangle, CheckCircle, ChevronLeft, ChevronRight, Clock, Send, BookOpen, Loader2, Flag } from 'lucide-react';

interface QuestionWithOptions extends QuizQuestion {
  options: QuizOption[];
}

type AnswerMap = Record<string, { selected_option_id: string | null; answer_text?: string | null }>;

export default function ExamPage() {
  const params = useParams();
  const router = useRouter();
  const [assignment, setAssignment] = useState<VAssignment | null>(null);
  const [questions, setQuestions] = useState<QuestionWithOptions[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [studentId, setStudentId] = useState<string | null>(null);
  const [studentName, setStudentName] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{ nilai: number; total: number; correct: number } | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [mounted, setMounted] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const DURATION_MINUTES = 60;

  useEffect(() => {
    setMounted(true);
    async function load() {
      const cookie = document.cookie.split(';').find(c => c.trim().startsWith('student_token='));
      if (!cookie) { router.replace('/student/login'); return; }

      const token = cookie.split('=')[1];
      const { data: session } = await supabase
        .from('student_sessions')
        .select('student_id, expires_at')
        .eq('token', token)
        .single();

      if (!session || new Date(session.expires_at) < new Date()) {
        router.replace('/student/login');
        return;
      }

      const { data: student } = await supabase
        .from('students')
        .select('id, nama')
        .eq('id', session.student_id)
        .single();

      if (!student) { router.replace('/student/login'); return; }

      setStudentId(student.id);
      setStudentName(student.nama);

      const a = await getAssignment(params.id as string);
      if (!a || a.type !== 'pilihan_ganda') {
        router.replace('/dashboard/assignments/' + params.id);
        return;
      }

      if (new Date(a.deadline) < new Date()) {
        router.replace('/dashboard/assignments/' + params.id);
        return;
      }

      setAssignment(a);

      const qs = await getQuizQuestionsWithOptions(a.id);
      if (qs.length === 0) {
        router.replace('/dashboard/assignments/' + params.id);
        return;
      }
      setQuestions(qs);
      setTimeLeft(DURATION_MINUTES * 60);

      setLoading(false);
    }
    load();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [params.id, router]);

  useEffect(() => {
    if (!loading && !submitted && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loading, submitted, timeLeft]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const progress = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  function selectOption(questionId: string, optionId: string) {
    setAnswers(prev => ({
      ...prev,
      [questionId]: { selected_option_id: optionId },
    }));
  }

  function goToQuestion(index: number) {
    if (index >= 0 && index < questions.length) setCurrentIndex(index);
  }

  async function handleAutoSubmit() {
    if (submitting || submitted) return;
    await doSubmit();
  }

  async function handleSubmit() {
    setShowConfirm(false);
    await doSubmit();
  }

  async function doSubmit() {
    setSubmitting(true);
    if (!assignment || !studentId) return;

    const answerArray = questions.map(q => ({
      question_id: q.id,
      selected_option_id: answers[q.id]?.selected_option_id || null,
    }));

    await supabase.rpc('submit_quiz', {
      p_assignment_id: assignment.id,
      p_student_id: studentId,
      p_answers: answerArray,
    }).then(async () => {
      // Fallback: langsung insert via client
      const { data: sub, error: subErr } = await supabase
        .from('submissions')
        .insert({
          assignment_id: assignment.id,
          student_id: studentId,
          submitted_at: new Date().toISOString(),
          status: 'sudah_kumpul',
        })
        .select()
        .single();

      if (subErr || !sub) { setSubmitting(false); return; }

      let correct = 0;
      const quizAns = questions.map(q => {
        const selected = answers[q.id]?.selected_option_id;
        const correctOpt = q.options.find(o => o.is_correct);
        const isCorrect = selected === correctOpt?.id;
        if (isCorrect) correct++;
        return {
          submission_id: sub.id,
          question_id: q.id,
          selected_option_id: selected,
          is_correct: isCorrect,
          poin_diperoleh: isCorrect ? (q.poin || 0) : 0,
        };
      });

      await supabase.from('quiz_answers').insert(quizAns);

      const totalPoin = quizAns.reduce((sum, a) => sum + a.poin_diperoleh, 0);
      const maxPoin = questions.reduce((sum, q) => sum + (q.poin || 0), 0);
      const nilai = maxPoin > 0 ? Math.round((totalPoin / maxPoin) * 100) : 0;

      await supabase
        .from('submissions')
        .update({ nilai, status: 'sudah_dinilai', graded_at: new Date().toISOString() })
        .eq('id', sub.id);

      setResult({ nilai, total: questions.length, correct });
      setSubmitted(true);
      setSubmitting(false);
    }).catch(async () => {
      // Direct insert approach as fallback
      const { data: sub, error: subErr } = await supabase
        .from('submissions')
        .insert({
          assignment_id: assignment.id,
          student_id: studentId,
          submitted_at: new Date().toISOString(),
          status: 'sudah_kumpul',
        })
        .select()
        .single();

      if (subErr || !sub) { setSubmitting(false); return; }

      let correct = 0;
      const quizAns = questions.map(q => {
        const selected = answers[q.id]?.selected_option_id;
        const correctOpt = q.options.find(o => o.is_correct);
        const isCorrect = selected === correctOpt?.id;
        if (isCorrect) correct++;
        return {
          submission_id: sub.id,
          question_id: q.id,
          selected_option_id: selected,
          is_correct: isCorrect,
          poin_diperoleh: isCorrect ? (q.poin || 0) : 0,
        };
      });

      await supabase.from('quiz_answers').insert(quizAns);

      const totalPoin = quizAns.reduce((sum, a) => sum + a.poin_diperoleh, 0);
      const maxPoin = questions.reduce((sum, q) => sum + (q.poin || 0), 0);
      const nilai = maxPoin > 0 ? Math.round((totalPoin / maxPoin) * 100) : 0;

      await supabase
        .from('submissions')
        .update({ nilai, status: 'sudah_dinilai', graded_at: new Date().toISOString() })
        .eq('id', sub.id);

      setResult({ nilai, total: questions.length, correct });
      setSubmitted(true);
      setSubmitting(false);
    });
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={32} className="animate-spin text-blue-600 mx-auto" />
          <p className="mt-4 text-gray-500">Menyiapkan ujian...</p>
        </div>
      </div>
    );
  }

  if (submitted && result) {
    const passed = result.nilai >= 70;
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${passed ? 'bg-emerald-100' : 'bg-red-100'}`}>
            {passed ? <CheckCircle size={40} className="text-emerald-600" /> : <AlertTriangle size={40} className="text-red-600" />}
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Ujian Selesai!</h1>
          <p className="text-gray-500 mb-6">{assignment?.title}</p>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 shadow-sm">
            <div className="text-5xl font-bold text-gray-900 mb-2">{result.nilai}</div>
            <p className="text-sm text-gray-500">Nilai Akhir</p>
            <div className="mt-4 flex justify-center gap-8">
              <div className="text-center">
                <p className="text-lg font-bold text-emerald-600">{result.correct}</p>
                <p className="text-xs text-gray-500">Benar</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-red-600">{result.total - result.correct}</p>
                <p className="text-xs text-gray-500">Salah</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-gray-900">{result.total}</p>
                <p className="text-xs text-gray-500">Total</p>
              </div>
            </div>
          </div>
          <button
            onClick={() => router.push('/dashboard/student')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-colors"
          >
            Kembali ke Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!assignment || questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Ujian tidak ditemukan</p>
      </div>
    );
  }

  const timeWarning = timeLeft < 300;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shrink-0">
              <BookOpen size={16} className="text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{assignment.title}</p>
              <p className="text-xs text-gray-500">{assignment.subject_name} — {assignment.class_name}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-1.5 text-sm text-gray-500">
              <Flag size={14} />
              <span>{answeredCount}/{questions.length} terjawab</span>
            </div>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono text-sm font-bold ${timeWarning ? 'bg-red-50 text-red-700 animate-pulse' : 'bg-gray-100 text-gray-700'}`}>
              <Clock size={16} />
              {formatTime(timeLeft)}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-gray-100">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        {/* Question Navigation Sidebar */}
        <aside className="hidden md:flex flex-col w-64 border-r border-gray-200 bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Navigasi Soal</p>
            <span className="text-xs text-gray-400">{currentIndex + 1}/{questions.length}</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, i) => {
              const isAnswered = answers[q.id]?.selected_option_id != null;
              const isCurrent = i === currentIndex;
              return (
                <button
                  key={q.id}
                  onClick={() => goToQuestion(i)}
                  className={`w-9 h-9 rounded-lg text-xs font-bold transition-all ${
                    isCurrent
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30 ring-2 ring-blue-200'
                      : isAnswered
                      ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                      : 'bg-gray-50 text-gray-500 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <div className="w-3 h-3 rounded bg-emerald-100 border border-emerald-200" />
              <span>Terjawab</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500 mt-1.5">
              <div className="w-3 h-3 rounded bg-gray-50 border border-gray-200" />
              <span>Belum</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500 mt-1.5">
              <div className="w-3 h-3 rounded bg-blue-600" />
              <span>Sedang</span>
            </div>
          </div>
        </aside>

        {/* Main Question Area */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {currentQuestion && (
            <div
              className="max-w-3xl mx-auto"
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {/* Question number */}
              <div className="flex items-center gap-2 mb-4">
                <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold">
                  {currentIndex + 1}
                </span>
                <span className="text-sm text-gray-500">
                  Soal {currentIndex + 1} dari {questions.length}
                </span>
                {currentQuestion.poin && (
                  <span className="ml-auto text-xs font-medium text-gray-400 bg-gray-100 px-2 py-1 rounded-lg">
                    {currentQuestion.poin} poin
                  </span>
                )}
              </div>

              {/* Question text */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 shadow-sm">
                <p className="text-lg font-medium text-gray-900 leading-relaxed whitespace-pre-wrap">
                  {currentQuestion.pertanyaan}
                </p>
              </div>

              {/* Options */}
              <div className="space-y-3">
                {currentQuestion.options.map((option, oi) => {
                  const isSelected = answers[currentQuestion.id]?.selected_option_id === option.id;
                  const label = String.fromCharCode(65 + oi);
                  return (
                    <button
                      key={option.id}
                      onClick={() => selectOption(currentQuestion.id, option.id)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50 shadow-md shadow-blue-500/10'
                          : 'border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {label}
                      </div>
                      <span className={`text-sm ${isSelected ? 'font-medium text-gray-900' : 'text-gray-700'}`}>
                        {option.opsi_text}
                      </span>
                      {isSelected && (
                        <div className="ml-auto">
                          <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
                            <CheckCircle size={14} className="text-white" />
                          </div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mobile question nav */}
          <div className="md:hidden flex justify-center gap-1.5 mt-6 mb-4">
            {questions.map((q, i) => {
              const isAnswered = answers[q.id]?.selected_option_id != null;
              const isCurrent = i === currentIndex;
              return (
                <button
                  key={q.id}
                  onClick={() => goToQuestion(i)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold ${
                    isCurrent ? 'bg-blue-600 text-white' : isAnswered ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          {/* Navigation buttons */}
          <div className="max-w-3xl mx-auto mt-6 flex items-center justify-between">
            <button
              onClick={() => goToQuestion(currentIndex - 1)}
              disabled={currentIndex === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft size={18} />
              Sebelumnya
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowConfirm(true)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-500/20 transition-all"
              >
                <Send size={16} />
                Kumpulkan
              </button>
            </div>

            <button
              onClick={() => goToQuestion(currentIndex + 1)}
              disabled={currentIndex === questions.length - 1}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              Selanjutnya
              <ChevronRight size={18} />
            </button>
          </div>
        </main>
      </div>

      {/* Submit confirmation modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowConfirm(false)} />
          <div className="relative bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={24} className="text-amber-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Yakin ingin mengumpulkan?</h3>
              <p className="text-sm text-gray-500 mb-4">
                Kamu telah menjawab <strong>{answeredCount}</strong> dari <strong>{questions.length}</strong> soal.
                {answeredCount < questions.length && (
                  <span className="block mt-1 text-red-500">
                    {questions.length - answeredCount} soal belum terjawab!
                  </span>
                )}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Lanjut Mengerjakan
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2"
                >
                  {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  {submitting ? 'Mengumpulkan...' : 'Kumpulkan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
