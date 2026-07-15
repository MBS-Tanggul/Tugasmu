'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getAssignment, getCurrentProfile, createSubmission, getSubmissions, getMySubmission } from '@/lib/api';
import { formatDate, getTimeRemaining, getStatusLabel, getAssignmentTypeLabel } from '@/lib/utils';
import type { Profile, VAssignment, VSubmission } from '@/types/database';
import { ArrowLeft, Clock, Send } from 'lucide-react';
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

  useEffect(() => {
    async function load() {
      const p = await getCurrentProfile();
      setProfile(p);
      const a = await getAssignment(params.id as string);
      setAssignment(a);
      if (!a) return;

      if (p?.role === 'guru' || p?.role === 'admin') {
        setSubmissions(await getSubmissions(a.id));
      }
    }
    load();
  }, [params.id]);

  // Load submission siswa jika tidak ada profile (student login via session)
  useEffect(() => {
    async function loadStudentSubmission() {
      if (!profile && assignment) {
        // Baca student token dari cookie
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

  if (!assignment) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Tugas tidak ditemukan</p>
        <Link href="/assignments" className="text-blue-600 hover:text-blue-500 mt-2 inline-block">
          Kembali
        </Link>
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

  return (
    <div>
      <Link href="/assignments" className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft size={16} /> Kembali
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Detail Tugas */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold text-gray-900">{assignment.title}</h1>
              <span className="px-3 py-1 text-sm font-medium rounded-full bg-purple-100 text-purple-700">
                {getAssignmentTypeLabel(assignment.type)}
              </span>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
              <span>Kelas: <strong>{assignment.class_name}</strong></span>
              <span>Mapel: <strong>{assignment.subject_name}</strong></span>
              <span>Guru: <strong>{assignment.teacher_name}</strong></span>
              <span>Pengumpulan: <strong>{assignment.total_submissions}</strong></span>
            </div>

            <div className="flex items-center gap-2 text-sm mb-4">
              <Clock size={16} />
              <span className={pastDue ? 'text-red-600 font-medium' : 'text-gray-600'}>
                {pastDue ? 'Tenggat telah lewat' : `Tenggat: ${formatDate(assignment.deadline)} (${getTimeRemaining(assignment.deadline)})`}
              </span>
            </div>

            <div className="border-t pt-4 mt-4">
              <h3 className="font-medium text-gray-900 mb-2">Deskripsi</h3>
              <p className="text-gray-600 whitespace-pre-wrap">{assignment.description || 'Tidak ada deskripsi'}</p>
            </div>
          </div>

          {/* Form Pengumpulan untuk Siswa */}
          {!profile && !mySubmission && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Kumpulkan Tugas</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Jawaban</label>
                  <textarea value={jawaban} onChange={e => setJawaban(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" rows={5}
                    placeholder="Tulis jawaban di sini..." />
                </div>
                <button type="submit" disabled={submitting || pastDue}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                  <Send size={16} /> {submitting ? 'Mengirim...' : 'Kumpulkan'}
                </button>
                {pastDue && <p className="text-sm text-red-500">Tenggat sudah lewat, tidak bisa mengumpulkan</p>}
              </form>
            </div>
          )}

          {/* Status Pengumpulan Siswa */}
          {!profile && mySubmission && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Pengumpulan Saya</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Status</span>
                  <span className={`font-medium ${
                mySubmission.status === 'sudah_dinilai' ? 'text-green-600' :
                mySubmission.status === 'telat' ? 'text-red-600' : 'text-blue-600'
                  }`}>{getStatusLabel(mySubmission.status)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Dikumpulkan</span>
                  <span>{formatDate(mySubmission.submitted_at)}</span>
                </div>
                {mySubmission.score !== null && (
                  <div className="flex justify-between border-t pt-3">
                    <span className="text-gray-600">Nilai</span>
                    <span className="font-bold text-lg">{mySubmission.score}</span>
                  </div>
                )}
                {mySubmission.feedback && (
                  <div className="border-t pt-3">
                    <p className="text-sm text-gray-600 mb-1">Feedback:</p>
                    <p className="text-gray-900">{mySubmission.feedback}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: Daftar Pengumpulan (Guru/Admin) */}
        <div className="space-y-6">
          {profile && (profile?.role === 'guru' || profile?.role === 'admin') && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Pengumpulan ({submissions.length})
              </h2>
              {submissions.length === 0 ? (
                <p className="text-gray-500 text-center py-4">Belum ada pengumpulan</p>
              ) : (
                <div className="space-y-3">
                  {submissions.map((s) => (
                    <Link key={s.id} href={`/submissions/${s.id}`}
                      className="block p-3 rounded-lg hover:bg-gray-50 border border-gray-100">
                      <p className="font-medium text-gray-900">{s.student_name}</p>
                      <div className="flex justify-between text-sm mt-1">
                        <span className="text-gray-500">{formatDate(s.submitted_at)}</span>
                        <span className={`font-medium ${
                        s.status === 'sudah_dinilai' ? 'text-green-600' :
                        s.status === 'telat' ? 'text-red-600' : 'text-blue-600'
                        }`}>{getStatusLabel(s.status)}</span>
                      </div>
                      {s.score !== null && (
                        <p className="text-sm font-bold mt-1">Nilai: {s.score}</p>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
