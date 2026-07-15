'use client';

import { useEffect, useState } from 'react';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { Search, Filter, Download, Users, Award, TrendingUp, BarChart2, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/cn';

type StudentStat = {
  id: string;
  nama: string;
  nis: string;
  kode_reg: string;
  class_name: string;
  grade_level: string;
  total_assignments: number;
  submitted: number;
  graded: number;
  avg_score: number;
  pass_rate: number;
  last_active: string | null;
};

export default function ReportsStudentsPage() {
  const [students, setStudents] = useState<StudentStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [filters, setFilters] = useState({ grade_level: '', class_id: '', status: '' });
  const [search, setSearch] = useState('');

  useEffect(() => {
    const mockData: StudentStat[] = [
      { id: '1', nama: 'Budi Santoso', nis: '1001', kode_reg: 'STU001', class_name: 'X-A', grade_level: 'Kelas 10', total_assignments: 12, submitted: 12, graded: 11, avg_score: 82, pass_rate: 92, last_active: '2024-01-15' },
      { id: '2', nama: 'Siti Aminah', nis: '1002', kode_reg: 'STU002', class_name: 'X-A', grade_level: 'Kelas 10', total_assignments: 12, submitted: 12, graded: 12, avg_score: 88, pass_rate: 100, last_active: '2024-01-16' },
      { id: '3', nama: 'Ahmad Rizki', nis: '1003', kode_reg: 'STU003', class_name: 'X-A', grade_level: 'Kelas 10', total_assignments: 12, submitted: 10, graded: 9, avg_score: 75, pass_rate: 78, last_active: '2024-01-14' },
      { id: '4', nama: 'Dewi Lestari', nis: '1004', kode_reg: 'STU004', class_name: 'X-B', grade_level: 'Kelas 10', total_assignments: 12, submitted: 11, graded: 11, avg_score: 85, pass_rate: 91, last_active: '2024-01-15' },
      { id: '5', nama: 'Rudi Hartono', nis: '1005', kode_reg: 'STU005', class_name: 'X-B', grade_level: 'Kelas 10', total_assignments: 12, submitted: 8, graded: 7, avg_score: 68, pass_rate: 57, last_active: '2024-01-10' },
      { id: '6', nama: 'Andi Wijaya', nis: '1101', kode_reg: 'STU006', class_name: 'XI-A', grade_level: 'Kelas 11', total_assignments: 15, submitted: 15, graded: 14, avg_score: 80, pass_rate: 87, last_active: '2024-01-16' },
      { id: '7', nama: 'Rina Kusuma', nis: '1102', kode_reg: 'STU007', class_name: 'XI-A', grade_level: 'Kelas 11', total_assignments: 15, submitted: 14, graded: 13, avg_score: 78, pass_rate: 85, last_active: '2024-01-15' },
      { id: '8', nama: 'Bambang Sutrisno', nis: '1201', kode_reg: 'STU008', class_name: 'XII-A', grade_level: 'Kelas 12', total_assignments: 10, submitted: 10, graded: 10, avg_score: 85, pass_rate: 100, last_active: '2024-01-16' },
    ];
    setStudents(mockData);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const filtered = students.filter(s => {
    if (filters.grade_level && s.grade_level !== filters.grade_level) return false;
    if (filters.class_id && s.class_name !== filters.class_id) return false;
    if (search && !s.nama.toLowerCase().includes(search.toLowerCase()) && !s.nis.includes(search)) return false;
    return true;
  });

  const handleExport = () => {
    const headers = ['Nama', 'NIS', 'Kode Reg', 'Kelas', 'Tingkat', 'Total Tugas', 'Dikumpulkan', 'Dinilai', 'Rata-rata', 'Lulus (%)', 'Aktif Terakhir'];
    const rows = filtered.map(s => [s.nama, s.nis, s.kode_reg, s.class_name, s.grade_level, s.total_assignments, s.submitted, s.graded, s.avg_score, s.pass_rate, s.last_active || '-']);
    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `statistik-siswa-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const colHelper = createColumnHelper<StudentStat>();

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
            <BarChart2 size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Statistik Siswa</h1>
            <p className="text-sm text-gray-500">Analisis performa dan aktivitas siswa per kelas dan tingkat</p>
          </div>
        </div>
        <Button onClick={handleExport} icon={<Download size={16} />} variant="outline">Export CSV</Button>
      </div>

      <DataTable
        data={filtered}
        columns={[
          colHelper.text('nama', 'Nama Siswa', { width: '180px', cell: row => <span className="font-medium">{row.nama}</span> }),
          colHelper.text('nis', 'NIS', { width: '80px', cell: row => <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">{row.nis}</span> }),
          colHelper.text('kode_reg', 'Kode Reg', { width: '100px', cell: row => <span className="font-mono bg-blue-50 px-2 py-1 rounded text-xs text-blue-700">{row.kode_reg}</span> }),
          colHelper.text('class_name', 'Kelas', { width: '80px', align: 'center' }),
          colHelper.text('grade_level', 'Tingkat', { width: '100px', cell: row => <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700">{row.grade_level}</span> }),
          colHelper.text('total_assignments', 'Total Tugas', { width: '100px', align: 'center', cell: row => <span className="font-mono">{row.total_assignments}</span> }),
          colHelper.text('submitted', 'Dikumpulkan', { width: '110px', align: 'center', cell: row => <span className="font-mono text-green-600">{row.submitted}</span> }),
          colHelper.text('graded', 'Dinilai', { width: '90px', align: 'center', cell: row => <span className="font-mono text-blue-600">{row.graded}</span> }),
          colHelper.text('avg_score', 'Rata-rata', { width: '100px', align: 'center', cell: row => <span className={cn('font-mono font-bold', row.avg_score >= 75 ? 'text-green-600' : row.avg_score >= 60 ? 'text-yellow-600' : 'text-red-600')}>{row.avg_score}</span> }),
          colHelper.text('pass_rate', 'Lulus (%)', { width: '100px', align: 'center', cell: row => <span className={cn('font-mono font-bold', row.pass_rate >= 80 ? 'text-green-600' : row.pass_rate >= 60 ? 'text-yellow-600' : 'text-red-600')}>{row.pass_rate}%</span> }),
          colHelper.text('last_active', 'Aktif Terakhir', { width: '130px', align: 'center', cell: row => row.last_active ? new Date(row.last_active).toLocaleDateString('id-ID') : <span className="text-gray-400">-</span> }),
        ]}
        keyAccessor={d => d.id}
        searchKey="nama"
        searchPlaceholder="Cari nama atau NIS..."
        showSearch
        showFilters
        filterOptions={{
          grade_level: [...new Set(students.map(s => s.grade_level))].map(g => ({ value: g, label: g })),
          class_id: [...new Set(students.map(s => s.class_name))].map(c => ({ value: c, label: c })),
        }}
        emptyMessage="Belum ada data statistik siswa"
        emptyDescription="Data akan muncul setelah siswa mengumpulkan tugas"
        className="premium-card"
      />
    </div>
  );
}