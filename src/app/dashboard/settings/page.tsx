'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { Plus, Edit, Trash2, Settings, Bell, Shield, Database, Key, Palette, Moon, Sun, Globe, Save, Loader2, CheckCircle, AlertCircle, Calendar, Clock, Upload, Download, FileText, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'general' | 'notifications' | 'security' | 'appearance' | 'backup'>('general');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    school_name: 'SMK Tugasmu',
    school_address: '',
    school_phone: '',
    school_email: '',
    school_website: '',
    academic_year: '2024/2025',
    semester: 'ganjil',
    max_file_size: 10,
    allowed_file_types: 'pdf,doc,docx,jpg,jpeg,png',
    session_timeout: 60,
    password_min_length: 6,
    enable_2fa: false,
    email_notifications: true,
    push_notifications: false,
    sms_notifications: false,
    theme: 'light',
    primary_color: 'indigo',
    language: 'id',
  });

  const tabs = [
    { id: 'general', label: 'Umum', icon: Settings },
    { id: 'notifications', label: 'Notifikasi', icon: Bell },
    { id: 'security', label: 'Keamanan', icon: Shield },
    { id: 'appearance', label: 'Tampilan', icon: Palette },
    { id: 'backup', label: 'Backup & Restore', icon: Database },
  ];

  async function handleSave() {
    setLoading(true);
    setSaved(false);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Save error:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Settings size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Pengaturan</h1>
            <p className="text-sm text-gray-500">Kelola pengaturan sistem, notifikasi, keamanan, dan tampilan</p>
          </div>
        </div>
        {saved && (
          <div className="mt-4 flex items-center gap-2 px-4 py-3 bg-green-50 border border-green-200 rounded-xl text-green-700 animate-slideDown">
            <CheckCircle size={20} /> Pengaturan berhasil disimpan!
          </div>
        )}
      </div>

      <div className="flex gap-2 mb-6 border-b border-gray-200" role="tablist">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 rounded-t-lg text-sm font-medium transition-all duration-200 border-b-2 border-transparent -mb-px',
                activeTab === tab.id
                  ? 'text-indigo-600 border-indigo-600 bg-indigo-50'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              )}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="premium-card p-6">
        {activeTab === 'general' && (
          <form onSubmit={e => { e.preventDefault(); handleSave(); }} className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Palette size={18} className="text-indigo-500" /> Informasi Sekolah</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input id="school_name" label="Nama Sekolah" value={settings.school_name} onChange={e => setSettings({ ...settings, school_name: e.target.value })} placeholder="SMK Tugasmu" />
              <Input id="school_website" label="Website" type="url" value={settings.school_website} onChange={e => setSettings({ ...settings, school_website: e.target.value })} placeholder="https://sekolah.sch.id" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input id="school_phone" label="Telepon" type="tel" value={settings.school_phone} onChange={e => setSettings({ ...settings, school_phone: e.target.value })} placeholder="021-xxxxxxx" />
              <Input id="school_email" label="Email" type="email" value={settings.school_email} onChange={e => setSettings({ ...settings, school_email: e.target.value })} placeholder="admin@sekolah.sch.id" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Alamat</label>
              <textarea value={settings.school_address} onChange={e => setSettings({ ...settings, school_address: e.target.value })} rows={3} className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="Jl. Raya No. 123, Kota" />
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Calendar size={18} className="text-indigo-500" /> Tahun Ajaran Aktif</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Tahun Ajaran</label>
                  <select value={settings.academic_year} onChange={e => setSettings({ ...settings, academic_year: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                    <option value="2023/2024">2023/2024</option>
                    <option value="2024/2025">2024/2025</option>
                    <option value="2025/2026">2025/2026</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Semester</label>
                  <select value={settings.semester} onChange={e => setSettings({ ...settings, semester: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                    <option value="ganjil">Ganjil</option>
                    <option value="genap">Genap</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><FileText size={18} className="text-indigo-500" /> Upload & File</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <Input id="max_file_size" label="Max Ukuran File (MB)" type="number" min={1} max={100} value={settings.max_file_size} onChange={e => setSettings({ ...settings, max_file_size: Number(e.target.value) })} />
                <Input id="allowed_file_types" label="Tipe File Diizinkan" value={settings.allowed_file_types} onChange={e => setSettings({ ...settings, allowed_file_types: e.target.value })} placeholder="pdf,doc,docx,jpg,jpeg,png" />
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button type="submit" loading={loading} icon={<Save size={16} />}>Simpan Perubahan</Button>
            </div>
          </form>
        )}

        {activeTab === 'notifications' && (
          <form onSubmit={e => { e.preventDefault(); handleSave(); }} className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Bell size={18} className="text-indigo-500" /> Pengaturan Notifikasi</h3>
            <div className="space-y-4">
              <label className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                <input type="checkbox" checked={settings.email_notifications} onChange={e => setSettings({ ...settings, email_notifications: e.target.checked })} className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Notifikasi Email</p>
                  <p className="text-sm text-gray-500">Kirim notifikasi via email untuk tugas baru, pengumpulan, dan penilaian</p>
                </div>
              </label>
              <label className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                <input type="checkbox" checked={settings.push_notifications} onChange={e => setSettings({ ...settings, push_notifications: e.target.checked })} className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Push Notification</p>
                  <p className="text-sm text-gray-500">Tampilkan notifikasi browser real-time (memerlukan izin browser)</p>
                </div>
              </label>
              <label className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                <input type="checkbox" checked={settings.sms_notifications} onChange={e => setSettings({ ...settings, sms_notifications: e.target.checked })} className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Notifikasi SMS</p>
                  <p className="text-sm text-gray-500">Kirim notifikasi via SMS untuk pengumuman penting (memerlukan integrasi SMS gateway)</p>
                </div>
              </label>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Clock size={18} className="text-indigo-500" /> Waktu & Zona Waktu</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Zona Waktu</label>
                  <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" defaultValue="Asia/Jakarta">
                    <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
                    <option value="Asia/Makassar">Asia/Makassar (WITA)</option>
                    <option value="Asia/Jayapura">Asia/Jayapura (WIT)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Format Tanggal</label>
                  <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" defaultValue="DD/MM/YYYY">
                    <option value="DD/MM/YYYY">DD/MM/YYYY (15/01/2024)</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY (01/15/2024)</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD (2024-01-15)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button type="submit" loading={loading} icon={<Save size={16} />}>Simpan Perubahan</Button>
            </div>
          </form>
        )}

        {activeTab === 'security' && (
          <form onSubmit={e => { e.preventDefault(); handleSave(); }} className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Shield size={18} className="text-indigo-500" /> Keamanan & Autentikasi</h3>
            <div className="space-y-4">
              <label className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                <input type="checkbox" checked={settings.enable_2fa} onChange={e => setSettings({ ...settings, enable_2fa: e.target.checked })} className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Two-Factor Authentication (2FA)</p>
                  <p className="text-sm text-gray-500">Wajibkan verifikasi 2 langkah untuk login admin dan guru</p>
                </div>
              </label>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Key size={18} className="text-indigo-500" /> Kebijakan Kata Sandi</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <Input id="password_min_length" label="Panjang Minimum Password" type="number" min={4} max={20} value={settings.password_min_length} onChange={e => setSettings({ ...settings, password_min_length: Number(e.target.value) })} />
                <Input id="session_timeout" label="Timeout Sesi (menit)" type="number" min={5} max={480} value={settings.session_timeout} onChange={e => setSettings({ ...settings, session_timeout: Number(e.target.value) })} />
              </div>
              <div className="mt-4 space-y-2 text-sm text-gray-600">
                <p>• Password harus mengandung huruf besar, huruf kecil, dan angka</p>
                <p>• Akun akan terkunci setelah 5 kali percobaan gagal</p>
                <p>• Sesi akan otomatis berakhir setelah {settings.session_timeout} menit tidak aktif</p>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Database size={18} className="text-indigo-500" /> Database & Audit Log</h3>
              <div className="mt-4 space-y-2">
                <Button variant="outline" icon={<Download size={16} />} className="w-full md:w-auto">Export Database (SQL)</Button>
                <Button variant="outline" icon={<FileText size={16} />} className="w-full md:w-auto">Lihat Audit Log</Button>
                <Button variant="outline" icon={<Trash2 size={16} />} className="w-full md:w-auto text-red-600 border-red-200 hover:bg-red-50">Bersihkan Data Sementara</Button>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button type="submit" loading={loading} icon={<Save size={16} />}>Simpan Perubahan</Button>
            </div>
          </form>
        )}

        {activeTab === 'appearance' && (
          <form onSubmit={e => { e.preventDefault(); handleSave(); }} className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Palette size={18} className="text-indigo-500" /> Tampilan & Tema</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">Tema</label>
                <select value={settings.theme} onChange={e => setSettings({ ...settings, theme: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                  <option value="light">Terang (Light)</option>
                  <option value="dark">Gelap (Dark)</option>
                  <option value="system">Ikuti Sistem</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">Warna Utama</label>
                <select value={settings.primary_color} onChange={e => setSettings({ ...settings, primary_color: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                  <option value="indigo">Indigo</option>
                  <option value="blue">Blue</option>
                  <option value="emerald">Emerald</option>
                  <option value="violet">Violet</option>
                  <option value="rose">Rose</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">Bahasa</label>
                <select value={settings.language} onChange={e => setSettings({ ...settings, language: e.target.value })} className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                  <option value="id">Indonesia</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Globe size={18} className="text-indigo-500" /> Preferensi Pengguna</h3>
              <div className="mt-4 space-y-3">
                <label className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Sidebar Collapse Otomatis</p>
                    <p className="text-sm text-gray-500">Otomatis menutup sidebar di layar mobile</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Animasi Transisi</p>
                    <p className="text-sm text-gray-500">Aktifkan animasi halaman dan komponen</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                  <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Mode Kompak</p>
                    <p className="text-sm text-gray-500">Kurangi padding dan margin untuk tampilan lebih padat</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button type="submit" loading={loading} icon={<Save size={16} />}>Simpan Perubahan</Button>
            </div>
          </form>
        )}

        {activeTab === 'backup' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Database size={18} className="text-indigo-500" /> Backup & Restore Data</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl border border-gray-200 bg-gray-50/50">
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2"><Download size={20} className="text-indigo-500" /> Backup Data</h4>
                <p className="text-sm text-gray-600 mb-4">Unduh salinan lengkap database (siswa, guru, kelas, mapel, tugas, nilai) dalam format SQL/CSV.</p>
                <div className="space-y-2">
                  <Button variant="outline" icon={<Download size={16} />} className="w-full justify-start">Export Full Database (SQL)</Button>
                  <Button variant="outline" icon={<FileText size={16} />} className="w-full justify-start">Export Data Siswa (CSV)</Button>
                  <Button variant="outline" icon={<FileText size={16} />} className="w-full justify-start">Export Data Guru (CSV)</Button>
                  <Button variant="outline" icon={<FileText size={16} />} className="w-full justify-start">Export Nilai & Tugas (CSV)</Button>
                </div>
              </div>
              <div className="p-6 rounded-xl border border-gray-200 bg-red-50/50">
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2"><Upload size={20} className="text-red-500" /> Restore Data</h4>
                <p className="text-sm text-gray-600 mb-4">Pulihkan data dari file backup. <strong className="text-red-600">Perhatian: Akan menimpa data yang ada.</strong></p>
                <div className="space-y-2">
                  <input type="file" accept=".sql,.csv" className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
                  <Button variant="outline" icon={<AlertCircle size={16} />} className="w-full justify-start text-red-600 border-red-200 hover:bg-red-50">Restore Database</Button>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><Clock size={18} className="text-indigo-500" /> Backup Otomatis</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  <div>
                    <p className="font-medium text-gray-900">Backup Harian</p>
                    <p className="text-sm text-gray-500">Setiap jam 02:00 WIB</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                  <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  <div>
                    <p className="font-medium text-gray-900">Backup Mingguan</p>
                    <p className="text-sm text-gray-500">Setiap Minggu jam 03:00 WIB</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                  <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  <div>
                    <p className="font-medium text-gray-900">Simpan ke Cloud</p>
                    <p className="text-sm text-gray-500">Google Drive / Dropbox</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="border-t pt-6">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><FileText size={18} className="text-indigo-500" /> Riwayat Backup</h4>
              <DataTable
                data={[
                  { date: '2024-01-15 02:00', type: 'Otomatis (Harian)', size: '12.4 MB', status: 'Berhasil', download: true },
                  { date: '2024-01-14 02:00', type: 'Otomatis (Harian)', size: '11.8 MB', status: 'Berhasil', download: true },
                  { date: '2024-01-08 03:00', type: 'Otomatis (Mingguan)', size: '15.2 MB', status: 'Berhasil', download: true },
                  { date: '2024-01-10 14:30', type: 'Manual', size: '13.1 MB', status: 'Berhasil', download: true },
                ]}
                columns={[
                  colHelper.text('date', 'Tanggal'),
                  colHelper.text('type', 'Tipe'),
                  colHelper.text('size', 'Ukuran', { align: 'center' }),
                  colHelper.text('status', 'Status', { align: 'center', cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', row.status === 'Berhasil' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>{row.status}</span> }),
                  colHelper.actions('actions', 'Aksi', row => row.download && <Button variant="ghost" size="sm" icon={<Download size={14} />} className="h-8 w-8 p-0" />, { width: '80px' }),
                ]}
                keyAccessor={d => d.date}
                showSearch={false}
                showFilters={false}
                showPagination={false}
                className="premium-card"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}