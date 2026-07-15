'use client';

import { useEffect, useState } from 'react';
import { getStudents, getClasses, getAcademicYears, getGradeLevels, createStudent, updateStudent, deleteStudent, bulkCreateStudents } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import type { VStudent, Class, AcademicYear, GradeLevel } from '@/types/database';
import { Plus, Edit, Trash2, Users, UserCheck, UserX, GraduationCap, Search, Upload, Download, Eye, Key } from 'lucide-react';
import { cn } from '@/lib/cn';

export default function StudentsPage() {
  const [students, setStudents] = useState<VStudent[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [gradeLevels, setGradeLevels] = useState<GradeLevel[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editItem, setEditItem] = useState<VStudent | null>(null);
  const [form, setForm] = useState({
    nama: '', nis: '', nisn: '', kode_reg: '', pin_hash: '',
    kelas_id: '', grade_level_id: '', academic_year_id: '',
    birth_date: '', birth_place: '', gender: 'L' as 'L' | 'P',
    religion: '', address: '', phone: '',
    parent_name: '', parent_phone: '', parent_email: '',
    enrollment_date: '', status: 'aktif' as const, is_active: true
  });
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterGrade, setFilterGrade] = useState('');

  async function load() {
    setLoading(true);
    const [s, c, ay, gl] = await Promise.all([
      getStudents(),
      getClasses(),
      getAcademicYears(),
      getGradeLevels(),
    ]);
    setStudents(s);
    setClasses(c);
    setAcademicYears(ay);
    setGradeLevels(gl);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const filtered = students.filter(s => {
    if (filterKelas && s.kelas_id !== filterKelas) return false;
    if (filterGrade && s.grade_level_id !== filterGrade) return false;
    if (filterStatus && s.status !== filterStatus) return false;
    if (search && !s.nama.toLowerCase().includes(search.toLowerCase()) && !s.kode_reg.includes(search) && !s.nis.includes(search)) return false;
    return true;
  });

  const totalActive = students.filter(s => s.is_active).length;
  const totalInactive = students.length - totalActive;
  const totalByGrade = gradeLevels.map(g => ({ grade: g.name, count: students.filter(s => s.grade_level_id === g.id).length }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editItem) {
      await updateStudent(editItem.id, form);
    } else {
      await createStudent(form as any);
    }
    setShowModal(false);
    setEditItem(null);
    resetForm();
    load();
  }

  async function handleImport(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const file = formData.get('file') as File;
    if (!file) return;

    const text = await file.text();
    const lines = text.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

    const studentsData = lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim());
      const obj: any = {};
      headers.forEach((h, i) => obj[h] = values[i]);
      return {
        nama: obj.nama,
        nis: obj.nis,
        nisn: obj.nisn || null,
        kode_reg: obj.kode_reg || obj.kode_reg || `STU${Date.now()}${Math.random().toString(36).substr(2, 4)}`,
        pin_hash: obj.pin || '1234',
        kelas_id: obj.kelas_id,
        grade_level_id: obj.grade_level_id,
        academic_year_id: obj.academic_year_id || academicYears[0]?.id,
        birth_date: obj.birth_date || null,
        birth_place: obj.birth_place || null,
        gender: obj.gender || 'L',
        religion: obj.religion || null,
        address: obj.address || null,
        phone: obj.phone || null,
        parent_name: obj.parent_name || null,
        parent_phone: obj.parent_phone || null,
        parent_email: obj.parent_email || null,
        enrollment_date: obj.enrollment_date || new Date().toISOString().split('T')[0],
        status: obj.status || 'aktif',
        is_active: obj.status !== 'keluar' && obj.status !== 'lulus',
      };
    }).filter(s => s.nama && s.kelas_id);

    if (studentsData.length > 0) {
      await bulkCreateStudents(studentsData);
      setShowImportModal(false);
      load();
    }
  }

  async function handleDelete(id: string) {
    if (confirm('Yakin hapus siswa ini? Data tugas dan nilai terkait akan ikut terhapus.')) {
      await deleteStudent(id);
      load();
    }
  }

  function resetForm() {
    setForm({
      nama: '', nis: '', nisn: '', kode_reg: '', pin_hash: '',
      kelas_id: '', grade_level_id: '', academic_year_id: '',
      birth_date: '', birth_place: '', gender: 'L',
      religion: '', address: '', phone: '',
      parent_name: '', parent_phone: '', parent_email: '',
      enrollment_date: '', status: 'aktif', is_active: true
    });
  }

  const colHelper = createColumnHelper<VStudent>();

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Users size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Siswa</h1>
            <p className="text-sm text-gray-500">Kelola data siswa, kode registrasi, dan PIN login</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowImportModal(true)} icon={<Upload size={16} />}>Import CSV</Button>
          <Button onClick={() => { setEditItem(null); resetForm(); setShowModal(true); }} icon={<Plus size={16} />}>Tambah Siswa</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s' }}>
        <div className="gradient-stat bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25 !p-4">
          <div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Users size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{students.length}</p><p className="text-xs text-white/80 mt-0.5">Total Siswa</p></div>
        </div>
        <div className="gradient-stat bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25 !p-4">
          <div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><UserCheck size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{totalActive}</p><p className="text-xs text-white/80 mt-0.5">Aktif</p></div>
        </div>
        <div className="gradient-stat bg-gradient-to-br from-amber-500 to-orange-500 shadow-lg shadow-amber-500/25 !p-4">
          <div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><UserX size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{totalInactive}</p><p className="text-xs text-white/80 mt-0.5">Nonaktif</p></div>
        </div>
        <div className="gradient-stat bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/25 !p-4">
          <div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><GraduationCap size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{classes.length}</p><p className="text-xs text-white/80 mt-0.5">Kelas</p></div>
        </div>
        <div className="gradient-stat bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/25 !p-4">
          <div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Key size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{students.filter(s => s.pin_hash).length}</p><p className="text-xs text-white/80 mt-0.5">PIN Terdaftar</p></div>
        </div>
      </div>

      <DataTable
        data={filtered}
        columns={[
          colHelper.text('nama', 'Nama', { width: '200px', cell: row => <span className="font-medium">{row.nama}</span> }),
          colHelper.text('nis', 'NIS', { width: '120px', cell: row => <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">{row.nis}</span> }),
          colHelper.text('kode_reg', 'Kode Reg', { width: '120px', cell: row => <span className="font-mono bg-blue-50 px-2 py-1 rounded text-xs text-blue-700">{row.kode_reg}</span> }),
          colHelper.text('kelas_nama', 'Kelas', { width: '120px' }),
          colHelper.text('grade_level_name', 'Tingkat', { width: '100px', cell: row => <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700">{row.grade_level_name || '-'}</span> }),
          colHelper.text('status', 'Status', {
            width: '100px',
            align: 'center',
            cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
              row.status === 'aktif' ? 'bg-green-100 text-green-700' :
              row.status === 'lulus' ? 'bg-blue-100 text-blue-700' :
              row.status === 'keluar' ? 'bg-red-100 text-red-700' :
              'bg-gray-100 text-gray-700')}>{row.status}</span>,
          }),
          colHelper.actions('actions', 'Aksi', row => (
            <div className="flex items-center justify-end gap-1">
              <Button variant="ghost" size="sm" icon={<Eye size={14} />} className="h-8 w-8 p-0" onClick={() => { setEditItem(row); setForm({ ...row, pin_hash: '' }); setShowModal(true); }} title="Lihat/Edit" />
              <Button variant="ghost" size="sm" icon={<Key size={14} />} className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-50" onClick={() => { setEditItem(row); setForm({ ...row, pin_hash: '' }); setShowModal(true); }} title="Reset PIN" />
              <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} className="h-8 w-8 p-0 text-red-600 hover:bg-red-50" onClick={() => handleDelete(row.id)} />
            </div>
          ), { width: '130px' }),
        ]}
        keyAccessor={d => d.id}
        searchKey="nama"
        searchPlaceholder="Cari nama, NIS, atau kode registrasi..."
        showSearch
        showFilters
        filterOptions={{
          kelas_id: classes.map(c => ({ value: c.id, label: c.nama_kelas })),
          grade_level_id: gradeLevels.map(g => ({ value: g.id, label: g.name })),
          status: [{ value: 'aktif', label: 'Aktif' }, { value: 'nonaktif', label: 'Nonaktif' }, { value: 'lulus', label: 'Lulus' }, { value: 'keluar', label: 'Keluar' }],
        }}
        emptyMessage="Belum ada siswa"
        emptyDescription="Tambahkan siswa atau import dari CSV"
        className="premium-card"
      />

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editItem ? 'Edit Siswa' : 'Tambah Siswa'} size="xl">
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
          <div className="grid grid-cols-2 gap-4">
            <Input id="nama" label="Nama Lengkap" required value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} placeholder="Nama lengkap siswa" />
            <Input id="nis" label="NIS" required value={form.nis} onChange={e => setForm({ ...form, nis: e.target.value })} placeholder="123456" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input id="nisn" label="NISN" value={form.nisn} onChange={e => setForm({ ...form, nisn: e.target.value })} placeholder="9876543210" />
            <Input id="kode_reg" label="Kode Registrasi" required value={form.kode_reg} onChange={e => setForm({ ...form, kode_reg: e.target.value })} placeholder="STU001" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input id="pin_hash" label={editItem ? 'PIN Baru (kosongkan jika tidak diubah)' : 'PIN Login'} type="password" required={!editItem} value={form.pin_hash} onChange={e => setForm({ ...form, pin_hash: e.target.value })} placeholder="4-6 digit" />
            <Input id="enrollment_date" label="Tgl Masuk" type="date" value={form.enrollment_date} onChange={e => setForm({ ...form, enrollment_date: e.target.value })} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Kelas</label>
              <select required value={form.kelas_id} onChange={e => setForm({ ...form, kelas_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">- Pilih -</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.nama_kelas}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Tingkat</label>
              <select required value={form.grade_level_id} onChange={e => setForm({ ...form, grade_level_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">- Pilih -</option>
                {gradeLevels.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Tahun Ajaran</label>
              <select required value={form.academic_year_id} onChange={e => setForm({ ...form, academic_year_id: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">- Pilih -</option>
                {academicYears.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Tanggal Lahir</label>
              <input type="date" value={form.birth_date} onChange={e => setForm({ ...form, birth_date: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Tempat Lahir</label>
              <input type="text" value={form.birth_place} onChange={e => setForm({ ...form, birth_place: e.target.value })} placeholder="Jakarta" className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Jenis Kelamin</label>
              <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value as 'L' | 'P' })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Agama</label>
              <input type="text" value={form.religion} onChange={e => setForm({ ...form, religion: e.target.value })} placeholder="Islam, Kristen, dll" className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value, is_active: e.target.value !== 'keluar' && e.target.value !== 'lulus' })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
                <option value="lulus">Lulus</option>
                <option value="keluar">Keluar</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Alamat</label>
            <textarea value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} rows={2} className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" placeholder="Alamat lengkap" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input id="phone" label="No. HP Siswa" type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="08xxxxxxxxxx" />
            <Input id="parent_phone" label="No. HP Orang Tua" type="tel" value={form.parent_phone} onChange={e => setForm({ ...form, parent_phone: e.target.value })} placeholder="08xxxxxxxxxx" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input id="parent_name" label="Nama Orang Tua" value={form.parent_name} onChange={e => setForm({ ...form, parent_name: e.target.value })} placeholder="Nama ayah/ibu" />
            <Input id="parent_email" label="Email Orang Tua" type="email" value={form.parent_email} onChange={e => setForm({ ...form, parent_email: e.target.value })} placeholder="ayah@email.com" />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="is_active" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} className="rounded border-gray-300" />
            <label htmlFor="is_active" className="text-sm text-gray-700">Aktif (bisa login)</label>
          </div>
          <div className="flex gap-3 justify-end pt-2 border-t">
            <Button type="button" variant="ghost" onClick={() => setShowModal(false)}>Batal</Button>
            <Button type="submit">{editItem ? 'Simpan' : 'Tambah'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={showImportModal} onClose={() => setShowImportModal(false)} title="Import Siswa dari CSV" size="lg">
        <form onSubmit={handleImport} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">File CSV</label>
            <input type="file" name="file" accept=".csv" required className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
            <p className="text-xs text-gray-500">Format: nama,nis,nisn,kode_reg,pin,kelas_id,grade_level_id,academic_year_id,birth_date,birth_place,gender,religion,address,phone,parent_name,parent_phone,parent_email,enrollment_date,status</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg text-sm">
            <p className="font-medium mb-2">Contoh data:</p>
            <pre className="text-xs bg-white p-2 rounded border overflow-x-auto">Budi Santoso,1001,9876543210,STU001,1234,cls-x-a,gr-10,ay-2024,2009-01-15,Jakarta,L,Islam,Jl. Merdeka 1,081234567890,Budi Sr,081234567891,budi@email.com,2024-07-01,aktif</pre>
          </div>
          <div className="flex gap-3 justify-end">
            <Button type="button" variant="ghost" onClick={() => setShowImportModal(false)}>Batal</Button>
            <Button type="submit">Import</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}