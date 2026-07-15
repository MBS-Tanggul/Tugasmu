'use client';

import { useEffect, useState } from 'react';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { CheckSquare, Search, Filter, Download, Eye, CheckCircle, XCircle, Clock, Award } from 'lucide-react';
import { cn } from '@/lib/cn';

type SubmissionData = {
  id: string;
  student_name: string;
  student_code: string;
  class_name: string;
  subject_name: string;
  assignment_title: string;
  assignment_type: string;
  deadline: string;
  submitted_at: string | null;
  status: 'belum_kumpul' | 'sedang_mengerjakan' | 'sudah_kumpul' | 'telat' | 'sudah_dinilai';
  score: number | null;
  feedback: string | null;
  file_url: string | null;
  file_name: string | null;
};

export default function TeacherGradingPage() {
  const [submissions, setSubmissions] = useState<SubmissionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [filters, setFilters] = useState({ class_id: '', assignment_id: '', subject_id: '', status: '' });
  const [search, setSearch] = useState('');

  useEffect(() => {
    const mockData: SubmissionData[] = [
      { id: '1', student_name: 'Budi Santoso', student_code: 'STU001', class_name: 'X-A', subject_name: 'Matematika', assignment_title: 'Tugas 1: Persamaan Kuadrat', assignment_type: 'esai', deadline: '2024-01-15 23:59', submitted_at: '2024-01-15 20:30', status: 'sudah_kumpul', score: null, feedback: null, file_url: '/files/budi_tugas1.pdf', file_name: 'budi_tugas1.pdf' },
      { id: '2', student_name: 'Siti Aminah', student_code: 'STU002', class_name: 'X-A', subject_name: 'Matematika', assignment_title: 'Tugas 1: Persamaan Kuadrat', assignment_type: 'esai', deadline: '2024-01-15 23:59', submitted_at: '2024-01-15 21:00', status: 'sudah_dinilai', score: 90, feedback: 'Bagus, langkah penyelesaian jelas', file_url: '/files/siti_tugas1.pdf', file_name: 'siti_tugas1.pdf' },
      { id: '3', student_name: 'Ahmad Rizki', student_code: 'STU003', class_name: 'X-A', subject_name: 'Matematika', assignment_title: 'Tugas 1: Persamaan Kuadrat', assignment_type: 'esai', deadline: '2024-01-15 23:59', submitted_at: '2024-01-16 08:00', status: 'telat', score: null, feedback: null, file_url: '/files/ahmad_tugas1.pdf', file_name: 'ahmad_tugas1.pdf' },
      { id: '4', student_name: 'Dewi Lestari', student_code: 'STU004', class_name: 'X-B', subject_name: 'Fisika', assignment_title: 'Tugas 1: Hukum Newton', assignment_type: 'pilihan_ganda', deadline: '2024-01-14 23:59', submitted_at: '2024-01-14 22:00', status: 'sudah_dinilai', score: 85, feedback: 'Benar 17 dari 20', file_url: null, file_name: null },
      { id: '5', student_name: 'Rudi Hartono', student_code: 'STU005', class_name: 'X-B', subject_name: 'Fisika', assignment_title: 'Tugas 1: Hukum Newton', assignment_type: 'pilihan_ganda', deadline: '2024-01-14 23:59', submitted_at: null, status: 'belum_kumpul', score: null, feedback: null, file_url: null, file_name: null },
      { id: '6', student_name: 'Andi Wijaya', student_code: 'STU006', class_name: 'XI-A', subject_name: 'Kimia', assignment_title: 'Tugas 1: Ikatan Kimia', assignment_type: 'file', deadline: '2024-01-16 23:59', submitted_at: '2024-01-16 20:00', status: 'sudah_kumpul', score: null, feedback: null, file_url: '/files/andi_tugas1.docx', file_name: 'andi_tugas1.docx' },
    ];
    setSubmissions(mockData);
    setLoading(false);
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

  const pending = filtered.filter(s => s.status === 'sudah_kumpul' || s.status === 'telat');
  const graded = filtered.filter(s => s.status === 'sudah_dinilai');

  const handleExport = () => {
    const headers = ['Nama Siswa', 'NIS', 'Kelas', 'Mata Pelajaran', 'Tugas', 'Tipe', 'Deadline', 'Status', 'Nilai', 'Tgl Kumpul', 'Feedback'];
    const rows = filtered.map(s => [s.student_name, s.student_code, s.class_name, s.subject_name, s.assignment_title, s.assignment_type, s.deadline, s.status, s.score ?? '-', s.submitted_at ? new Date(s.submitted_at).toLocaleDateString('id-ID') : '-', s.feedback || '-']);
    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `penilaian-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const colHelper = createColumnHelper<SubmissionData>();

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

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
        <div className="flex gap-2">
          <Button onClick={handleExport} icon={<Download size={16} />} variant="outline">Export CSV</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s' }}>
        <div className="gradient-stat bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><CheckSquare size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{filtered.length}</p><p className="text-xs text-white/80 mt-0.5">Total Pengumpulan</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-amber-500 to-orange-500 shadow-lg shadow-amber-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Clock size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{pending.length}</p><p className="text-xs text-white/80 mt-0.5">Menunggu Penilaian</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><CheckCircle size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{graded.length}</p><p className="text-xs text-white/80 mt-0.5">Sudah Dinilai</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-red-500 to-rose-500 shadow-lg shadow-red-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><XCircle size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{filtered.filter(s => s.status === 'telat').length}</p><p className="text-xs text-white/80 mt-0.5">Terlambat</p></div></div>
      </div>

      <DataTable
        data={filtered}
        columns={[
          colHelper.text('student_name', 'Nama Siswa', { width: '160px', cell: row => <span className="font-medium">{row.student_name}</span> }),
          colHelper.text('student_code', 'NIS', { width: '80px', cell: row => <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">{row.student_code}</span> }),
          colHelper.text('class_name', 'Kelas', { width: '80px', align: 'center' }),
          colHelper.text('subject_name', 'Mata Pelajaran', { width: '140px' }),
          colHelper.text('assignment_title', 'Tugas', { width: '180px', cell: row => <span className="max-w-[170px] truncate block">{row.assignment_title}</span> }),
          colHelper.text('assignment_type', 'Tipe', { width: '100px', align: 'center', cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', row.assignment_type === 'pilihan_ganda' ? 'bg-blue-100 text-blue-700' : row.assignment_type === 'esai' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700')}>{row.assignment_type}</span> }),
          colHelper.text('status', 'Status', { width: '120px', align: 'center', cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
            row.status === 'sudah_dinilai' ? 'bg-green-100 text-green-700' :
            row.status === 'sudah_kumpul' ? 'bg-blue-100 text-blue-700' :
            row.status === 'telat' ? 'bg-red-100 text-red-700' :
            row.status === 'sedang_mengerjakan' ? 'bg-yellow-100 text-yellow-700' :
            'bg-gray-100 text-gray-700')}>{row.status}</span> }),
          colHelper.text('score', 'Nilai', { width: '80px', align: 'center', cell: row => row.score !== null ? <span className={cn('font-mono font-bold', row.score >= 70 ? 'text-green-600' : row.score >= 50 ? 'text-yellow-600' : 'text-red-600')}>{row.score}</span> : <span className="text-gray-400">-</span> }),
          colHelper.text('submitted_at', 'Tgl Kumpul', { width: '120px', align: 'center', cell: row => row.submitted_at ? new Date(row.submitted_at).toLocaleDateString('id-ID') : '-' }),
          colHelper.actions('actions', 'Aksi', row => (
            <div className="flex items-center justify-end gap-1">
              {row.file_url && (
                <a href={row.file_url} target="_blank" rel="noopener noreferrer" className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Download File">
                  <FileText size={16} />
                </a>
              )}
              <button className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Lihat Detail" onClick={() => alert(`Detail: ${row.student_name} - ${row.assignment_title}`)}>
                <Eye size={16} />
              </button>
            </div>
          ), { width: '90px' }),
        ]}
        keyAccessor={d => d.id}
        searchKey="student_name"
        searchPlaceholder="Cari nama siswa atau NIS..."
        showSearch
        showFilters
        filterOptions={{
          class_id: [...new Set(submissions.map(s => s.class_name))].map(c => ({ value: c, label: c })),
          subject_id: [...new Set(submissions.map(s => s.subject_name))].map(s => ({ value: s, label: s })),
          assignment_id: [...new Set(submissions.map(s => s.assignment_title))].map(a => ({ value: a, label: a })),
          status: [{ value: 'sudah_dinilai', label: 'Sudah Dinilai' }, { value: 'sudah_kumpul', label: 'Sudah Kumpul' }, { value: 'telat', label: 'Telat' }, { value: 'belum_kumpul', label: 'Belum Kumpul' }],
        }}
        emptyMessage="Belum ada pengumpulan tugas"
        emptyDescription="Data akan muncul ketika siswa mengumpulkan tugas"
        className="premium-card"
      />
    </div>
  );
}