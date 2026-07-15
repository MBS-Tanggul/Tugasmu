'use client';

import { useEffect, useState } from 'react';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { Plus, Search, Filter, Download, BookOpen, Calendar, Clock, FileText, Edit, Trash2, Eye } from 'lucide-react';
import { cn } from '@/lib/cn';

type AssignmentData = {
  id: string;
  title: string;
  description: string | null;
  type: 'pilihan_ganda' | 'esai' | 'file';
  deadline: string;
  due_date: string;
  subject_name: string;
  class_name: string;
  max_score: number;
  total_submissions: number;
  graded_count: number;
  created_at: string;
};

export default function TeacherAssignmentsPage() {
  const [assignments, setAssignments] = useState<AssignmentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    const mockData: AssignmentData[] = [
      { id: '1', title: 'Persamaan Kuadrat', description: 'Kerjakan soal hal 45-47 buku paket', type: 'esai', deadline: '2024-01-20T23:59:00', due_date: '2024-01-20', subject_name: 'Matematika', class_name: 'X-A', max_score: 100, total_submissions: 28, graded_count: 25, created_at: '2024-01-10' },
      { id: '2', title: 'Hukum Newton', description: 'Pilihan ganda 20 soal tentang gerak', type: 'pilihan_ganda', deadline: '2024-01-22T23:59:00', due_date: '2024-01-22', subject_name: 'Fisika', class_name: 'XI-A', max_score: 100, total_submissions: 30, graded_count: 30, created_at: '2024-01-12' },
      { id: '3', title: 'Laporan Praktikum Asam Basa', description: 'Upload file PDF hasil praktikum', type: 'file', deadline: '2024-01-25T23:59:00', due_date: '2024-01-25', subject_name: 'Kimia', class_name: 'XI-B', max_score: 100, total_submissions: 25, graded_count: 20, created_at: '2024-01-14' },
      { id: '4', title: 'Integral Tententu', description: 'Soal essay 5 butir, kerjakan di kertas', type: 'esai', deadline: '2024-01-18T23:59:00', due_date: '2024-01-18', subject_name: 'Matematika', class_name: 'XII-A', max_score: 100, total_submissions: 32, graded_count: 32, created_at: '2024-01-08' },
      { id: '5', title: 'Gerak Melingkar', description: 'Kuis pilihan ganda 15 soal', type: 'pilihan_ganda', deadline: '2024-01-28T23:59:00', due_date: '2024-01-28', subject_name: 'Fisika', class_name: 'XI-A', max_score: 100, total_submissions: 0, graded_count: 0, created_at: '2024-01-16' },
    ];
    setAssignments(mockData);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const filtered = assignments.filter(a => {
    if (filterSubject && a.subject_name !== filterSubject) return false;
    if (filterClass && a.class_name !== filterClass) return false;
    if (filterStatus) {
      const now = new Date();
      const deadline = new Date(a.deadline);
      const status = deadline < now ? (a.total_submissions === a.graded_count ? 'graded' : 'pending') : 'upcoming';
      if (status !== filterStatus) return false;
    }
    if (search && !a.title.toLowerCase().includes(search.toLowerCase()) && !a.subject_name.toLowerCase().includes(search.toLowerCase()) && !a.class_name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const subjects = [...new Set(assignments.map(a => a.subject_name))];
  const classes = [...new Set(assignments.map(a => a.class_name))];

  const handleExport = () => {
    const headers = ['Judul', 'Mata Pelajaran', 'Kelas', 'Tipe', 'Deadline', 'Max Skor', 'Total Kumpul', 'Sudah Dinilai', 'Dibuat'];
    const rows = filtered.map(a => [a.title, a.subject_name, a.class_name, a.type, new Date(a.deadline).toLocaleDateString('id-ID'), a.max_score, a.total_submissions, a.graded_count, new Date(a.created_at).toLocaleDateString('id-ID')]);
    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `tugas-saya-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const colHelper = createColumnHelper<AssignmentData>();

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <BookOpen size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Tugas Saya</h1>
            <p className="text-sm text-gray-500">Daftar tugas yang Anda buat untuk siswa</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport} icon={<Download size={16} />} size="sm">Export</Button>
          <Button onClick={() => {}} icon={<Plus size={16} />}>Buat Tugas Baru</Button>
        </div>
      </div>

      <DataTable
        data={filtered}
        columns={[
          colHelper.text('title', 'Judul Tugas', { width: '200px', cell: row => <span className="font-medium max-w-[180px] truncate block">{row.title}</span> }),
          colHelper.text('subject_name', 'Mata Pelajaran', { width: '140px' }),
          colHelper.text('class_name', 'Kelas', { width: '80px', align: 'center' }),
          colHelper.text('type', 'Tipe', { width: '100px', align: 'center', cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', row.type === 'pilihan_ganda' ? 'bg-blue-100 text-blue-700' : row.type === 'esai' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700')}>{row.type}</span> }),
          colHelper.text('deadline', 'Deadline', { width: '120px', align: 'center', cell: row => new Date(row.deadline).toLocaleDateString('id-ID') }),
          colHelper.text('max_score', 'Max Skor', { width: '80px', align: 'center', cell: row => <span className="font-mono">{row.max_score}</span> }),
          colHelper.text('total_submissions', 'Total Kumpul', { width: '110px', align: 'center', cell: row => <span className="font-mono text-blue-600">{row.total_submissions}</span> }),
          colHelper.text('graded_count', 'Sudah Dinilai', { width: '110px', align: 'center', cell: row => <span className="font-mono text-green-600">{row.graded_count}</span> }),
          colHelper.text('created_at', 'Dibuat', { width: '110px', align: 'center', cell: row => new Date(row.created_at).toLocaleDateString('id-ID') }),
          colHelper.actions('actions', 'Aksi', row => (
            <div className="flex items-center justify-end gap-1.5">
              <Button variant="ghost" size="sm" icon={<Eye size={14} />} className="h-8 w-8 p-0" title="Lihat Detail" />
              <Button variant="ghost" size="sm" icon={<Edit size={14} />} className="h-8 w-8 p-0" title="Edit" />
              <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} className="h-8 w-8 p-0 text-red-600 hover:bg-red-50" title="Hapus" />
            </div>
          ), { width: '110px' }),
        ]}
        keyAccessor={d => d.id}
        searchKey="title"
        searchPlaceholder="Cari judul, mapel, atau kelas..."
        showSearch
        showFilters
        filterOptions={{
          subject_name: subjects.map(s => ({ value: s, label: s })),
          class_name: classes.map(c => ({ value: c, label: c })),
          status: [{ value: 'upcoming', label: 'Belum Deadline' }, { value: 'pending', label: 'Perlu Dinilai' }, { value: 'graded', label: 'Sudah Dinilai' }],
        }}
        emptyMessage="Belum ada tugas"
        emptyDescription="Buat tugas pertama untuk siswa Anda"
        className="premium-card"
      />
    </div>
  );
}