'use client';

import { useEffect, useState } from 'react';
import { getClasses, getProfiles, createClass, updateClass, deleteClass } from '@/lib/api';
import type { Class, Profile } from '@/types/database';
import { Plus, Edit, Trash2 } from 'lucide-react';

export default function ClassesPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [teachers, setTeachers] = useState<Profile[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Class | null>(null);
  const [form, setForm] = useState({ nama_kelas: '', wali_kelas_id: '' });

  async function load() {
    setClasses(await getClasses());
    setTeachers(await getProfiles('guru'));
  }

  useEffect(() => { load(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editItem) {
      await updateClass(editItem.id, form);
    } else {
      await createClass(form as any);
    }
    setShowModal(false);
    setEditItem(null);
    setForm({ nama_kelas: '', wali_kelas_id: '' });
    load();
  }

  async function handleDelete(id: string) {
    if (confirm('Yakin hapus kelas ini?')) {
      await deleteClass(id);
      load();
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kelas</h1>
          <p className="text-gray-500 mt-1">Kelola data kelas</p>
        </div>
        <button
          onClick={() => { setEditItem(null); setForm({ nama_kelas: '', wali_kelas_id: '' }); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus size={18} /> Tambah Kelas
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.map((c) => {
          const wali = teachers.find(t => t.id === c.wali_kelas_id);
          return (
            <div key={c.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{c.nama_kelas}</h3>
                  <p className="text-sm text-gray-500">
                    Wali: {wali?.nama || <span className="italic">-</span>}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { setEditItem(c); setForm({ nama_kelas: c.nama_kelas, wali_kelas_id: c.wali_kelas_id || '' }); setShowModal(true); }}
                    className="p-2 text-gray-400 hover:text-blue-600"
                  >
                    <Edit size={16} />
                  </button>
                  <button onClick={() => handleDelete(c.id)} className="p-2 text-gray-400 hover:text-red-600">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">{editItem ? 'Edit Kelas' : 'Tambah Kelas'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Nama Kelas</label>
                <input type="text" required value={form.nama_kelas}
                  onChange={e => setForm({ ...form, nama_kelas: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Wali Kelas</label>
                <select value={form.wali_kelas_id}
                  onChange={e => setForm({ ...form, wali_kelas_id: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2">
                  <option value="">- Pilih -</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.nama}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:text-gray-800">Batal</button>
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
