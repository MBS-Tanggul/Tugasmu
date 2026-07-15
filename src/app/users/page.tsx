'use client';

import { useEffect, useState } from 'react';
import { getProfiles, updateProfile } from '@/lib/api';
import type { Profile } from '@/types/database';
import { Edit, Search } from 'lucide-react';

export default function UsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Profile | null>(null);
  const [form, setForm] = useState({ nama: '' });

  async function load() { setUsers(await getProfiles()); }
  useEffect(() => { load(); }, []);

  const filtered = users.filter(u => {
    if (filter !== 'all' && u.role !== filter) return false;
    if (search && !u.nama.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  async function handleSave() {
    if (!editItem) return;
    await updateProfile(editItem.id, form);
    setShowModal(false);
    load();
  }

  const counts = {
    all: users.length,
    admin: users.filter(u => u.role === 'admin').length,
    guru: users.filter(u => u.role === 'guru').length,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff / Guru</h1>
          <p className="text-gray-500 mt-1">Kelola pengguna staff dan guru</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {(['all', 'admin', 'guru'] as const).map((key) => (
          <button key={key}
            onClick={() => setFilter(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filter === key ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}>
            {key === 'all' ? 'Semua' : key.charAt(0).toUpperCase() + key.slice(1)} ({counts[key]})
          </button>
        ))}
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input type="text" placeholder="Cari nama..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left p-4 text-sm font-medium text-gray-500">Nama</th>
              <th className="text-left p-4 text-sm font-medium text-gray-500">Role</th>
              <th className="text-right p-4 text-sm font-medium text-gray-500">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-900">{u.nama}</td>
                <td className="p-4">
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                    u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                  }`}>{u.role}</span>
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => { setEditItem(u); setForm({ nama: u.nama }); setShowModal(true); }}
                    className="p-2 text-gray-400 hover:text-blue-600">
                    <Edit size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && editItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Edit Pengguna</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Nama</label>
                <input type="text" value={form.nama}
                  onChange={e => setForm({ ...form, nama: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" />
              </div>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:text-gray-800">Batal</button>
                <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Simpan</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
