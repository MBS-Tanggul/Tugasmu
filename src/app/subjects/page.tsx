'use client';

import { useEffect, useState } from 'react';
import { getSubjects, getClasses, getProfiles, createSubject, updateSubject, deleteSubject } from '@/lib/api';
import type { Subject, Class, Profile } from '@/types/database';
import { Plus, Edit, Trash2 } from 'lucide-react';

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [teachers, setTeachers] = useState<Profile[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Subject | null>(null);
  const [form, setForm] = useState({ nama_mapel: '', guru_id: '', kelas_id: '' });

  async function load() {
    setSubjects(await getSubjects());
    setClasses(await getClasses());
    setTeachers(await getProfiles('guru'));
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

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mata Pelajaran</h1>
          <p className="text-gray-500 mt-1">Kelola data mata pelajaran</p>
        </div>
        <button
          onClick={() => { setEditItem(null); setForm({ nama_mapel: '', guru_id: '', kelas_id: '' }); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus size={18} /> Tambah Mapel
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left p-4 text-sm font-medium text-gray-500">Mata Pelajaran</th>
              <th className="text-left p-4 text-sm font-medium text-gray-500">Guru</th>
              <th className="text-left p-4 text-sm font-medium text-gray-500">Kelas</th>
              <th className="text-right p-4 text-sm font-medium text-gray-500">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {subjects.map((s) => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-900">{s.nama_mapel}</td>
                <td className="p-4 text-gray-600">{getNamaGuru(s.guru_id)}</td>
                <td className="p-4 text-gray-600">{getNamaKelas(s.kelas_id)}</td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => { setEditItem(s); setForm({ nama_mapel: s.nama_mapel, guru_id: s.guru_id, kelas_id: s.kelas_id }); setShowModal(true); }}
                    className="p-2 text-gray-400 hover:text-blue-600"><Edit size={16} /></button>
                  <button onClick={() => handleDelete(s.id)} className="p-2 text-gray-400 hover:text-red-600"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">{editItem ? 'Edit Mapel' : 'Tambah Mapel'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Nama Mapel</label>
                <input type="text" required value={form.nama_mapel}
                  onChange={e => setForm({ ...form, nama_mapel: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Guru</label>
                <select required value={form.guru_id}
                  onChange={e => setForm({ ...form, guru_id: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2">
                  <option value="">- Pilih -</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.nama}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Kelas</label>
                <select required value={form.kelas_id}
                  onChange={e => setForm({ ...form, kelas_id: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2">
                  <option value="">- Pilih -</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.nama_kelas}</option>)}
                </select>
              </div>
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600">Batal</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  {editItem ? 'Simpan' : 'Tambah'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
