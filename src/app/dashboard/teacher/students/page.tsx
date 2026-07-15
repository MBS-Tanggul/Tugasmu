'use client';

import { useEffect, useState } from 'react';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { Users, Search, Filter, Award, GraduationCap, Eye, Download } from 'lucide-react';
import { cn } from '@/lib/cn';

type StudentData = {
  id: string;
  nama: string;
  nis: string;
  kode_reg: string;
  class_name: string;
  grade_level: string;
  status: 'aktif' | 'nonaktif' | 'lulus' | 'keluar';
  is_active: boolean;
  parent_name: string | null;
  parent_phone: string | null;
  last_login: string | null;
};

export default function TeacherStudentsPage() {
  const [students, setStudents] = useState<StudentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    const mockData: StudentData[] = [
      { id: '1', nama: 'Budi Santoso', nis: '1001', kode_reg: 'STU001', class_name: 'X-A', grade_level: 'Kelas 10', status: 'aktif', is_active: true, parent_name: 'Budi Sr', parent_phone: '081234567890', last_login: '2024-01-15' },
      { id: '2', nama: 'Siti Aminah', nis: '1002', kode_reg: 'STU002', class_name: 'X-A', grade_level: 'Kelas 10', status: 'aktif', is_active: true, parent_name: 'Aminah Sr', parent_phone: '081234567891', last_login: '2024-01-16' },
      { id: '3', nama: 'Ahmad Rizki', nis: '1003', kode_reg: 'STU003', class_name: 'X-A', grade_level: 'Kelas 10', status: 'aktif', is_active: true, parent_name: 'Rizki Sr', parent_phone: '081234567892', last_login: '2024-01-14' },
      { id: '4', nama: 'Dewi Lestari', nis: '1004', kode_reg: 'STU004', class_name: 'X-B', grade_level: 'Kelas 10', status: 'aktif', is_active: true, parent_name: 'Lestari Sr', parent_phone: '081234567893', last_login: '2024-01-15' },
      { id: '5', nama: 'Rudi Hartono', nis: '1005', kode_reg: 'STU005', class_name: 'X-B', grade_level: 'Kelas 10', status: 'nonaktif', is_active: false, parent_name: 'Hartono Sr', parent_phone: '081234567894', last_login: '2024-01-10' },
      { id: '6', nama: 'Andi Wijaya', nis: '1101', kode_reg: 'STU006', class_name: 'XI-A', grade_level: 'Kelas 11', status: 'aktif', is_active: true, parent_name: 'Wijaya Sr', parent_phone: '081234567895', last_login: '2024-01-16' },
      { id: '7', nama: 'Rina Kusuma', nis: '1102', kode_reg: 'STU007', class_name: 'XI-A', grade_level: 'Kelas 11', status: 'aktif', is_active: true, parent_name: 'Kusuma Sr', parent_phone: '081234567896', last_login: '2024-01-15' },
      { id: '8', nama: 'Bambang Sutrisno', nis: '1201', kode_reg: 'STU008', class_name: 'XII-A', grade_level: 'Kelas 12', status: 'lulus', is_active: false, parent_name: 'Sutrisno Sr', parent_phone: '081234567897', last_login: '2024-01-16' },
    ];
    setStudents(mockData);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const filtered = students.filter(s => {
    if (filterClass && s.class_name !== filterClass) return false;
    if (filterStatus && s.status !== filterStatus) return false;
    if (search && !s.nama.toLowerCase().includes(search.toLowerCase()) && !s.nis.includes(search) && !s.kode_reg.includes(search)) return false;
    return true;
  });

  const classes = [...new Set(students.map(s => s.class_name))];

  const colHelper = createColumnHelper<StudentData>();

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Users size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Siswa Bimbingan</h1>
            <p className="text-sm text-gray-500">Data siswa di kelas yang Anda ampu</p>
          </div>
        </div>
      </div>

      <DataTable
        data={filtered}
        columns={[
          colHelper.text('nama', 'Nama Siswa', { width: '180px', cell: row => <span className="font-medium">{row.nama}</span> }),
          colHelper.text('nis', 'NIS', { width: '80px', cell: row => <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">{row.nis}</span> }),
          colHelper.text('kode_reg', 'Kode Reg', { width: '100px', cell: row => <span className="font-mono bg-blue-50 px-2 py-1 rounded text-xs text-blue-700">{row.kode_reg}</span> }),
          colHelper.text('class_name', 'Kelas', { width: '80px', align: 'center' }),
          colHelper.text('grade_level', 'Tingkat', { width: '100px', cell: row => <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700">{row.grade_level}</span> }),
          colHelper.text('status', 'Status', {
            width: '100px',
            align: 'center',
            cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
              row.status === 'aktif' ? 'bg-green-100 text-green-700' :
              row.status === 'lulus' ? 'bg-blue-100 text-blue-700' :
              row.status === 'keluar' ? 'bg-red-100 text-red-700' :
              'bg-gray-100 text-gray-700')}>{row.status}</span>,
          }),
          colHelper.text('parent_name', 'Orang Tua', { width: '140px', cell: row => row.parent_name || <span className="text-gray-400 italic">-</span> }),
          colHelper.text('parent_phone', 'Telp Orang Tua', { width: '140px', cell: row => row.parent_phone || <span className="text-gray-400 italic">-</span> }),
          colHelper.text('last_login', 'Login Terakhir', { width: '120px', align: 'center', cell: row => row.last_login ? new Date(row.last_login).toLocaleDateString('id-ID') : <span className="text-gray-400">-</span> }),
          colHelper.text('is_active', 'Aktif', { width: '80px', align: 'center', cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', row.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700')}>{row.is_active ? 'Ya' : 'Tidak'}</span> }),
        ]}
        keyAccessor={d => d.id}
        searchKey="nama"
        searchPlaceholder="Cari nama, NIS, atau kode registrasi..."
        showSearch
        showFilters
        filterOptions={{
          class_name: classes.map(c => ({ value: c, label: c })),
          status: [{ value: 'aktif', label: 'Aktif' }, { value: 'nonaktif', label: 'Nonaktif' }, { value: 'lulus', label: 'Lulus' }, { value: 'keluar', label: 'Keluar' }],
        }}
        emptyMessage="Belum ada siswa"
        emptyDescription="Data siswa akan muncul setelah admin menugaskan kelas ke Anda"
        className="premium-card"
      />
    </div>
  );
}