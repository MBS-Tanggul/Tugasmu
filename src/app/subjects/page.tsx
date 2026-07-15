'use client';

import { useEffect, useState } from 'react';
import { getSubjects, getClasses, getProfiles, createSubject, updateSubject, deleteSubject } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { TableSkeleton } from '@/components/ui/Loading';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Subject, Class, Profile } from '@/types/database';
import { Plus, Edit, Trash2, BookMarked } from 'lucide-react';

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [teachers, setTeachers] = useState<Profile[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Subject | null>(null);
  const [form, setForm] = useState({ nama_mapel: '', guru_id: '', kelas_id: '' });
  const [loading, setLoading] = useState(true);

  async function load() {
    setSubjects(await getSubjects());
    setClasses(await getClasses());
    setTeachers(await getProfiles('guru'));
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editItem) {
      await updateSubject(editItem.id, form);
    } else {
      await createSubject(form);
    }
    setShowModal(false);
    setEditItem(null);
    setForm({ nama_mapel: '', guru_id: '', kelas_id: '' });
    load();
  }

  async function handleDelete(id: string) {
    if (confirm('Yakin hapus mata pelajaran ini?')) {
      await deleteSubject(id);
      load();
    }
  }

  function getNamaGuru(id: string) { return teachers.find(t => t.id === id)?.nama || '-'; }
  function getNamaKelas(id: string) { return classes.find(c => c.id === id)?.nama_kelas || '-'; }

  if (loading) return <TableSkeleton rows={5} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mata Pelajaran</h1>
          <p className="page-subtitle">Kelola data mata pelajaran dan pengajar</p>
        </div>
        <Button onClick={() => { setEditItem(null); setForm({ nama_mapel: '', guru_id: '', kelas_id: '' }); setShowModal(true); }} icon={<Plus size={16} />}>
          Tambah Mapel
        </Button>
      </div>

      <div className="table-wrap">
        {subjects.length === 0 ? (
          <EmptyState icon={BookMarked} title="Belum ada mapel" description="Tambahkan mata pelajaran terlebih dahulu" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="table-header">
                <tr>
                  <th>Mata Pelajaran</th>
                  <th>Guru Pengajar</th>
                  <th>Kelas</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {subjects.map((s) => (
                  <tr key={s.id}>
                    <td className="font-medium text-gray-900">{s.nama_mapel}</td>
                    <td className="text-muted-foreground">{getNamaGuru(s.guru_id)}</td>
                    <td className="text-muted-foreground">{getNamaKelas(s.kelas_id)}</td>
                    <td className="text-right">
                      <button
                        onClick={() => { setEditItem(s); setForm({ nama_mapel: s.nama_mapel, guru_id: s.guru_id, kelas_id: s.kelas_id }); setShowModal(true); }}
                        className="p-2 text-muted-foreground hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors inline-flex"
                      >
                        <Edit size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="p-2 text-muted-foreground hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors inline-flex"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editItem ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input id="nama_mapel" label="Nama Mapel" required value={form.nama_mapel}
            onChange={e => setForm({ ...form, nama_mapel: e.target.value })} placeholder="Matematika, Bahasa Indonesia, ..." />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Guru Pengajar</label>
            <select required value={form.guru_id} onChange={e => setForm({ ...form, guru_id: e.target.value })}
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">- Pilih -</option>
              {teachers.map(t => <option key={t.id} value={t.id}>{t.nama}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Kelas</label>
            <select required value={form.kelas_id} onChange={e => setForm({ ...form, kelas_id: e.target.value })}
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">- Pilih -</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.nama_kelas}</option>)}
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
