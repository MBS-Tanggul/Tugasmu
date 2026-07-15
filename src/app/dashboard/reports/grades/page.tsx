'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import type { VSubmission, VAssignment, VStudent, Class, AcademicYear } from '@/types/database';
import { getSubmissions, getAssignments, getStudents, getClasses, getAcademicYears } from '@/lib/api';
import { Download, Search, Filter, FileText, BarChart2, Users, Award, TrendingUp, Calendar } from 'lucide-react';
import { cn } from '@/lib/cn';

export default function ReportsGradesPage() {
  const [submissions, setSubmissions] = useState<VSubmission[]>([]);
  const [assignments, setAssignments] = useState<VAssignment[]>([]);
  const [students, setStudents] = useState<VStudent[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [filters, setFilters] = useState({ class_id: '', assignment_id: '', academic_year_id: '', status: '' });
  const [search, setSearch] = useState('');

  async function load() {
    setLoading(true);
    const [subs, asg, stu, cls, ay] = await Promise.all([
      getSubmissions(),
      getAssignments(),
      getStudents(),
      getClasses(),
      getAcademicYears(),
    ]);
    setSubmissions(subs);
    setAssignments(asg);
    setStudents(stu);
    setClasses(cls);
    setAcademicYears(ay);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const filtered = submissions.filter(s => {
    if (filters.class_id && s.class_id !== filters.class_id) return false;
    if (filters.assignment_id && s.assignment_id !== filters.assignment_id) return false;
    if (filters.academic_year_id && s.academic_year_id !== filters.academic_year_id) return false;
    if (filters.status && s.status !== filters.status) return false;
    if (search && !s.student_name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const graded = filtered.filter(s => s.status === 'sudah_dinilai');
  const avgScore = graded.length > 0 ? Math.round(graded.reduce((sum, s) => sum + (s.score || 0), 0) / graded.length) : 0;
  const passRate = graded.length > 0 ? Math.round(graded.filter(s => (s.score || 0) >= 70).length / graded.length * 100) : 0;

  const colHelper = createColumnHelper<VSubmission>();

  const handleExport = () => {
    const headers = ['Nama Siswa', 'NIS', 'Kelas', 'Mata Pelajaran', 'Tugas', 'Status', 'Nilai', 'Tgl Kumpul', 'Tgl Dinilai', 'Feedback'];
    const rows = filtered.map(s => [
      s.student_name, s.student_code, s.class_name, s.subject_name, s.assignment_title,
      s.status, s.score ?? '-', s.submitted_at ? new Date(s.submitted_at).toLocaleDateString('id-ID') : '-',
      s.graded_at ? new Date(s.graded_at).toLocaleDateString('id-ID') : '-', s.feedback || '-'
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `rekap-nilai-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
            <FileText size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Rekap Nilai</h1>
            <p className="text-sm text-gray-500">Laporan nilai dan statistik pengumpulan tugas</p>
          </div>
        </div>
        <Button onClick={handleExport} icon={<Download size={16} />} variant="outline">Export CSV</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s' }}>
        <div className="gradient-stat bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><BarChart2 size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{filtered.length}</p><p className="text-xs text-white/80 mt-0.5">Total Pengumpulan</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Award size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{graded.length}</p><p className="text-xs text-white/80 mt-0.5">Sudah Dinilai</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-amber-500 to-orange-500 shadow-lg shadow-amber-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><TrendingUp size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{avgScore}</p><p className="text-xs text-white/80 mt-0.5">Rata-rata Nilai</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Users size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{passRate}%</p><p className="text-xs text-white/80 mt-0.5">Kelulusan (≥70)</p></div></div>
      </div>

      <DataTable
        data={filtered}
        columns={[
          colHelper.text('student_name', 'Nama Siswa', { width: '180px', cell: row => <span className="font-medium">{row.student_name}</span> }),
          colHelper.text('student_code', 'NIS/Kode', { width: '100px', cell: row => <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">{row.student_code}</span> }),
          colHelper.text('class_name', 'Kelas', { width: '100px' }),
          colHelper.text('subject_name', 'Mata Pelajaran', { width: '160px' }),
          colHelper.text('assignment_title', 'Tugas', { width: '160px', cell: row => <span className="max-w-[150px] truncate block">{row.assignment_title}</span> }),
          colHelper.text('status', 'Status', { width: '120px', align: 'center', cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
            row.status === 'sudah_dinilai' ? 'bg-green-100 text-green-700' :
            row.status === 'sudah_kumpul' ? 'bg-blue-100 text-blue-700' :
            row.status === 'telat' ? 'bg-red-100 text-red-700' :
            row.status === 'sedang_mengerjakan' ? 'bg-yellow-100 text-yellow-700' :
            'bg-gray-100 text-gray-700')}>{row.status}</span> }),
          colHelper.text('score', 'Nilai', { width: '80px', align: 'center', cell: row => row.score !== null ? <span className={cn('font-mono font-bold', row.score >= 70 ? 'text-green-600' : 'text-red-600')}>{row.score}</span> : <span className="text-gray-400">-</span> }),
          colHelper.text('submitted_at', 'Tgl Kumpul', { width: '120px', align: 'center', cell: row => row.submitted_at ? new Date(row.submitted_at).toLocaleDateString('id-ID') : '-' }),
          colHelper.text('graded_at', 'Tgl Dinilai', { width: '120px', align: 'center', cell: row => row.graded_at ? new Date(row.graded_at).toLocaleDateString('id-ID') : '-' }),
        ]}
        keyAccessor={d => d.id}
        searchKey="student_name"
        searchPlaceholder="Cari nama siswa..."
        showSearch
        showFilters
        filterOptions={{
          class_id: classes.map(c => ({ value: c.id, label: c.nama_kelas })),
          assignment_id: assignments.map(a => ({ value: a.id, label: a.title })),
          status: [{ value: 'sudah_dinilai', label: 'Sudah Dinilai' }, { value: 'sudah_kumpul', label: 'Sudah Kumpul' }, { value: 'telat', label: 'Telat' }, { value: 'belum_kumpul', label: 'Belum Kumpul' }],
        }}
        emptyMessage="Belum ada data pengumpulan"
        emptyDescription="Data akan muncul ketika siswa mengumpulkan tugas"
        className="premium-card"
      />
    </div>
  );
}