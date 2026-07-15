'use client';

import { useEffect, useState } from 'react';
import { getStudents, getClasses, createStudent, updateStudent, deleteStudent } from '@/lib/api';
import type { Student, Class } from '@/types/database';
import { Plus, Edit, Trash2, Search } from 'lucide-react';

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Student | null>(null);
  const [form, setForm] = useState({ nama: '', kode_reg: '', pin_hash: '', kelas_id: '', is_active: true });

  async function load() {
    setStudents(await getStudents());
    setClasses(await getClasses());
  }

  useEffect(() => { load(); }, []);

  const filtered = students.filter(s => {
    if (filterKelas && s.kelas_id !== filterKelas) return false;
    if (search && !s.nama.toLowerCase().includes(search.toLowerCase()) && !s.kode_reg.includes(search)) return false;
    return true;
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editItem) {
      await updateStudent(editItem.id, form);
    } else {
      await createStudent(form);
    }
    setShowModal(false);
    setEditItem(null);
    setForm({ nama: '', kode_reg: '', pin_hash: '', kelas_id: '', is_active: true });
    load();
  }

  async function handleDelete(id: string) {
    if (confirm('Yakin hapus siswa ini?')) {
      await deleteStudent(id);
      load();
    }
  }

  function getNamaKelas(id: string) { return classes.find(c => c.id === id)?.nama_kelas || '-'; }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Siswa</h1>
          <p className="text-gray-500 mt-1">Kelola data siswa</p>
        </div>
        <button onClick={() => { setEditItem(null); setForm({ nama: '', kode_reg: '', pin_hash: '', kelas_id: '', is_active: true }); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus size={18} /> Tambah Siswa
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" placeholder="Cari nama atau kode registrasi..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300" />
        </div>
        <select value={filterKelas} onChange={e => setFilterKelas(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300">
          <option value="">Semua Kelas</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.nama_kelas}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left p-4 text-sm font-medium text-gray-500">Nama</th>
              <th className="text-left p-4 text-sm font-medium text-gray-500">Kode Registrasi</th>
              <th className="text-left p-4 text-sm font-medium text-gray-500">Kelas</th>
              <th className="text-left p-4 text-sm font-medium text-gray-500">Status</th>
              <th className="text-right p-4 text-sm font-medium text-gray-500">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-900">{s.nama}</td>
                <td className="p-4">
                  <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{s.kode_reg}</span>
                </td>
                <td className="p-4 text-gray-600">{getNamaKelas(s.kelas_id)}</td>
                <td className="p-4">
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                    s.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>{s.is_active ? 'Aktif' : 'Nonaktif'}</span>
                </td>
                <td className="p-4 text-right">
                  <button onClick={() => { setEditItem(s); setForm({ nama: s.nama, kode_reg: s.kode_reg, pin_hash: s.pin_hash, kelas_id: s.kelas_id, is_active: s.is_active }); setShowModal(true); }}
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
            <h2 className="text-lg font-semibold mb-4">{editItem ? 'Edit Siswa' : 'Tambah Siswa'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Nama Lengkap</label>
                <input type="text" required value={form.nama}
                  onChange={e => setForm({ ...form, nama: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Kode Registrasi</label>
                <input type="text" required value={form.kode_reg}
                  onChange={e => setForm({ ...form, kode_reg: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">PIN</label>
                <input type="password" required={!editItem} value={form.pin_hash}
                  onChange={e => setForm({ ...form, pin_hash: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2"
                  placeholder={editItem ? '(biarkan kosong jika tidak diubah)' : ''} />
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
              <div className="flex items-center gap-2">
                <input type="checkbox" id="is_active" checked={form.is_active}
                  onChange={e => setForm({ ...form, is_active: e.target.checked })}
                  className="rounded border-gray-300" />
                <label htmlFor="is_active" className="text-sm text-gray-700">Aktif</label>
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
