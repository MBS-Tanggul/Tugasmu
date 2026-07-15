'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { getCurrentProfile, getSubmissions } from '@/lib/api';
import { formatDate, getStatusLabel } from '@/lib/utils';
import type { Profile, VSubmission } from '@/types/database';
import { ArrowLeft, Save } from 'lucide-react';

export default function SubmissionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [submission, setSubmission] = useState<VSubmission | null>(null);
  const [nilai, setNilai] = useState<number>(0);
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      const p = await getCurrentProfile();
      setProfile(p);
      const all = await getSubmissions();
      const found = all.find(s => s.id === params.id);
      if (found) {
        setSubmission(found);
        setNilai(found.score || 0);
        setFeedback(found.feedback || '');
      }
    }
    load();
  }, [params.id]);

  if (!submission) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Pengumpulan tidak ditemukan</p>
        <Link href="/submissions" className="text-blue-600 hover:text-blue-500 mt-2 inline-block">Kembali</Link>
      </div>
    );
  }

  async function handleGrade() {
    if (!profile || !submission) return;
    setSaving(true);
    await supabase
      .from('submissions')
      .update({ nilai, feedback, graded_by: profile.id })
      .eq('id', submission.id);
    setSaving(false);
    window.location.reload();
  }

  const canGrade = profile?.role === 'guru' || profile?.role === 'admin';

  return (
    <div>
      <Link href="/submissions" className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft size={16} /> Kembali
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{submission.assignment_title}</h1>
            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              <span>Siswa: <strong>{submission.student_name}</strong></span>
              <span>Kode: <strong>{submission.student_code}</strong></span>
              <span>Kelas: <strong>{submission.class_name}</strong></span>
              <span>Mapel: <strong>{submission.subject_name}</strong></span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Jawaban</h2>
            {submission.content ? (
              <p className="text-gray-600 whitespace-pre-wrap">{submission.content}</p>
            ) : (
              <p className="text-gray-400 italic">Tidak ada jawaban teks</p>
            )}
            {submission.file_url && (
              <div className="mt-4">
                <a href={submission.file_url} target="_blank" rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-500 underline text-sm">
                  📎 {submission.file_name || 'Lihat file'}
                </a>
              </div>
            )}
            <div className="mt-4 text-sm text-gray-500">
              Dikumpulkan: {formatDate(submission.submitted_at)} |
              Status: <span className="font-medium">{getStatusLabel(submission.status)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Penilaian</h2>

            {submission.score !== null && !canGrade && (
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Nilai</span>
                  <span className="font-bold text-xl">{submission.score}</span>
                </div>
                {submission.feedback && (
                  <div className="border-t pt-3">
                    <p className="text-sm text-gray-600">Feedback:</p>
                    <p className="text-gray-900 mt-1">{submission.feedback}</p>
                  </div>
                )}
                {submission.graded_by_name && (
                  <p className="text-sm text-gray-500">Dinilai oleh: {submission.graded_by_name}</p>
                )}
              </div>
            )}

            {canGrade && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Nilai</label>
                  <input type="number" min="0" max="100"
                    value={nilai}
                    onChange={e => setNilai(Number(e.target.value))}
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Feedback</label>
                  <textarea value={feedback}
                    onChange={e => setFeedback(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" rows={4} />
                </div>
                <button onClick={handleGrade} disabled={saving}
                  className="flex items-center gap-2 w-full justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                  <Save size={16} /> {saving ? 'Menyimpan...' : 'Simpan Nilai'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
