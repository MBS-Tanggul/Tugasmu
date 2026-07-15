'use client';

import { useEffect, useState } from 'react';
import { getAcademicYears, createAcademicYear, updateAcademicYear, deleteAcademicYear, setActiveAcademicYear, getActiveAcademicYear } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import type { AcademicYear } from '@/types/database';
import { Plus, Edit, Trash2, Calendar, CheckCircle, Clock, Search } from 'lucide-react';
import { cn } from '@/lib/cn';

export default function AcademicYearsPage() {
  const [years, setYears] = useState<AcademicYear[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<AcademicYear | null>(null);
  const [form, setForm] = useState({ name: '', start_date: '', end_date: '', semester: 'ganjil' as const, is_active: false });
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');

  const handleAddNew = () => {
    setEditItem(null);
    setForm({ name: '', start_date: '', end_date: '', semester: 'ganjil', is_active: false });
    setShowModal(true);
  };

  async function load() {
    setLoading(true);
    const data = await getAcademicYears();
    setYears(data.sort((a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime()));
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const filtered = years.filter(y =>
    !search || y.name.toLowerCase().includes(search.toLowerCase())
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editItem) {
      await updateAcademicYear(editItem.id, form);
    } else {
      await createAcademicYear(form);
    }
    setShowModal(false);
    setEditItem(null);
    setForm({ name: '', start_date: '', end_date: '', semester: 'ganjil', is_active: false });
    load();
  }

  async function handleDelete(id: string) {
    if (confirm('Yakin hapus tahun ajaran ini? Data terkait bisa terdampak.')) {
      await deleteAcademicYear(id);
      load();
    }
  }

  async function handleSetActive(id: string) {
    await setActiveAcademicYear(id);
    load();
  }

  const colHelper = createColumnHelper<AcademicYear>();

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Calendar size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Tahun Ajaran</h1>
            <p className="text-sm text-gray-500">Kelola tahun ajaran dan semester aktif</p>
          </div>
        </div>
        <Button onClick={handleAddNew} icon={Plus} size="sm">Tambah Tahun Ajaran</Button>
      </div>

      <DataTable
        data={filtered}
        columns={[
          colHelper.text('name', 'Tahun Ajaran', { width: '200px', cell: row => <span className="font-medium">{row.name}</span> }),
          colHelper.text('semester', 'Semester', {
            width: '120px',
            cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', row.semester === 'ganjil' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700')}>{row.semester === 'ganjil' ? 'Ganjil' : 'Genap'}</span>,
          }),
          colHelper.date('start_date', 'Mulai', { width: '130px' }),
          colHelper.date('end_date', 'Selesai', { width: '130px' }),
          colHelper.text('is_active', 'Status', {
            width: '120px',
            align: 'center',
            cell: row => row.is_active ? (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                <CheckCircle size={12} /> Aktif
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">Nonaktif</span>
            ),
          }),
          colHelper.actions('actions', 'Aksi', row => (
            <div className="flex items-center justify-end gap-1.5">
              {!row.is_active && (
                <Button variant="ghost" size="sm" icon={<CheckCircle size={14} />} className="h-8 w-8 p-0 text-green-600 hover:bg-green-50" onClick={() => handleSetActive(row.id)} title="Set aktif" />
              )}
              <Button variant="ghost" size="sm" icon={<Edit size={14} />} className="h-8 w-8 p-0" onClick={() => { setEditItem(row); setForm({ name: row.name, start_date: row.start_date.split('T')[0], end_date: row.end_date.split('T')[0], semester: row.semester, is_active: row.is_active }); setShowModal(true); }} />
              <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} className="h-8 w-8 p-0 text-red-600 hover:bg-red-50" onClick={() => handleDelete(row.id)} />
            </div>
          ), { width: '140px' }),
        ]}
        keyAccessor={d => d.id}
        searchKey="name"
        searchPlaceholder="Cari tahun ajaran..."
        showSearch
        emptyMessage="Belum ada tahun ajaran"
        emptyDescription="Tambahkan tahun ajaran terlebih dahulu"
        className="premium-card"
      />

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editItem ? 'Edit Tahun Ajaran' : 'Tambah Tahun Ajaran'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input id="name" label="Nama Tahun Ajaran" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="2024/2025" />
          <div className="grid grid-cols-2 gap-4">
            <Input id="start_date" label="Tanggal Mulai" type="date" required value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} />
            <Input id="end_date" label="Tanggal Selesai" type="date" required value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Semester</label>
            <select value={form.semester} onChange={e => setForm({ ...form, semester: e.target.value as 'ganjil' | 'genap' })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="ganjil">Ganjil</option>
              <option value="genap">Genap</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="is_active" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} className="rounded border-gray-300" />
            <label htmlFor="is_active" className="text-sm text-gray-700">Jadikan tahun ajaran aktif</label>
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