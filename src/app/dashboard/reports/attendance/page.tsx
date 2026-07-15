'use client';

import { useEffect, useState } from 'react';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { Search, Filter, Download, Calendar, Users, FileText, CheckCircle, XCircle, Clock } from 'lucide-react';
import { cn } from '@/lib/cn';

type AttendanceRecord = {
  id: string;
  student_name: string;
  student_code: string;
  class_name: string;
  date: string;
  status: 'hadir' | 'sakit' | 'izin' | 'alpa' | 'terlambat';
  time_in: string | null;
  time_out: string | null;
  notes: string | null;
};

export default function ReportsAttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [filters, setFilters] = useState({ class_id: '', date_from: '', date_to: '', status: '' });
  const [search, setSearch] = useState('');

  // Mock data - replace with actual API call
  useEffect(() => {
    const mockData: AttendanceRecord[] = [
      { id: '1', student_name: 'Budi Santoso', student_code: 'STU001', class_name: 'X-A', date: '2024-01-15', status: 'hadir', time_in: '07:00', time_out: '14:30', notes: null },
      { id: '2', student_name: 'Siti Aminah', student_code: 'STU002', class_name: 'X-A', date: '2024-01-15', status: 'hadir', time_in: '06:55', time_out: '14:30', notes: null },
      { id: '3', student_name: 'Ahmad Rizki', student_code: 'STU003', class_name: 'X-A', date: '2024-01-15', status: 'sakit', time_in: null, time_out: null, notes: 'Demam tinggi' },
      { id: '4', student_name: 'Dewi Lestari', student_code: 'STU004', class_name: 'X-B', date: '2024-01-15', status: 'izin', time_in: null, time_out: null, notes: 'Acara keluarga' },
      { id: '5', student_name: 'Rudi Hartono', student_code: 'STU005', class_name: 'X-B', date: '2024-01-15', status: 'alpa', time_in: null, time_out: null, notes: null },
      { id: '6', student_name: 'Budi Santoso', student_code: 'STU001', class_name: 'X-A', date: '2024-01-16', status: 'hadir', time_in: '07:05', time_out: '14:30', notes: 'Terlambat 5 menit' },
      { id: '7', student_name: 'Siti Aminah', student_code: 'STU002', class_name: 'X-A', date: '2024-01-16', status: 'hadir', time_in: '06:58', time_out: '14:30', notes: null },
      { id: '8', student_name: 'Ahmad Rizki', student_code: 'STU003', class_name: 'X-A', date: '2024-01-16', status: 'hadir', time_in: '07:00', time_out: '14:30', notes: null },
    ];
    setRecords(mockData);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const filtered = records.filter(r => {
    if (filters.class_id && r.class_name !== filters.class_id) return false;
    if (filters.date_from && r.date < filters.date_from) return false;
    if (filters.date_to && r.date > filters.date_to) return false;
    if (filters.status && r.status !== filters.status) return false;
    if (search && !r.student_name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const stats = {
    hadir: filtered.filter(r => r.status === 'hadir').length,
    sakit: filtered.filter(r => r.status === 'sakit').length,
    izin: filtered.filter(r => r.status === 'izin').length,
    alpa: filtered.filter(r => r.status === 'alpa').length,
    terlambat: filtered.filter(r => r.status === 'terlambat').length,
  };

  const handleExport = () => {
    const headers = ['Nama Siswa', 'NIS', 'Kelas', 'Tanggal', 'Status', 'Jam Masuk', 'Jam Keluar', 'Keterangan'];
    const rows = filtered.map(r => [r.student_name, r.student_code, r.class_name, r.date, r.status, r.time_in || '-', r.time_out || '-', r.notes || '-']);
    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `absensi-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const colHelper = createColumnHelper<AttendanceRecord>();

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <FileText size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Laporan Absensi</h1>
            <p className="text-sm text-gray-500">Rekap kehadiran siswa per kelas dan tanggal</p>
          </div>
        </div>
        <Button onClick={handleExport} icon={<Download size={16} />} variant="outline">Export CSV</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s' }}>
        <div className="gradient-stat bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><CheckCircle size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{stats.hadir}</p><p className="text-xs text-white/80 mt-0.5">Hadir</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Calendar size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{stats.sakit}</p><p className="text-xs text-white/80 mt-0.5">Sakit</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-amber-500 to-orange-500 shadow-lg shadow-amber-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Clock size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{stats.izin}</p><p className="text-xs text-white/80 mt-0.5">Izin</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-red-500 to-rose-500 shadow-lg shadow-red-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><XCircle size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{stats.alpa}</p><p className="text-xs text-white/80 mt-0.5">Alpa</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-yellow-500 to-amber-500 shadow-lg shadow-yellow-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Clock size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{stats.terlambat}</p><p className="text-xs text-white/80 mt-0.5">Terlambat</p></div></div>
      </div>

      <DataTable
        data={filtered}
        columns={[
          colHelper.text('date', 'Tanggal', { width: '110px', align: 'center', cell: row => new Date(row.date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }) }),
          colHelper.text('student_name', 'Nama Siswa', { width: '180px', cell: row => <span className="font-medium">{row.student_name}</span> }),
          colHelper.text('student_code', 'NIS', { width: '100px', cell: row => <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">{row.student_code}</span> }),
          colHelper.text('class_name', 'Kelas', { width: '80px', align: 'center' }),
          colHelper.text('status', 'Status', { width: '110px', align: 'center', cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
            row.status === 'hadir' ? 'bg-green-100 text-green-700' :
            row.status === 'sakit' ? 'bg-blue-100 text-blue-700' :
            row.status === 'izin' ? 'bg-amber-100 text-amber-700' :
            row.status === 'alpa' ? 'bg-red-100 text-red-700' :
            'bg-yellow-100 text-yellow-700')}>{row.status}</span> }),
          colHelper.text('time_in', 'Jam Masuk', { width: '100px', align: 'center', cell: row => row.time_in || <span className="text-gray-400">-</span> }),
          colHelper.text('time_out', 'Jam Keluar', { width: '100px', align: 'center', cell: row => row.time_out || <span className="text-gray-400">-</span> }),
          colHelper.text('notes', 'Keterangan', { cell: row => <span className="text-gray-500 max-w-xs truncate block">{row.notes || '-'}</span> }),
        ]}
        keyAccessor={d => d.id}
        searchKey="student_name"
        searchPlaceholder="Cari nama siswa..."
        showSearch
        showFilters
        filterOptions={{
          class_id: [...new Set(records.map(r => r.class_name))].map(c => ({ value: c, label: c })),
          status: [{ value: 'hadir', label: 'Hadir' }, { value: 'sakit', label: 'Sakit' }, { value: 'izin', label: 'Izin' }, { value: 'alpa', label: 'Alpa' }, { value: 'terlambat', label: 'Terlambat' }],
        }}
        emptyMessage="Belum ada data absensi"
        emptyDescription="Data absensi akan muncul di sini"
        className="premium-card"
      />
    </div>
  );
}