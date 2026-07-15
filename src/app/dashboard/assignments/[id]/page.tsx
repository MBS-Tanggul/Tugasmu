'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getAssignment, getCurrentProfile, createSubmission, getSubmissions, getMySubmission } from '@/lib/api';
import { formatDate, getTimeRemaining, getStatusLabel, getAssignmentTypeLabel } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Loading';
import type { Profile, VAssignment, VSubmission } from '@/types/database';
import { ArrowLeft, Clock, Send, BookOpen, Users, AlertTriangle, CheckCircle } from 'lucide-react';
import Link from 'next/link';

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile || !assignment) return;
    setSubmitting(true);

    await createSubmission({
      assignment_id: assignment.id,
      student_id: profile.id,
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

  const gradedCount = submissions.filter(s => s.score !== null).length;

  return (
    <div>
      {/* Header */}
      <div
        className="mb-8"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(10px)',
          transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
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
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Assignment Info */}
          <div
            className="premium-card"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(10px)',
              transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s',
            }}
          >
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
              <div className="border-t pt-4">
                <h3 className="font-medium text-gray-900 mb-2">Deskripsi</h3>
                <p className="text-gray-600 whitespace-pre-wrap">{assignment.description || 'Tidak ada deskripsi'}</p>
              </div>
            </div>
          </div>

          {/* Submission Form for Students */}
          {!profile && !mySubmission && (
            <div
              className="premium-card"
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s',
              }}
            >
              <div className="premium-card-header">
                <h2 className="text-sm font-semibold text-gray-900">Kumpulkan Tugas</h2>
              </div>
              <div className="premium-card-body">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-gray-700">Jawaban</label>
                    <textarea value={jawaban} onChange={e => setJawaban(e.target.value)}
                      className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[120px]"
                      placeholder="Tulis jawaban di sini..." />
                  </div>
                  <Button type="submit" disabled={submitting || pastDue} icon={<Send size={16} />}>
                    {submitting ? 'Mengirim...' : 'Kumpulkan'}
                  </Button>
                  {pastDue && (
                    <p className="text-sm text-red-500 flex items-center gap-1">
                      <AlertTriangle size={14} /> Tenggat sudah lewat, tidak bisa mengumpulkan
                    </p>
                  )}
                </form>
              </div>
            </div>
          )}

          {/* My Submission Status */}
          {!profile && mySubmission && (
            <div
              className="premium-card"
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s',
              }}
            >
              <div className="premium-card-header">
                <h2 className="text-sm font-semibold text-gray-900">Pengumpulan Saya</h2>
              </div>
              <div className="premium-card-body">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <span className={
                      mySubmission.status === 'sudah_dinilai' ? 'badge-green' :
                      mySubmission.status === 'telat' ? 'badge-red' : 'badge-blue'
                    }>
                      {getStatusLabel(mySubmission.status)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Dikumpulkan</span>
                    <span className="text-sm text-gray-900">{formatDate(mySubmission.submitted_at)}</span>
                  </div>
                  {mySubmission.score !== null && (
                    <div className="flex justify-between items-center border-t pt-3">
                      <span className="text-sm text-muted-foreground">Nilai</span>
                      <span className="text-2xl font-bold text-gray-900">{mySubmission.score}</span>
                    </div>
                  )}
                  {mySubmission.feedback && (
                    <div className="border-t pt-3">
                      <p className="text-xs text-muted-foreground mb-1">Feedback:</p>
                      <p className="text-sm text-gray-900">{mySubmission.feedback}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: Submissions List */}
        <div className="space-y-6">
          {profile && (profile?.role === 'guru' || profile?.role === 'admin') && (
            <div
              className="premium-card"
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s',
              }}
            >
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
                          {s.score !== null && (
                            <CheckCircle size={14} className="text-emerald-500" />
                          )}
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">{formatDate(s.submitted_at)}</span>
                          <span className={
                            s.status === 'sudah_dinilai' ? 'badge-green' :
                            s.status === 'telat' ? 'badge-red' : 'badge-blue'
                          }>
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
                    <p className="text-xs text-muted-foreground">
                      {gradedCount}/{submissions.length} sudah dinilai
                    </p>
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
