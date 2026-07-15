'use client';

import { useEffect, useState } from 'react';
import { getGradeLevels, createGradeLevel, updateGradeLevel, deleteGradeLevel } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import type { GradeLevel } from '@/types/database';
import { Plus, Edit, Trash2, Award, GripVertical, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

export default function GradeLevelsPage() {
  const [levels, setLevels] = useState<GradeLevel[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<GradeLevel | null>(null);
  const [form, setForm] = useState({ code: '', name: '', order_index: 0 });
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');

  async function load() {
    setLoading(true);
    const data = await getGradeLevels();
    setLevels(data.sort((a, b) => a.order_index - b.order_index));
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const filtered = levels.filter(l => !search || l.name.toLowerCase().includes(search.toLowerCase()));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editItem) {
      await updateGradeLevel(editItem.id, form);
    } else {
      await createGradeLevel(form);
    }
    setShowModal(false);
    setEditItem(null);
    setForm({ code: '', name: '', order_index: levels.length });
    load();
  }

  async function handleDelete(id: string) {
    if (confirm('Yakin hapus tingkat kelas ini?')) {
      await deleteGradeLevel(id);
      load();
    }
  }

  function moveUp(id: string) {
    const idx = levels.findIndex(l => l.id === id);
    if (idx <= 0) return;
    const newLevels = [...levels];
    [newLevels[idx - 1].order_index, newLevels[idx].order_index] = [newLevels[idx].order_index, newLevels[idx - 1].order_index];
    Promise.all([
      updateGradeLevel(newLevels[idx - 1].id, { order_index: newLevels[idx - 1].order_index }),
      updateGradeLevel(newLevels[idx].id, { order_index: newLevels[idx].order_index }),
    ]).then(load);
  }

  function moveDown(id: string) {
    const idx = levels.findIndex(l => l.id === id);
    if (idx >= levels.length - 1) return;
    const newLevels = [...levels];
    [newLevels[idx + 1].order_index, newLevels[idx].order_index] = [newLevels[idx].order_index, newLevels[idx + 1].order_index];
    Promise.all([
      updateGradeLevel(newLevels[idx + 1].id, { order_index: newLevels[idx + 1].order_index }),
      updateGradeLevel(newLevels[idx].id, { order_index: newLevels[idx].order_index }),
    ]).then(load);
  }

  const colHelper = createColumnHelper<GradeLevel>();

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/25">
            <Award size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Tingkat Kelas</h1>
            <p className="text-sm text-gray-500">Kelola tingkat/jenjang kelas (X, XI, XII, dll)</p>
          </div>
        </div>
        <Button onClick={() => { setEditItem(null); setForm({ code: '', name: '', order_index: levels.length }); setShowModal(true); }} icon={<Plus size={16} />}>Tambah Tingkat</Button>
      </div>

      <DataTable
        data={filtered}
        columns={[
          colHelper.text('order_index', 'Urutan', { width: '80px', align: 'center', cell: row => <span className="font-mono text-lg font-bold text-gray-600">{row.order_index + 1}</span> }),
          colHelper.text('code', 'Kode', { width: '100px', cell: row => <span className="font-mono bg-gray-100 px-2 py-1 rounded">{row.code}</span> }),
          colHelper.text('name', 'Nama', { cell: row => <span className="font-medium">{row.name}</span> }),
          colHelper.actions('actions', 'Aksi', row => (
            <div className="flex items-center justify-end gap-1">
              <Button variant="ghost" size="sm" icon={<ChevronUp size={14} />} className="h-8 w-8 p-0" onClick={() => moveUp(row.id)} disabled={row.order_index === 0} aria-label="Naikkan" />
              <Button variant="ghost" size="sm" icon={<ChevronDown size={14} />} className="h-8 w-8 p-0" onClick={() => moveDown(row.id)} disabled={row.order_index >= levels.length - 1} aria-label="Turunkan" />
              <Button variant="ghost" size="sm" icon={<Edit size={14} />} className="h-8 w-8 p-0" onClick={() => { setEditItem(row); setForm({ code: row.code, name: row.name, order_index: row.order_index }); setShowModal(true); }} />
              <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} className="h-8 w-8 p-0 text-red-600 hover:bg-red-50" onClick={() => handleDelete(row.id)} />
            </div>
          ), { width: '180px' }),
        ]}
        keyAccessor={d => d.id}
        searchKey="name"
        searchPlaceholder="Cari tingkat kelas..."
        showSearch
        emptyMessage="Belum ada tingkat kelas"
        emptyDescription="Tambahkan tingkat kelas terlebih dahulu"
        className="premium-card"
      />

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editItem ? 'Edit Tingkat Kelas' : 'Tambah Tingkat Kelas'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input id="code" label="Kode" required value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="X, XI, XII" maxLength={2} />
            <Input id="order_index" label="Urutan" type="number" min={0} required value={form.order_index} onChange={e => setForm({ ...form, order_index: Number(e.target.value) })} />
          </div>
          <Input id="name" label="Nama Lengkap" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Kelas 10, Kelas 11, ..." />
          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="ghost" onClick={() => setShowModal(false)}>Batal</Button>
            <Button type="submit">{editItem ? 'Simpan' : 'Tambah'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}