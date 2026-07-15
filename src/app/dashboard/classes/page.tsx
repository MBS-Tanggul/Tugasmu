'use client';

import { useEffect, useState } from 'react';
import { getClassesWithDetails, getProfiles, createClass, updateClass, deleteClass, getAcademicYears, getGradeLevels } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import type { VClass, Profile, AcademicYear, GradeLevel } from '@/types/database';
import { Plus, Edit, Trash2, GraduationCap, School, Users, Calendar, Building2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export default function ClassesPage() {
  const [classes, setClasses] = useState<VClass[]>([]);
  const [teachers, setTeachers] = useState<Profile[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [gradeLevels, setGradeLevels] = useState<GradeLevel[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<VClass | null>(null);
  const [form, setForm] = useState({ nama_kelas: '', grade_level_id: '', academic_year_id: '', wali_kelas_id: '', max_students: 36, room_number: '' });
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');
  const [filterGrade, setFilterGrade] = useState('');
  const [filterYear, setFilterYear] = useState('');

  const handleAddNew = () => {
    setEditItem(null);
    setForm({ nama_kelas: '', grade_level_id: '', academic_year_id: '', wali_kelas_id: '', max_students: 36, room_number: '' });
    setShowModal(true);
  };

  async function load() {
    setLoading(true);
    const [c, t, ay, gl] = await Promise.all([
      getClassesWithDetails(),
      getProfiles('guru'),
      getAcademicYears(),
      getGradeLevels(),
    ]);
    setClasses(c);
    setTeachers(t);
    setAcademicYears(ay);
    setGradeLevels(gl);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const filtered = classes.filter(c => {
    if (filterGrade && c.grade_level_id !== filterGrade) return false;
    if (filterYear && c.academic_year_id !== filterYear) return false;
    if (search && !c.nama_kelas.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editItem) {
      await updateClass(editItem.id, form);
    } else {
      await createClass(form as any);
    }
    setShowModal(false);
    setEditItem(null);
    setForm({ nama_kelas: '', grade_level_id: '', academic_year_id: '', wali_kelas_id: '', max_students: 36, room_number: '' });
    load();
  }

  async function handleDelete(id: string) {
    if (confirm('Yakin hapus kelas ini? Data siswa dan jadwal terkait bisa terdampak.')) {
      await deleteClass(id);
      load();
    }
  }

  const colHelper = createColumnHelper<VClass>();

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
            <GraduationCap size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Kelas</h1>
            <p className="text-sm text-gray-500">Kelola data kelas, wali kelas, dan kapasitas</p>
          </div>
        </div>
        <Button onClick={handleAddNew} icon={<Plus size={16} />}>Tambah Kelas</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s' }}>
        <div className="gradient-stat bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25 !p-4">
          <div className="relative z-10">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><GraduationCap size={16} className="text-white" /></div>
            <p className="text-2xl font-bold tracking-tight">{classes.length}</p>
            <p className="text-xs text-white/80 mt-0.5">Total Kelas</p>
          </div>
        </div>
        <div className="gradient-stat bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25 !p-4">
          <div className="relative z-10">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Users size={16} className="text-white" /></div>
            <p className="text-2xl font-bold tracking-tight">{classes.reduce((sum, c) => sum + (c.student_count || 0), 0)}</p>
            <p className="text-xs text-white/80 mt-0.5">Total Siswa</p>
          </div>
        </div>
        <div className="gradient-stat bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-amber-500/25 !p-4">
          <div className="relative z-10">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Building2 size={16} className="text-white" /></div>
            <p className="text-2xl font-bold tracking-tight">{classes.filter(c => c.wali_kelas_nama).length}</p>
            <p className="text-xs text-white/80 mt-0.5">Punya Wali Kelas</p>
          </div>
        </div>
        <div className="gradient-stat bg-gradient-to-br from-purple-500 to-pink-600 shadow-lg shadow-purple-500/25 !p-4">
          <div className="relative z-10">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Calendar size={16} className="text-white" /></div>
            <p className="text-2xl font-bold tracking-tight">{new Set(classes.map(c => c.academic_year_id)).size}</p>
            <p className="text-xs text-white/80 mt-0.5">Tahun Ajaran</p>
          </div>
        </div>
      </div>

      <DataTable
        data={filtered}
        columns={[
          colHelper.text('nama_kelas', 'Nama Kelas', { width: '180px', cell: row => <span className="font-medium text-gray-900">{row.nama_kelas}</span> }),
          colHelper.text('grade_level_name', 'Tingkat', { width: '120px', cell: row => <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">{row.grade_level_name || '-'}</span> }),
          colHelper.text('academic_year_name', 'Tahun Ajaran', { width: '140px' }),
          colHelper.text('wali_kelas_nama', 'Wali Kelas', { width: '180px', cell: row => row.wali_kelas_nama ? <span>{row.wali_kelas_nama}</span> : <span className="text-gray-400 italic">-</span> }),
          colHelper.text('student_count', 'Jumlah Siswa', { width: '120px', align: 'center', cell: row => <span className="font-mono text-lg font-semibold">{row.student_count || 0} / {row.max_students}</span> }),
          colHelper.text('room_number', 'Ruangan', { width: '120px', cell: row => row.room_number || <span className="text-gray-400 italic">-</span> }),
          colHelper.actions('actions', 'Aksi', row => (
            <div className="flex items-center justify-end gap-1.5">
              <Button variant="ghost" size="sm" icon={<Edit size={14} />} className="h-8 w-8 p-0" onClick={() => { setEditItem(row); setForm({ nama_kelas: row.nama_kelas, grade_level_id: row.grade_level_id, academic_year_id: row.academic_year_id, wali_kelas_id: row.wali_kelas_id || '', max_students: row.max_students, room_number: row.room_number || '' }); setShowModal(true); }} />
              <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} className="h-8 w-8 p-0 text-red-600 hover:bg-red-50" onClick={() => handleDelete(row.id)} />
            </div>
          ), { width: '120px' }),
        ]}
        keyAccessor={d => d.id}
        searchKey="nama_kelas"
        searchPlaceholder="Cari nama kelas..."
        showSearch
        showFilters
        filterOptions={{
          grade_level_id: gradeLevels.map(g => ({ value: g.id, label: g.name })),
          academic_year_id: academicYears.map(a => ({ value: a.id, label: a.name })),
        }}
        emptyMessage="Belum ada kelas"
        emptyDescription="Tambahkan kelas terlebih dahulu"
        className="premium-card"
      />

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editItem ? 'Edit Kelas' : 'Tambah Kelas'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input id="nama_kelas" label="Nama Kelas" required value={form.nama_kelas} onChange={e => setForm({ ...form, nama_kelas: e.target.value })} placeholder="X-A, XI-B, XII-C" />
            <Input id="room_number" label="Nomor Ruangan" value={form.room_number} onChange={e => setForm({ ...form, room_number: e.target.value })} placeholder="R-101" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Tingkat Kelas</label>
              <select required value={form.grade_level_id} onChange={e => setForm({ ...form, grade_level_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">- Pilih -</option>
                {gradeLevels.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Tahun Ajaran</label>
              <select required value={form.academic_year_id} onChange={e => setForm({ ...form, academic_year_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">- Pilih -</option>
                {academicYears.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <Input id="max_students" label="Maks Siswa" type="number" min={1} max={50} required value={form.max_students} onChange={e => setForm({ ...form, max_students: Number(e.target.value) })} />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Wali Kelas</label>
            <select value={form.wali_kelas_id} onChange={e => setForm({ ...form, wali_kelas_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">- Pilih Wali Kelas -</option>
              {teachers.map(t => <option key={t.id} value={t.id}>{t.nama}</option>)}
            </select>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="ghost" onClick={() => setShowModal(false)}>Batal</Button>
            <Button type="submit">{editItem ? 'Simpan' : 'Tambah'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}