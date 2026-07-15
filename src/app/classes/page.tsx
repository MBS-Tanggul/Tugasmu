'use client';

import { useEffect, useState } from 'react';
import { getClasses, getProfiles, createClass, updateClass, deleteClass } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { TableSkeleton } from '@/components/ui/Loading';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Class, Profile } from '@/types/database';
import { Plus, Edit, Trash2, GraduationCap, School } from 'lucide-react';

export default function ClassesPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [teachers, setTeachers] = useState<Profile[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Class | null>(null);
  const [form, setForm] = useState({ nama_kelas: '', wali_kelas_id: '' });
  const [loading, setLoading] = useState(true);

  async function load() {
    setClasses(await getClasses());
    setTeachers(await getProfiles('guru'));
    setLoading(false);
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
    if (confirm('Yakin hapus kelas ini? Data terkait bisa terdampak.')) {
      await deleteClass(id);
      load();
    }
  }

  if (loading) return <TableSkeleton rows={4} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Kelas</h1>
          <p className="page-subtitle">Kelola data kelas dan wali kelas</p>
        </div>
        <Button
          onClick={() => { setEditItem(null); setForm({ nama_kelas: '', wali_kelas_id: '' }); setShowModal(true); }}
          icon={<Plus size={16} />}
        >
          Tambah Kelas
        </Button>
      </div>

      {classes.length === 0 ? (
        <EmptyState
          icon={School}
          title="Belum ada kelas"
          description="Tambahkan kelas terlebih dahulu"
          action={<Button onClick={() => { setEditItem(null); setForm({ nama_kelas: '', wali_kelas_id: '' }); setShowModal(true); }} variant="outline" size="sm" icon={<Plus size={14} />}>Tambah Kelas</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {classes.map((c) => {
            const wali = teachers.find(t => t.id === c.wali_kelas_id);
            return (
              <Card key={c.id} hover>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                      <GraduationCap className="text-primary" size={20} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{c.nama_kelas}</h3>
                      <p className="text-xs text-muted-foreground truncate">
                        Wali: {wali?.nama || <span className="italic">-</span>}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditItem(c); setForm({ nama_kelas: c.nama_kelas, wali_kelas_id: c.wali_kelas_id || '' }); setShowModal(true); }}
                      className="p-2 text-muted-foreground hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit size={15} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }}
                      className="p-2 text-muted-foreground hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editItem ? 'Edit Kelas' : 'Tambah Kelas'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="nama_kelas"
            label="Nama Kelas"
            required
            value={form.nama_kelas}
            onChange={e => setForm({ ...form, nama_kelas: e.target.value })}
            placeholder="Contoh: X-A, XI-B"
          />
          <div className="space-y-1.5">
            <label htmlFor="wali_kelas" className="block text-sm font-medium text-gray-700">Wali Kelas</label>
            <select
              id="wali_kelas"
              value={form.wali_kelas_id}
              onChange={e => setForm({ ...form, wali_kelas_id: e.target.value })}
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">- Pilih -</option>
              {teachers.map(t => <option key={t.id} value={t.id}>{t.nama}</option>)}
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
