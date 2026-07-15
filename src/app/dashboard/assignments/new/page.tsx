'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getSubjects, getClasses, getProfiles, createAssignment, getCurrentProfile } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Loading';
import type { Subject, Class, Profile } from '@/types/database';
import { ArrowLeft, BookOpen, Send } from 'lucide-react';

export default function NewAssignmentPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState({
    judul: '',
    deskripsi: '',
    subject_id: '',
    kelas_id: '',
    tipe_tugas: 'esai' as 'pilihan_ganda' | 'esai' | 'file',
    deadline: '',
  });

  useEffect(() => {
    async function load() {
      const p = await getCurrentProfile();
      setProfile(p);
      const [s, c] = await Promise.all([getSubjects(), getClasses()]);
      setSubjects(s);
      setClasses(c);
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    if (!loading) {
      requestAnimationFrame(() => setMounted(true));
    }
  }, [loading]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSubmitting(true);

    const { data, error } = await createAssignment({
      subject_id: form.subject_id,
      kelas_id: form.kelas_id,
      tipe_tugas: form.tipe_tugas,
      judul: form.judul,
      deskripsi: form.deskripsi || null,
      deadline: new Date(form.deadline).toISOString(),
      created_by: profile.id,
    });

    if (!error && data) {
      router.push(`/dashboard/assignments/${data.id}`);
    } else {
      alert('Gagal membuat tugas');
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner />;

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
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Tugas Baru</h1>
            <p className="text-sm text-gray-500">Buat tugas baru untuk siswa</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div
        className="max-w-2xl"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(10px)',
          transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s',
        }}
      >
        <div className="premium-card">
          <div className="premium-card-header">
            <h2 className="text-sm font-semibold text-gray-900">Informasi Tugas</h2>
          </div>
          <div className="premium-card-body">
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                id="judul"
                label="Judul Tugas"
                required
                value={form.judul}
                onChange={e => setForm({ ...form, judul: e.target.value })}
                placeholder="Contoh: Ulangan Bab 3"
              />

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">Deskripsi</label>
                <textarea
                  value={form.deskripsi}
                  onChange={e => setForm({ ...form, deskripsi: e.target.value })}
                  className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[100px]"
                  placeholder="Deskripsi tugas (opsional)..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Mata Pelajaran</label>
                  <select
                    required
                    value={form.subject_id}
                    onChange={e => setForm({ ...form, subject_id: e.target.value })}
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">- Pilih Mapel -</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.nama_mapel}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Kelas</label>
                  <select
                    required
                    value={form.kelas_id}
                    onChange={e => setForm({ ...form, kelas_id: e.target.value })}
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">- Pilih Kelas -</option>
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.nama_kelas}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Tipe Tugas</label>
                  <select
                    value={form.tipe_tugas}
                    onChange={e => setForm({ ...form, tipe_tugas: e.target.value as any })}
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="esai">Esai</option>
                    <option value="pilihan_ganda">Pilihan Ganda</option>
                    <option value="file">File</option>
                  </select>
                </div>

                <Input
                  id="deadline"
                  label="Deadline"
                  type="datetime-local"
                  required
                  value={form.deadline}
                  onChange={e => setForm({ ...form, deadline: e.target.value })}
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <Button type="button" variant="ghost" onClick={() => router.back()}>Batal</Button>
                <Button type="submit" loading={submitting} icon={<Send size={16} />}>
                  {submitting ? 'Membuat...' : 'Buat Tugas'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
