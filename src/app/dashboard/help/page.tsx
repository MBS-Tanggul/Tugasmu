'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Search, ChevronDown, ChevronUp, Mail, MessageSquare, Phone, BookOpen, Settings, Shield, Download, Upload, UserCheck, Users, GraduationCap, BookMarked, FileText, Clock, Calendar, AlertCircle, CheckCircle, HelpCircle, ArrowRight, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/cn';

const faqs = [
  {
    category: 'Umum',
    items: [
      { q: 'Apa itu Tugasmu?', a: 'Tugasmu adalah platform manajemen tugas sekolah yang memungkinkan guru membuat tugas, siswa mengumpulkan, dan guru menilai secara digital.' },
      { q: 'Siapa yang bisa menggunakan Tugasmu?', a: 'Admin sekolah, guru, dan siswa. Admin mengelola master data, guru membuat tugas dan menilai, siswa mengumpulkan tugas.' },
      { q: 'Bagaimana cara login?', a: 'Guru/Admin login via email dan password di /login. Siswa login via kode registrasi dan PIN di /student/login.' },
      { q: 'Apakah Tugasmu gratis?', a: 'Ya, Tugasmu adalah platform open source yang bisa digunakan gratis untuk keperluan pendidikan.' },
    ],
  },
  {
    category: 'Guru',
    items: [
      { q: 'Bagaimana cara membuat tugas baru?', a: 'Masuk ke menu "Tugas" > klik "Buat Tugas" > isi judul, deskripsi, pilih mata pelajaran, kelas, tipe tugas, deadline, dan simpan.' },
      { q: 'Tipe tugas apa saja yang tersedia?', a: 'Pilihan Ganda (otomatis dinilai), Esai (dinilai manual guru), dan File (upload dokumen/PDF).' },
      { q: 'Bagaimana cara menilai tugas esai?', a: 'Masuk ke menu "Pengumpulan" > klik tugas yang ingin dinilai > klik "Nilai" pada pengumpulan siswa > isi nilai dan feedback > simpan.' },
      { q: 'Bisakah siswa mengumpulkan tugas terlambat?', a: 'Ya, jika guru mengaktifkan "Izinkan kumpul terlambat" saat membuat tugas. Bisa diatur potongan nilai per hari keterlambatan.' },
      { q: 'Bagaimana cara melihat statistik kelas?', a: 'Di Dashboard Guru terdapat ringkasan tugas aktif, menunggu penilaian, dan siswa bimbingan. Detail ada di menu Laporan.' },
    ],
  },
  {
    category: 'Siswa',
    items: [
      { q: 'Bagaimana siswa login pertama kali?', a: 'Siswa menerima kode registrasi dan PIN dari guru/admin. Masuk ke /student/login, masukkan kode registrasi dan PIN.' },
      { q: 'Apa yang dilakukan jika lupa PIN?', a: 'Hubungi guru atau admin untuk reset PIN. Admin bisa melihat/mereset PIN di halaman Data Siswa.' },
      { q: 'Bagaimana cara mengumpulkan tugas?', a: 'Login sebagai siswa > pilih tugas dari daftar > klik "Kerjakan" > isi jawaban/upload file > klik "Kumpul".' },
      { q: 'Bisakah mengedit jawaban setelah dikumpulkan?', a: 'Tergantung pengaturan guru. Jika tugas belum dinilai dan belum lewat deadline, siswa bisa mengumpulkan ulang.' },
      { q: 'Di mana melihat nilai tugas?', a: 'Di dashboard siswa, ada riwayat tugas dengan status dan nilai (jika sudah dinilai).' },
    ],
  },
  {
    category: 'Admin / Master Data',
    items: [
      { q: 'Bagaimana menambah tahun ajaran baru?', a: 'Menu "Tahun Ajaran" > "Tambah Tahun Ajaran" > isi nama (contoh: 2024/2025), tanggal mulai/selesai, semester, dan set aktif.' },
      { q: 'Bagaimana cara menambah kelas?', a: 'Menu "Kelas" > "Tambah Kelas" > isi nama kelas, pilih tingkat (X/XI/XII), tahun ajaran, wali kelas, kapasitas, dan nomor ruangan.' },
      { q: 'Bagaimana menugaskan guru ke mata pelajaran?', a: 'Menu "Mata Pelajaran" > tab "Penugasan Guru" > "Tambah Penugasan" > pilih guru, mapel, kelas, tahun ajaran, semester.' },
      { q: 'Bagaimana import data siswa massal?', a: 'Menu "Siswa" > "Import CSV" > download template > isi data > upload file CSV. Format: nama,nis,nisn,kode_reg,pin,kelas_id,grade_level_id,academic_year_id,dll.' },
      { q: 'Bagaimana mengatur jadwal pelajaran?', a: 'Menu "Jadwal Pelajaran" > pilih penugasan mapel > tambah jadwal: hari, jam mulai/selesai, ruangan.' },
    ],
  },
  {
    category: 'Teknis & Troubleshooting',
    items: [
      { q: 'File tidak bisa diupload?', a: 'Pastikan ukuran file < 10MB (default) dan tipe file diizinkan (pdf,doc,docx,jpg,jpeg,png). Cek pengaturan di menu Settings.' },
      { q: 'Notifikasi tidak muncul?', a: 'Cek pengaturan notifikasi di menu Settings > Notifikasi. Pastikan email/push notification diaktifkan dan izin browser diberikan.' },
      { q: 'Bagaimana backup data?', a: 'Menu Settings > Backup & Restore > klik "Export Full Database (SQL)" atau export per modul (CSV). Simpan file backup dengan aman.' },
      { q: 'Cara restore data dari backup?', a: 'Menu Settings > Backup & Restore > upload file .sql/.csv > klik "Restore Database". PERHATIAN: Akan menimpa data existing!' },
      { q: 'Error "Failed to fetch" saat load data?', a: 'Cek koneksi internet, pastikan Supabase project aktif, dan cek console browser untuk detail error. Hubungi admin jika berlanjut.' },
    ],
  },
];

export default function HelpPage() {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string[]>([]);

  const filteredFaqs = faqs.map(cat => ({
    ...cat,
    items: cat.items.filter(item =>
      !search || item.q.toLowerCase().includes(search.toLowerCase()) || item.a.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter(cat => cat.items.length > 0);

  const toggleExpand = (question: string) => {
    setExpanded(prev => prev.includes(question) ? prev.filter(q => q !== question) : [...prev, question]);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <HelpCircle size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Bantuan & Dokumentasi</h1>
            <p className="text-sm text-gray-500">Panduan penggunaan, FAQ, dan troubleshooting Tugasmu</p>
          </div>
        </div>
      </div>

      <div className="mb-8" style={{ opacity: 1, transform: 'translateY(0)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Cari pertanyaan atau kata kunci..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1">
          <div className="premium-card p-4 sticky top-24">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BookOpen size={18} className="text-indigo-500" />
              Kategori
            </h3>
            <nav className="space-y-1">
              {faqs.map((cat, i) => (
                <button
                  key={cat.category}
                  onClick={() => document.getElementById(cat.category)?.scrollIntoView({ behavior: 'smooth' })}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  {cat.category}
                </button>
              ))}
            </nav>
            <div className="mt-6 pt-6 border-t border-gray-100">
              <h4 className="font-medium text-gray-900 mb-3">Butuh Bantuan Lebih?</h4>
              <div className="space-y-2">
                <a href="mailto:support@tugasmu.app" className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 transition-colors">
                  <Mail size={16} /> Email Support
                </a>
                <a href="https://github.com/tugasmu/docs" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 transition-colors">
                  <ExternalLink size={16} /> Dokumentasi GitHub
                </a>
                <a href="https://github.com/tugasmu/tugasmu/issues" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 transition-colors">
                  <AlertCircle size={16} /> Laporkan Bug
                </a>
              </div>
            </div>
          </div>
        </aside>

        <main className="lg:col-span-3 space-y-8">
          {filteredFaqs.map((cat) => (
            <section key={cat.category} id={cat.category} className="premium-card">
              <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">{cat.category}</h2>
              </div>
              <div className="divide-y divide-gray-100">
                {cat.items.map((item, i) => (
                  <details
                    key={`${cat.category}-${i}`}
                    className="group"
                    open={expanded.includes(item.q)}
                    onToggle={() => toggleExpand(item.q)}
                  >
                    <summary className="flex items-center justify-between p-5 cursor-pointer list-none hover:bg-gray-50 transition-colors">
                      <span className="font-medium text-gray-900 pr-4">{item.q}</span>
                      <span className={cn('text-indigo-500 transition-transform duration-200', expanded.includes(item.q) ? 'rotate-180' : '')}>
                        <ChevronDown size={20} />
                      </span>
                    </summary>
                    <div className="p-5 bg-gray-50/50 text-gray-700 leading-relaxed animate-slideDown">
                      {item.a}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </main>
      </div>

      <div className="mt-12 premium-card bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border-indigo-100">
        <div className="p-6 md:p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <HelpCircle size={28} className="text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Masih Butuh Bantuan?</h3>
          <p className="text-gray-600 mb-6 max-w-xl mx-auto">Tidak menemukan jawaban yang Anda cari? Tim support kami siap membantu.</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button onClick={() => window.location.href = 'mailto:support@tugasmu.app'} icon={<Mail size={16} />}>Hubungi Support</Button>
            <Button variant="outline" onClick={() => window.open('https://github.com/tugasmu/docs', '_blank')} icon={<ExternalLink size={16} />}>Dokumentasi Lengkap</Button>
          </div>
        </div>
      </div>
    </div>
  );
}