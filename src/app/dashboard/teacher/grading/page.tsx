'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSubmissions, getCurrentProfile } from '@/lib/api';
import { formatDate, getStatusLabel, getAssignmentTypeLabel } from '@/lib/utils';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { TableSkeleton } from '@/components/ui/Loading';
import type { VSubmission, Profile } from '@/types/database';
import { CheckSquare, Download, Eye, CheckCircle, XCircle, Clock, FileText, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/cn';
import Link from 'next/link';

export default function TeacherGradingPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [submissions, setSubmissions] = useState<VSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [filters, setFilters] = useState({ class_id: '', assignment_id: '', subject_id: '', status: '' });
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      const p = await getCurrentProfile();
      setProfile(p);
      const data = await getSubmissions();
      setSubmissions(data);
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const filtered = submissions.filter(s => {
    if (filters.class_id && s.class_name !== filters.class_id) return false;
    if (filters.assignment_id && s.assignment_title !== filters.assignment_id) return false;
    if (filters.subject_id && s.subject_name !== filters.subject_id) return false;
    if (filters.status && s.status !== filters.status) return false;
    if (search && !s.student_name.toLowerCase().includes(search.toLowerCase()) && !s.student_code.includes(search)) return false;
    return true;
  });

  const pendingCount = submissions.filter(s => s.status === 'sudah_kumpul' || s.status === 'telat').length;
  const gradedCount = submissions.filter(s => s.status === 'sudah_dinilai').length;
  const lateCount = submissions.filter(s => s.status === 'telat').length;

  const handleExport = () => {
    const headers = ['Nama Siswa', 'NIS', 'Kelas', 'Mapel', 'Tugas', 'Tipe', 'Deadline', 'Status', 'Nilai', 'Tgl Kumpul', 'Feedback'];
    const rows = filtered.map(s => [
      s.student_name, s.student_code, s.class_name, s.subject_name,
      s.assignment_title, getAssignmentTypeLabel(s.assignment_id),
      s.due_date, s.status, s.score ?? '-',
      s.submitted_at ? new Date(s.submitted_at).toLocaleDateString('id-ID') : '-',
      s.feedback || '-'
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `penilaian-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const colHelper = createColumnHelper<VSubmission>();

  if (loading) return <TableSkeleton rows={5} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
            <CheckSquare size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Penilaian & Pengumpulan</h1>
            <p className="text-sm text-gray-500">Kelola dan nilai pengumpulan tugas siswa</p>
          </div>
        </div>
        <Button onClick={handleExport} icon={<Download size={16} />} variant="outline">Export CSV</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s' }}>
        <div className="gradient-stat bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><CheckSquare size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{submissions.length}</p><p className="text-xs text-white/80 mt-0.5">Total Pengumpulan</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-amber-500 to-orange-500 shadow-lg shadow-amber-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Clock size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{pendingCount}</p><p className="text-xs text-white/80 mt-0.5">Menunggu Penilaian</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><CheckCircle size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{gradedCount}</p><p className="text-xs text-white/80 mt-0.5">Sudah Dinilai</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-red-500 to-rose-500 shadow-lg shadow-red-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><XCircle size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{lateCount}</p><p className="text-xs text-white/80 mt-0.5">Terlambat</p></div></div>
      </div>

      <div className="premium-card" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s' }}>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-12">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-4">
              <CheckSquare className="text-muted-foreground" size={28} />
            </div>
            <h3 className="text-base font-semibold text-gray-900">Belum ada pengumpulan tugas</h3>
            <p className="mt-1 text-sm text-muted-foreground">Data akan muncul ketika siswa mengumpulkan tugas</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="table-header">
                <tr>
                  <th>Siswa</th>
                  <th>NIS</th>
                  <th>Kelas</th>
                  <th>Mapel</th>
                  <th>Tugas</th>
                  <th>Status</th>
                  <th>Nilai</th>
                  <th>Tgl Kumpul</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td className="font-medium text-gray-900">{s.student_name}</td>
                    <td><span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">{s.student_code}</span></td>
                    <td className="text-muted-foreground">{s.class_name}</td>
                    <td className="text-muted-foreground">{s.subject_name}</td>
                    <td className="max-w-[180px] truncate text-muted-foreground">{s.assignment_title}</td>
                    <td>
                      <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
                        s.status === 'sudah_dinilai' ? 'bg-green-100 text-green-700' :
                        s.status === 'sudah_kumpul' ? 'bg-blue-100 text-blue-700' :
                        s.status === 'telat' ? 'bg-red-100 text-red-700' :
                        s.status === 'sedang_mengerjakan' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700')}>
                        {getStatusLabel(s.status)}
                      </span>
                    </td>
                    <td>
                      {s.score !== null ? (
                        <span className={cn('font-mono font-bold', s.score >= 70 ? 'text-green-600' : s.score >= 50 ? 'text-yellow-600' : 'text-red-600')}>{s.score}</span>
                      ) : <span className="text-gray-400">-</span>}
                    </td>
                    <td className="text-muted-foreground whitespace-nowrap text-sm">{formatDate(s.submitted_at)}</td>
                    <td className="text-right">
                      <Link href={`/dashboard/submissions/${s.id}`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80">
                        Detail <ExternalLink size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}