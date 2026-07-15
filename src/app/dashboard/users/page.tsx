'use client';

import { useEffect, useState } from 'react';
import { getProfiles, updateProfile, getSubjects, getClasses, getSubjectAssignments, createSubjectAssignment, deleteSubjectAssignment, getAcademicYears } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Profile, Subject, Class, VSubjectAssignment, AcademicYear } from '@/types/database';
import { Plus, Edit, Trash2, Users, Shield, GraduationCap, Search, BookUser, UserCheck, Settings, X, Calendar } from 'lucide-react';
import { cn } from '@/lib/cn';

export default function UsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [assignments, setAssignments] = useState<VSubjectAssignment[]>([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [editItem, setEditItem] = useState<Profile | null>(null);
  const [editAssignment, setEditAssignment] = useState<VSubjectAssignment | null>(null);
  const [form, setForm] = useState({ nama: '', email: '', phone: '', role: 'guru' as 'admin' | 'guru', status: 'aktif' as const, nip: '', address: '', birth_date: '', gender: 'L' as 'L' | 'P' });
  const [assignmentForm, setAssignmentForm] = useState({ teacher_id: '', subject_id: '', class_id: '', academic_year_id: '', semester: 'ganjil' as 'ganjil' | 'genap' });
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'staff' | 'assignments'>('staff');

  async function load() {
    setLoading(true);
    const [u, s, c, ay, a] = await Promise.all([
      getProfiles(),
      getSubjects(),
      getClasses(),
      getAcademicYears(),
      getSubjectAssignments(),
    ]);
    setUsers(u);
    setSubjects(s);
    setClasses(c);
    setAcademicYears(ay);
    setAssignments(a);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const filtered = users.filter(u => {
    if (filter !== 'all' && u.role !== filter) return false;
    if (search && !u.nama.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const counts = {
    all: users.length,
    admin: users.filter(u => u.role === 'admin').length,
    guru: users.filter(u => u.role === 'guru').length,
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editItem) {
      await updateProfile(editItem.id, form);
      setShowModal(false);
      load();
    }
  }

  async function handleAssignmentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editAssignment) {
      await updateSubjectAssignment(editAssignment.id, assignmentForm);
    } else {
      await createSubjectAssignment(assignmentForm as any);
    }
    setShowAssignmentModal(false);
    setEditAssignment(null);
    setAssignmentForm({ teacher_id: '', subject_id: '', class_id: '', academic_year_id: '', semester: 'ganjil' });
    load();
  }

  async function handleAssignmentDelete(id: string) {
    if (confirm('Yakin hapus penugasan ini?')) {
      await deleteSubjectAssignment(id);
      load();
    }
  }

  const colHelper = createColumnHelper<Profile>();
  const assignmentColHelper = createColumnHelper<VSubjectAssignment>();

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
            <Users size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Staff / Guru</h1>
            <p className="text-sm text-gray-500">Kelola pengguna staff, guru, dan penugasan mengajar</p>
          </div>
        </div>
        {activeTab === 'staff' && (
          <Button onClick={() => { setEditItem(null); setForm({ nama: '', email: '', phone: '', role: 'guru', status: 'aktif', nip: '', address: '', birth_date: '', gender: 'L' }); setShowModal(true); }} icon={<Plus size={16} />}>Tambah Staff</Button>
        )}
        {activeTab === 'assignments' && (
          <Button onClick={() => { setEditAssignment(null); setAssignmentForm({ teacher_id: '', subject_id: '', class_id: '', academic_year_id: '', semester: 'ganjil' }); setShowAssignmentModal(true); }} icon={<Plus size={16} />}>Tambah Penugasan</Button>
        )}
      </div>

      <div className="flex gap-2 mb-6" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s' }}>
        <Button variant={activeTab === 'staff' ? 'default' : 'outline'} onClick={() => setActiveTab('staff')} icon={<UserCheck size={16} />}>Data Staff</Button>
        <Button variant={activeTab === 'assignments' ? 'default' : 'outline'} onClick={() => setActiveTab('assignments')} icon={<BookUser size={16} />}>Penugasan Mengajar</Button>
      </div>

      {activeTab === 'staff' && (
        <>
          <div className="grid grid-cols-3 gap-4 mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s' }}>
            <div className="gradient-stat bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Users size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{counts.all}</p><p className="text-xs text-white/80 mt-0.5">Total Staff</p></div></div>
            <div className="gradient-stat bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Shield size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{counts.admin}</p><p className="text-xs text-white/80 mt-0.5">Admin</p></div></div>
            <div className="gradient-stat bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><GraduationCap size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{counts.guru}</p><p className="text-xs text-white/80 mt-0.5">Guru</p></div></div>
          </div>

          <DataTable
            data={filtered}
            columns={[
              colHelper.text('nama', 'Nama', { cell: row => <span className="font-medium">{row.nama}</span> }),
              colHelper.text('role', 'Role', {
                width: '100px',
                align: 'center',
                cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', row.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700')}>{row.role}</span>,
              }),
              colHelper.text('status', 'Status', {
                width: '100px',
                align: 'center',
                cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', row.status === 'aktif' ? 'bg-green-100 text-green-700' : row.status === 'cuti' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700')}>{row.status}</span>,
              }),
              colHelper.text('nip', 'NIP', { width: '140px', cell: row => row.nip ? <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{row.nip}</span> : <span className="text-gray-400 italic">-</span> }),
              colHelper.text('email', 'Email', { width: '200px', cell: row => row.email ? <span className="text-gray-600">{row.email}</span> : <span className="text-gray-400 italic">-</span> }),
              colHelper.text('phone', 'Telepon', { width: '140px', cell: row => row.phone || <span className="text-gray-400 italic">-</span> }),
              colHelper.actions('actions', 'Aksi', row => (
                <div className="flex items-center justify-end gap-1.5">
                  <Button variant="ghost" size="sm" icon={<Edit size={14} />} className="h-8 w-8 p-0" onClick={() => { setEditItem(row); setForm({ nama: row.nama, email: row.email || '', phone: row.phone || '', role: row.role, status: row.status, nip: row.nip || '', address: row.address || '', birth_date: row.birth_date?.split('T')[0] || '', gender: row.gender || 'L' }); setShowModal(true); }} />
                  {row.role === 'guru' && (
                    <Button variant="ghost" size="sm" icon={<BookUser size={14} />} className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-50" onClick={() => { setEditAssignment(null); setAssignmentForm({ teacher_id: row.id, subject_id: '', class_id: '', academic_year_id: '', semester: 'ganjil' }); setShowAssignmentModal(true); setActiveTab('assignments'); }} title="Tambah penugasan" />
                  )}
                </div>
              ), { width: '120px' }),
            ]}
            keyAccessor={d => d.id}
            searchKey="nama"
            searchPlaceholder="Cari nama..."
            showSearch
            showFilters
            filterOptions={{ role: [{ value: 'admin', label: 'Admin' }, { value: 'guru', label: 'Guru' }], status: [{ value: 'aktif', label: 'Aktif' }, { value: 'nonaktif', label: 'Nonaktif' }, { value: 'cuti', label: 'Cuti' }] }}
            emptyMessage="Belum ada pengguna"
            emptyDescription="Pengguna akan muncul di sini"
            className="premium-card"
          />

          <Modal open={showModal} onClose={() => setShowModal(false)} title={editItem ? 'Edit Pengguna' : 'Tambah Staff'} size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input id="nama" label="Nama Lengkap" required value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} placeholder="Nama lengkap" />
              <div className="grid grid-cols-2 gap-4">
                <Input id="email" label="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@sekolah.sch.id" />
                <Input id="phone" label="Telepon" type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="08xxxxxxxxxx" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Role</label>
                  <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value as 'admin' | 'guru' })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                    <option value="guru">Guru</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                    <option value="aktif">Aktif</option>
                    <option value="nonaktif">Nonaktif</option>
                    <option value="cuti">Cuti</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input id="nip" label="NIP" value={form.nip} onChange={e => setForm({ ...form, nip: e.target.value })} placeholder="198001012005011001" />
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Jenis Kelamin</label>
                  <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value as 'L' | 'P' })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                </div>
              </div>
              <Input id="birth_date" label="Tanggal Lahir" type="date" value={form.birth_date} onChange={e => setForm({ ...form, birth_date: e.target.value })} />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">Alamat</label>
                <textarea value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} rows={2} className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" placeholder="Alamat lengkap" />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <Button type="button" variant="ghost" onClick={() => setShowModal(false)}>Batal</Button>
                <Button type="submit">{editItem ? 'Simpan' : 'Tambah'}</Button>
              </div>
            </form>
          </Modal>
        </>
      )}

      {activeTab === 'assignments' && (
        <>
          <DataTable
            data={assignments}
            columns={[
              assignmentColHelper.text('subject_name', 'Mata Pelajaran', { width: '200px' }),
              assignmentColHelper.text('teacher_name', 'Guru', { width: '180px' }),
              assignmentColHelper.text('class_name', 'Kelas', { width: '120px' }),
              assignmentColHelper.text('academic_year_name', 'Tahun Ajaran', { width: '140px' }),
              assignmentColHelper.text('semester', 'Semester', { width: '100px', align: 'center', cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', row.semester === 'ganjil' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700')}>{row.semester === 'ganjil' ? 'Ganjil' : 'Genap'}</span> }),
              assignmentColHelper.actions('actions', 'Aksi', row => (
                <div className="flex items-center justify-end gap-1.5">
                  <Button variant="ghost" size="sm" icon={<Edit size={14} />} className="h-8 w-8 p-0" onClick={() => { setEditAssignment(row); setAssignmentForm({ teacher_id: row.teacher_id, subject_id: row.subject_id, class_id: row.class_id, academic_year_id: row.academic_year_id, semester: row.semester }); setShowAssignmentModal(true); }} />
                  <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} className="h-8 w-8 p-0 text-red-600 hover:bg-red-50" onClick={() => handleAssignmentDelete(row.id)} />
                </div>
              ), { width: '100px' }),
            ]}
            keyAccessor={d => d.id}
            searchKey="subject_name"
            searchPlaceholder="Cari mapel, guru, atau kelas..."
            showSearch
            showFilters
            emptyMessage="Belum ada penugasan mengajar"
            emptyDescription="Tambahkan penugasan guru ke mata pelajaran dan kelas"
            className="premium-card"
          />

          <Modal open={showAssignmentModal} onClose={() => setShowAssignmentModal(false)} title={editAssignment ? 'Edit Penugasan' : 'Tambah Penugasan'} size="lg">
            <form onSubmit={handleAssignmentSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Guru</label>
                  <select required value={assignmentForm.teacher_id} onChange={e => setAssignmentForm({ ...assignmentForm, teacher_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                    <option value="">- Pilih Guru -</option>
                    {users.filter(u => u.role === 'guru').map(t => <option key={t.id} value={t.id}>{t.nama}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Mata Pelajaran</label>
                  <select required value={assignmentForm.subject_id} onChange={e => setAssignmentForm({ ...assignmentForm, subject_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                    <option value="">- Pilih Mapel -</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.nama_mapel}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Kelas</label>
                  <select required value={assignmentForm.class_id} onChange={e => setAssignmentForm({ ...assignmentForm, class_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                    <option value="">- Pilih Kelas -</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.nama_kelas}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Tahun Ajaran</label>
                  <select required value={assignmentForm.academic_year_id} onChange={e => setAssignmentForm({ ...assignmentForm, academic_year_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                    <option value="">- Pilih -</option>
                    {academicYears.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Semester</label>
                  <select value={assignmentForm.semester} onChange={e => setAssignmentForm({ ...assignmentForm, semester: e.target.value as 'ganjil' | 'genap' })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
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
        </>
      )}
    </div>
  );
}