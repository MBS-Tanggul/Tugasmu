'use client';

import { useEffect, useState } from 'react';
import { getSubjects, getSubjectAssignments, createSubject, updateSubject, deleteSubject, getProfiles, getClasses, getAcademicYears } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Subject, Profile, Class, AcademicYear, VSubject, VSubjectAssignment } from '@/types/database';
import { Plus, Edit, Trash2, BookMarked, Users, Calendar, Award } from 'lucide-react';
import { cn } from '@/lib/cn';

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<VSubject[]>([]);
  const [assignments, setAssignments] = useState<VSubjectAssignment[]>([]);
  const [teachers, setTeachers] = useState<Profile[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [editItem, setEditItem] = useState<Subject | null>(null);
  const [editAssignment, setEditAssignment] = useState<VSubjectAssignment | null>(null);
  const [form, setForm] = useState({ nama_mapel: '', code: '', category: 'wajib', description: '', credits: 0 });
  const [assignmentForm, setAssignmentForm] = useState({ subject_id: '', teacher_id: '', class_id: '', academic_year_id: '', semester: 'ganjil' as 'ganjil' | 'genap' });
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'subjects' | 'assignments'>('subjects');

  async function load() {
    setLoading(true);
    const [s, a, t, c, ay] = await Promise.all([
      getSubjects(),
      getSubjectAssignments(),
      getProfiles('guru'),
      getClasses(),
      getAcademicYears(),
    ]);
    setSubjects(s);
    setAssignments(a);
    setTeachers(t);
    setClasses(c);
    setAcademicYears(ay);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editItem) {
      await updateSubject(editItem.id, form);
    } else {
      await createSubject(form);
    }
    setShowModal(false);
    setEditItem(null);
    setForm({ nama_mapel: '', code: '', category: 'wajib', description: '', credits: 0 });
    load();
  }

  async function handleAssignmentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editAssignment) {
      await updateSubjectAssignment(editAssignment.id, assignmentForm);
    } else {
      await createSubjectAssignment(assignmentForm);
    }
    setShowAssignmentModal(false);
    setEditAssignment(null);
    setAssignmentForm({ subject_id: '', teacher_id: '', class_id: '', academic_year_id: '', semester: 'ganjil' });
    load();
  }

  async function handleDelete(id: string) {
    if (confirm('Yakin hapus mata pelajaran ini?')) {
      await deleteSubject(id);
      load();
    }
  }

  async function handleAssignmentDelete(id: string) {
    if (confirm('Yakin hapus penugasan ini?')) {
      await deleteSubjectAssignment(id);
      load();
    }
  }

  const colHelper = createColumnHelper<VSubject>();
  const assignmentColHelper = createColumnHelper<VSubjectAssignment>();

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/25">
            <BookMarked size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Mata Pelajaran</h1>
            <p className="text-sm text-gray-500">Kelola mata pelajaran dan penugasan pengajar</p>
          </div>
        </div>
        <div className="flex gap-2">
          {activeTab === 'subjects' ? (
            <Button onClick={() => { setEditItem(null); setForm({ nama_mapel: '', code: '', category: 'wajib', description: '', credits: 0 }); setShowModal(true); }} icon={<Plus size={16} />}>Tambah Mapel</Button>
          ) : (
            <Button onClick={() => { setEditAssignment(null); setAssignmentForm({ subject_id: '', teacher_id: '', class_id: '', academic_year_id: '', semester: 'ganjil' }); setShowAssignmentModal(true); }} icon={<Plus size={16} />}>Tambah Penugasan</Button>
          )}
        </div>
      </div>

      <div className="flex gap-2 mb-6" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s' }}>
        <Button variant={activeTab === 'subjects' ? 'default' : 'outline'} onClick={() => setActiveTab('subjects')} icon={<BookMarked size={16} />}>Mata Pelajaran</Button>
        <Button variant={activeTab === 'assignments' ? 'default' : 'outline'} onClick={() => setActiveTab('assignments')} icon={<Users size={16} />}>Penugasan Guru</Button>
      </div>

      {activeTab === 'subjects' && (
        <DataTable
          data={subjects}
          columns={[
            colHelper.text('nama_mapel', 'Mata Pelajaran', { width: '200px', cell: row => <span className="font-medium">{row.nama_mapel}</span> }),
            colHelper.text('code', 'Kode', { width: '80px', cell: row => <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">{row.code || '-'}</span> }),
            colHelper.text('category', 'Kategori', {
              width: '120px',
              cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', row.category === 'wajib' ? 'bg-blue-100 text-blue-700' : row.category === 'pilihan' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700')}>{row.category || 'Wajib'}</span>,
            }),
            colHelper.text('credits', 'SKS', { width: '60px', align: 'center', cell: row => <span className="font-mono">{row.credits || '-'}</span> }),
            colHelper.text('description', 'Deskripsi', { cell: row => <span className="text-gray-500 max-w-xs truncate block">{row.description || '-'}</span> }),
            colHelper.actions('actions', 'Aksi', row => (
              <div className="flex items-center justify-end gap-1.5">
                <Button variant="ghost" size="sm" icon={<Edit size={14} />} className="h-8 w-8 p-0" onClick={() => { setEditItem(row); setForm({ nama_mapel: row.nama_mapel, code: row.code || '', category: row.category || 'wajib', description: row.description || '', credits: row.credits || 0 }); setShowModal(true); }} />
                <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} className="h-8 w-8 p-0 text-red-600 hover:bg-red-50" onClick={() => handleDelete(row.id)} />
              </div>
            ), { width: '100px' }),
          ]}
          keyAccessor={d => d.id}
          searchKey="nama_mapel"
          searchPlaceholder="Cari nama mapel..."
          showSearch
          emptyMessage="Belum ada mata pelajaran"
          emptyDescription="Tambahkan mata pelajaran terlebih dahulu"
          className="premium-card"
        />
      )}

      {activeTab === 'assignments' && (
        <DataTable
          data={assignments}
          columns={[
            assignmentColHelper.text('subject_name', 'Mata Pelajaran', { width: '180px', cell: row => <span className="font-medium">{row.subject_name}</span> }),
            assignmentColHelper.text('teacher_name', 'Guru', { width: '160px' }),
            assignmentColHelper.text('class_name', 'Kelas', { width: '120px' }),
            assignmentColHelper.text('academic_year_name', 'Tahun Ajaran', { width: '140px' }),
            assignmentColHelper.text('semester', 'Semester', { width: '100px', align: 'center', cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', row.semester === 'ganjil' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700')}>{row.semester === 'ganjil' ? 'Ganjil' : 'Genap'}</span> }),
            assignmentColHelper.actions('actions', 'Aksi', row => (
              <div className="flex items-center justify-end gap-1.5">
                <Button variant="ghost" size="sm" icon={<Edit size={14} />} className="h-8 w-8 p-0" onClick={() => { setEditAssignment(row); setAssignmentForm({ subject_id: row.subject_id, teacher_id: row.teacher_id, class_id: row.class_id, academic_year_id: row.academic_year_id, semester: row.semester }); setShowAssignmentModal(true); }} />
                <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} className="h-8 w-8 p-0 text-red-600 hover:bg-red-50" onClick={() => handleAssignmentDelete(row.id)} />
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
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editItem ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input id="nama_mapel" label="Nama Mapel" required value={form.nama_mapel} onChange={e => setForm({ ...form, nama_mapel: e.target.value })} placeholder="Matematika, Bahasa Indonesia, ..." />
          <div className="grid grid-cols-2 gap-4">
            <Input id="code" label="Kode" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="MTK, BIND, BING" />
            <Input id="credits" label="SKS" type="number" min={0} max={6} value={form.credits} onChange={e => setForm({ ...form, credits: Number(e.target.value) })} />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Kategori</label>
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="wajib">Wajib</option>
              <option value="pilihan">Pilihan</option>
              <option value="muatan_lokal">Muatan Lokal</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Deskripsi</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="Deskripsi singkat..." />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="ghost" onClick={() => setShowModal(false)}>Batal</Button>
            <Button type="submit">{editItem ? 'Simpan' : 'Tambah'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={showAssignmentModal} onClose={() => setShowAssignmentModal(false)} title={editAssignment ? 'Edit Penugasan' : 'Tambah Penugasan'} size="lg">
        <form onSubmit={handleAssignmentSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Mata Pelajaran</label>
              <select required value={assignmentForm.subject_id} onChange={e => setAssignmentForm({ ...assignmentForm, subject_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">- Pilih -</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.nama_mapel}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Guru</label>
              <select required value={assignmentForm.teacher_id} onChange={e => setAssignmentForm({ ...assignmentForm, teacher_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">- Pilih -</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.nama}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Kelas</label>
              <select required value={assignmentForm.class_id} onChange={e => setAssignmentForm({ ...assignmentForm, class_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">- Pilih -</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.nama_kelas}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Tahun Ajaran</label>
              <select required value={assignmentForm.academic_year_id} onChange={e => setAssignmentForm({ ...assignmentForm, academic_year_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">- Pilih -</option>
                {academicYears.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Semester</label>
              <select value={assignmentForm.semester} onChange={e => setAssignmentForm({ ...assignmentForm, semester: e.target.value as 'ganjil' | 'genap' })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="ganjil">Ganjil</option>
                <option value="genap">Genap</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="ghost" onClick={() => setShowAssignmentModal(false)}>Batal</Button>
            <Button type="submit">{editAssignment ? 'Simpan' : 'Tambah'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}