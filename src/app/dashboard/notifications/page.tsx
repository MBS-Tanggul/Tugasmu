'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { Search, Filter, Download, Mail, MessageSquare, Check, X, AlertCircle, Smartphone, Calendar, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';

type Notification = {
  id: string;
  type: 'assignment' | 'submission' | 'grading' | 'info' | 'success' | 'warning' | 'error' | 'system';
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  link?: string;
};

const mockNotifications: Notification[] = [
  { id: '1', type: 'assignment', title: 'Tugas Baru: Persamaan Kuadrat', message: 'Guru Matematika membuat tugas baru untuk kelas X-A', read: false, created_at: '2024-01-15T08:30:00', link: '/dashboard/assignments/1' },
  { id: '2', type: 'submission', title: 'Pengumpulan Tugas', message: 'Budi Santoso mengumpulkan tugas "Persamaan Kuadrat"', read: false, created_at: '2024-01-15T20:30:00', link: '/dashboard/submissions/1' },
  { id: '3', type: 'grading', title: 'Tugas Dinilai', message: 'Tugas "Hukum Newton" telah dinilai: 85/100', read: true, created_at: '2024-01-14T22:00:00', link: '/dashboard/submissions/2' },
  { id: '4', type: 'info', title: 'Pengumuman Sekolah', message: 'Libur semester ganjil mulai 20 Januari 2024', read: true, created_at: '2024-01-10T09:00:00' },
  { id: '5', type: 'success', title: 'Backup Berhasil', message: 'Backup database otomatis berhasil diselesaikan', read: true, created_at: '2024-01-08T03:00:00' },
  { id: '6', type: 'warning', title: 'Tugas Mendekati Deadline', message: 'Tugas "Integral Tententu" deadline besok jam 23:59', read: false, created_at: '2024-01-17T08:00:00' },
  { id: '7', type: 'error', title: 'Gagal Kirim Email', message: 'Notifikasi email untuk pengumpulan tugas gagal dikirim', read: true, created_at: '2024-01-12T14:30:00' },
  { id: '8', type: 'system', title: 'Update Sistem', message: 'Versi baru Tugasmu v2.1.0 telah dirilis dengan fitur baru', read: true, created_at: '2024-01-05T10:00:00' },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [filters, setFilters] = useState({ type: '', read: '' });
  const [search, setSearch] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const filtered = notifications.filter(n => {
    if (filters.type && n.type !== filters.type) return false;
    if (filters.read === 'read' && !n.read) return false;
    if (filters.read === 'unread' && n.read) return false;
    if (search && !n.title.toLowerCase().includes(search.toLowerCase()) && !n.message.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleMarkRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleMarkUnread = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: false } : n));
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const colHelper = createColumnHelper<Notification>();

  return (
    <div>
      <div className="flex items-center justify-between mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Mail size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Notifikasi</h1>
            <p className="text-sm text-gray-500">Kelola dan lihat semua notifikasi sistem</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleMarkAllRead} disabled={unreadCount === 0} icon={<Check size={16} />}>Tandai Semua Dibaca</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s' }}>
        <div className="gradient-stat bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Mail size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{notifications.length}</p><p className="text-xs text-white/80 mt-0.5">Total Notifikasi</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-amber-500 to-orange-500 shadow-lg shadow-amber-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Mail size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{unreadCount}</p><p className="text-xs text-white/80 mt-0.5">Belum Dibaca</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Check size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{notifications.filter(n => n.read).length}</p><p className="text-xs text-white/80 mt-0.5">Sudah Dibaca</p></div></div>
        <div className="gradient-stat bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/25 !p-4"><div className="relative z-10"><div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2"><Calendar size={16} className="text-white" /></div><p className="text-2xl font-bold tracking-tight">{new Set(notifications.map(n => n.created_at.split('T')[0])).size}</p><p className="text-xs text-white/80 mt-0.5">Hari Aktif</p></div></div>
      </div>

      <DataTable
        data={filtered}
        columns={[
          colHelper.text('type', 'Tipe', {
            width: '100px',
            align: 'center',
            cell: row => {
              const icons: Record<string, any> = {
                assignment: <BookOpen size={14} className="text-blue-500" />,
                submission: <MessageSquare size={14} className="text-green-500" />,
                grading: <Check size={14} className="text-emerald-500" />,
                info: <Mail size={14} className="text-gray-500" />,
                success: <Check size={14} className="text-green-500" />,
                warning: <AlertCircle size={14} className="text-amber-500" />,
                error: <X size={14} className="text-red-500" />,
                system: <Smartphone size={14} className="text-indigo-500" />,
              };
              return (
                <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
                  row.type === 'assignment' ? 'bg-blue-100 text-blue-700' :
                  row.type === 'submission' ? 'bg-green-100 text-green-700' :
                  row.type === 'grading' ? 'bg-emerald-100 text-emerald-700' :
                  row.type === 'success' ? 'bg-green-100 text-green-700' :
                  row.type === 'warning' ? 'bg-amber-100 text-amber-700' :
                  row.type === 'error' ? 'bg-red-100 text-red-700' :
                  'bg-indigo-100 text-indigo-700')}>
                  {icons[row.type]} {row.type}
                </span>
              );
            },
          }),
          colHelper.text('title', 'Judul', { width: '200px', cell: row => <span className={cn('font-medium', !row.read && 'font-bold text-gray-900')}>{row.title}</span> }),
          colHelper.text('message', 'Pesan', { cell: row => <span className={cn('text-gray-600 max-w-xs truncate block', !row.read && 'font-medium')}>{row.message}</span> }),
          colHelper.text('read', 'Status', { width: '100px', align: 'center', cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', row.read ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700')}>{row.read ? 'Dibaca' : 'Belum Dibaca'}</span> }),
          colHelper.text('created_at', 'Waktu', { width: '150px', align: 'center', cell: row => new Date(row.created_at).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) }),
          colHelper.actions('actions', 'Aksi', row => (
            <div className="flex items-center justify-end gap-1">
              {!row.read && (
                <button onClick={() => handleMarkRead(row.id)} className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Tandai dibaca">
                  <Check size={16} />
                </button>
              )}
              {row.read && (
                <button onClick={() => handleMarkUnread(row.id)} className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Tandai belum dibaca">
                  <X size={16} />
                </button>
              )}
              {row.link && (
                <a href={row.link} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Buka">
                  <ArrowRight size={16} />
                </a>
              )}
            </div>
          ), { width: '100px' }),
        ]}
        keyAccessor={d => d.id}
        searchKey="title"
        searchPlaceholder="Cari judul atau pesan..."
        showSearch
        showFilters
        filterOptions={{
          type: ['assignment', 'submission', 'grading', 'info', 'success', 'warning', 'error', 'system'].map(t => ({ value: t, label: t.charAt(0).toUpperCase() + t.slice(1) })),
          read: [{ value: 'read', label: 'Dibaca' }, { value: 'unread', label: 'Belum Dibaca' }],
        }}
        emptyMessage="Belum ada notifikasi"
        emptyDescription="Notifikasi akan muncul di sini saat ada aktivitas baru"
        className="premium-card"
      />
    </div>
  );
}