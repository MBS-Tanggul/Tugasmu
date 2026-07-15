'use client';

import { useEffect, useState } from 'react';
import { getSubjectAssignments, getProfiles, getSubjects, getClasses, getAcademicYears, createSubjectAssignment, updateSubjectAssignment, deleteSubjectAssignment } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import type { VSubjectAssignment, Profile, Subject, Class, AcademicYear } from '@/types/database';
import { Plus, Edit, Trash2, Users, Calendar, Search, BookUser } from 'lucide-react';
import { cn } from '@/lib/cn';

export default function SubjectAssignmentsPage() {
  const [assignments, setAssignments] = useState<VSubjectAssignment[]>([]);
  const [teachers, setTeachers] = useState<Profile[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<VSubjectAssignment | null>(null);
  const [form, setForm] = useState({ teacher_id: '', subject_id: '', class_id: '', academic_year_id: '', semester: 'ganjil' as 'ganjil' | 'genap' });
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');

  async function load() {
    setLoading(true);
    const [a, t, s, c, ay] = await Promise.all([
      getSubjectAssignments(),
      getProfiles('guru'),
      getSubjects(),
      getClasses(),
      getAcademicYears(),
    ]);
    setAssignments(a);
    setTeachers(t);
    setSubjects(s);
    setClasses(c);
    setAcademicYears(ay);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const filtered = assignments.filter(a =>
    !search || a.subject_name?.toLowerCase().includes(search.toLowerCase()) ||
    a.teacher_name?.toLowerCase().includes(search.toLowerCase()) ||
    a.class_name?.toLowerCase().includes(search.toLowerCase())
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editItem) {
      await updateSubjectAssignment(editItem.id, form);
    } else {
      await createSubjectAssignment(form as any);
    }
    setShowModal(false);
    setEditItem(null);
    setForm({ teacher_id: '', subject_id: '', class_id: '', academic_year_id: '', semester: 'ganjil' });
    load();
  }

  async function handleDelete(id: string) {
    if (confirm('Yakin hapus penugasan ini?')) {
      await deleteSubjectAssignment(id);
      load();
    }
  }

  const colHelper = createColumnHelper<VSubjectAssignment>();

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <BookUser size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Penugasan Mata Pelajaran</h1>
            <p className="text-sm text-gray-500">Kelola penugasan guru ke mata pelajaran dan kelas</p>
          </div>
        </div>
        <Button onClick={() => { setEditItem(null); setForm({ teacher_id: '', subject_id: '', class_id: '', academic_year_id: '', semester: 'ganjil' }); setShowModal(true); }} icon={<Plus size={16} />}>Tambah Penugasan</Button>
      </div>

      <DataTable
        data={filtered}
        columns={[
          colHelper.text('subject_name', 'Mata Pelajaran', { width: '200px', cell: row => <span className="font-medium">{row.subject_name}</span> }),
          colHelper.text('teacher_name', 'Guru', { width: '180px' }),
          colHelper.text('class_name', 'Kelas', { width: '120px' }),
          colHelper.text('academic_year_name', 'Tahun Ajaran', { width: '160px' }),
          colHelper.text('semester', 'Semester', { width: '120px', align: 'center', cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', row.semester === 'ganjil' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700')}>{row.semester === 'ganjil' ? 'Ganjil' : 'Genap'}</span> }),
          colHelper.actions('actions', 'Aksi', row => (
            <div className="flex items-center justify-end gap-1.5">
              <Button variant="ghost" size="sm" icon={<Edit size={14} />} className="h-8 w-8 p-0" onClick={() => { setEditItem(row); setForm({ teacher_id: row.teacher_id, subject_id: row.subject_id, class_id: row.class_id, academic_year_id: row.academic_year_id, semester: row.semester }); setShowModal(true); }} />
              <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} className="h-8 w-8 p-0 text-red-600 hover:bg-red-50" onClick={() => handleDelete(row.id)} />
            </div>
          ), { width: '100px' }),
        ]}
        keyAccessor={d => d.id}
        searchKey="subject_name"
        searchPlaceholder="Cari mapel, guru, atau kelas..."
        showSearch
        showFilters
        filterOptions={{
          academic_year_id: academicYears.map(a => ({ value: a.id, label: a.name })),
          semester: [{ value: 'ganjil', label: 'Ganjil' }, { value: 'genap', label: 'Genap' }],
        }}
        emptyMessage="Belum ada penugasan guru"
        emptyDescription="Tambahkan penugasan guru ke mata pelajaran dan kelas"
        className="premium-card"
      />

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editItem ? 'Edit Penugasan' : 'Tambah Penugasan'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Guru</label>
              <select required value={form.teacher_id} onChange={e => setForm({ ...form, teacher_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">- Pilih Guru -</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.nama}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Mata Pelajaran</label>
              <select required value={form.subject_id} onChange={e => setForm({ ...form, subject_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">- Pilih Mapel -</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.nama_mapel}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Kelas</label>
              <select required value={form.class_id} onChange={e => setForm({ ...form, class_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">- Pilih Kelas -</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.nama_kelas}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Tahun Ajaran</label>
              <select required value={form.academic_year_id} onChange={e => setForm({ ...form, academic_year_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">- Pilih -</option>
                {academicYears.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Semester</label>
              <select value={form.semester} onChange={e => setForm({ ...form, semester: e.target.value as 'ganjil' | 'genap' })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="ganjil">Ganjil</option>
                <option value="genap">Genap</option>
              </select>
            </div>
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