'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { getCurrentProfile, getSubmissions } from '@/lib/api';
import { formatDate, getStatusLabel } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Loading';
import type { Profile, VSubmission } from '@/types/database';
import { ArrowLeft, Save, ClipboardCheck, FileText, Paperclip } from 'lucide-react';

export default function SubmissionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [submission, setSubmission] = useState<VSubmission | null>(null);
  const [nilai, setNilai] = useState<number>(0);
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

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
      setLoading(false);
    }
    load();
  }, [params.id]);

  useEffect(() => {
    if (!loading) {
      requestAnimationFrame(() => setMounted(true));
    }
  }, [loading]);

  if (loading) return <Spinner />;
  if (!submission) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Pengumpulan tidak ditemukan</p>
        <Link href="/dashboard/submissions" className="text-blue-600 hover:text-blue-500 mt-2 inline-block">Kembali</Link>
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
      {/* Header */}
      <div
        className="mb-8"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(10px)',
          transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <Link href="/dashboard/submissions" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-gray-900 mb-3 transition-colors">
          <ArrowLeft size={14} /> Kembali ke Pengumpulan
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <ClipboardCheck size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">{submission.assignment_title}</h1>
            <p className="text-sm text-gray-500">Detail pengumpulan siswa</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Student Info */}
          <div
            className="premium-card"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(10px)',
              transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s',
            }}
          >
            <div className="premium-card-header">
              <h2 className="text-sm font-semibold text-gray-900">Informasi Siswa</h2>
            </div>
            <div className="premium-card-body">
              <div className="flex flex-wrap gap-4 text-sm">
                <span className="text-muted-foreground">Siswa: <strong className="text-gray-900">{submission.student_name}</strong></span>
                <span className="text-muted-foreground">Kode: <strong className="text-gray-900">{submission.student_code}</strong></span>
                <span className="text-muted-foreground">Kelas: <strong className="text-gray-900">{submission.class_name}</strong></span>
                <span className="text-muted-foreground">Mapel: <strong className="text-gray-900">{submission.subject_name}</strong></span>
              </div>
            </div>
          </div>

          {/* Answer */}
          <div
            className="premium-card"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(10px)',
              transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s',
            }}
          >
            <div className="premium-card-header">
              <h2 className="text-sm font-semibold text-gray-900">Jawaban</h2>
            </div>
            <div className="premium-card-body">
              {submission.content ? (
                <p className="text-gray-600 whitespace-pre-wrap">{submission.content}</p>
              ) : (
                <p className="text-gray-400 italic">Tidak ada jawaban teks</p>
              )}
              {submission.file_url && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <a href={submission.file_url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-500">
                    <Paperclip size={14} /> {submission.file_name || 'Lihat file'}
                  </a>
                </div>
              )}
              <div className="mt-4 pt-4 border-t text-sm text-muted-foreground">
                Dikumpulkan: {formatDate(submission.submitted_at)} |
                Status: <span className="font-medium text-gray-900">{getStatusLabel(submission.status)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar: Grading */}
        <div className="space-y-6">
          <div
            className="premium-card"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(10px)',
              transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s',
            }}
          >
            <div className="premium-card-header">
              <h2 className="text-sm font-semibold text-gray-900">Penilaian</h2>
            </div>
            <div className="premium-card-body">
              {submission.score !== null && !canGrade ? (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Nilai</span>
                    <span className="text-2xl font-bold text-gray-900">{submission.score}</span>
                  </div>
                  {submission.feedback && (
                    <div className="border-t pt-3">
                      <p className="text-xs text-muted-foreground mb-1">Feedback:</p>
                      <p className="text-sm text-gray-900">{submission.feedback}</p>
                    </div>
                  )}
                  {submission.graded_by_name && (
                    <p className="text-xs text-muted-foreground">Dinilai oleh: {submission.graded_by_name}</p>
                  )}
                </div>
              ) : canGrade ? (
                <div className="space-y-4">
                  <Input id="nilai" label="Nilai" type="number" min="0" max="100"
                    value={String(nilai)} onChange={e => setNilai(Number(e.target.value))} />
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-gray-700">Feedback</label>
                    <textarea value={feedback} onChange={e => setFeedback(e.target.value)}
                      className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[100px]"
                      placeholder="Berikan feedback untuk siswa..." />
                  </div>
                  <Button onClick={handleGrade} loading={saving} className="w-full" icon={<Save size={16} />}>
                    Simpan Nilai
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">Menunggu penilaian</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
