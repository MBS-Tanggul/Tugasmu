'use client';

import Link from 'next/link';
import { useEffect, useState, useRef } from 'react';
import {
  BookOpen, ClipboardCheck, GraduationCap, Shield, ArrowRight,
  BarChart3, Users, Sparkles, ChevronRight, Star, CheckCircle2,
  Quote, Menu, X, LogIn, UserPlus, Zap, Clock, Trophy,
  FileText, Target, Rocket, Globe, Heart, ChevronDown,
} from 'lucide-react';

// ──────────────────────────────────────────────────────────────
// DATA
// ──────────────────────────────────────────────────────────────
const features = [
  {
    icon: ClipboardCheck,
    title: 'Buat Tugas Instan',
    desc: 'Buat tugas dalam hitungan detik. Tentukan deadline, tipe soal, dan lampirkan file hanya dengan beberapa klik.',
    color: 'from-blue-500 to-cyan-500',
    bg: 'bg-blue-500/10',
    iconColor: 'text-blue-600',
    tag: 'Populer',
  },
  {
    icon: GraduationCap,
    title: 'Kumpulkan Jawaban',
    desc: 'Siswa kumpulkan tugas langsung dari browser. Teks, file, atau foto — semuanya tersentralisasi.',
    color: 'from-emerald-500 to-teal-500',
    bg: 'bg-emerald-500/10',
    iconColor: 'text-emerald-600',
    tag: null,
  },
  {
    icon: Zap,
    title: 'Koreksi Otomatis',
    desc: 'Soal pilihan ganda dikoreksi instan. Guru hemat waktu, siswa langsung tahu nilainya.',
    color: 'from-amber-500 to-orange-500',
    bg: 'bg-amber-500/10',
    iconColor: 'text-amber-600',
    tag: 'Baru',
  },
  {
    icon: BarChart3,
    title: 'Dashboard Real-time',
    desc: 'Pantau progress seluruh kelas dalam satu tampilan. Nilai, pengumpulan, dan keterlambatan — semua terlihat.',
    color: 'from-violet-500 to-purple-500',
    bg: 'bg-violet-500/10',
    iconColor: 'text-violet-600',
    tag: null,
  },
  {
    icon: Shield,
    title: 'Role-Based Access',
    desc: 'Admin, Guru, dan Siswa — masing-masing punya dashboard dan hak akses yang terpisah.',
    color: 'from-rose-500 to-pink-500',
    bg: 'bg-rose-500/10',
    iconColor: 'text-rose-600',
    tag: null,
  },
  {
    icon: Target,
    title: 'Deteksi Keterlambatan',
    desc: 'Sistem otomatis mendeteksi pengumpulan lewat deadline. Tidak ada lagi alasan "lupa".',
    color: 'from-indigo-500 to-blue-500',
    bg: 'bg-indigo-500/10',
    iconColor: 'text-indigo-600',
    tag: null,
  },
];

const steps = [
  {
    step: '01',
    title: 'Daftar Sekolah',
    desc: 'Buat akun admin dalam 30 detik. Tanpa kartu kredit.',
    icon: UserPlus,
    color: 'from-blue-500 to-blue-600',
  },
  {
    step: '02',
    title: 'Atur Data',
    desc: 'Input kelas, mata pelajaran, guru, dan siswa. Generate kode registrasi.',
    icon: FileText,
    color: 'from-emerald-500 to-emerald-600',
  },
  {
    step: '03',
    title: 'Mulai Mengajar',
    desc: 'Buat tugas, kumpulkan jawaban, beri nilai — semuanya dari satu platform.',
    icon: Rocket,
    color: 'from-violet-500 to-violet-600',
  },
];

const testimonials = [
  {
    quote: 'Tugasmu mengubah cara kami mengajar. Guru lebih efisien, siswa lebih termotivasi. Proses administrasi tugas jadi 10x lebih cepat.',
    name: 'Siti Rahmawati, M.Pd',
    role: 'Kepala Sekolah',
    school: 'SMPN 1 Jakarta',
    rating: 5,
    avatar: 'S',
  },
  {
    quote: 'Fitur koreksi otomatis pilihan ganda jadi game-changer. Dulu koreksi butuh 2 jam, sekarang 5 menit. Luar biasa!',
    name: 'Ahmad Fauzi, S.Pd',
    role: 'Guru Matematika',
    school: 'SMAN 3 Bandung',
    rating: 5,
    avatar: 'A',
  },
  {
    quote: 'Saya bisa kumpul tugas dari mana saja. Tidak perlu print-print lagi. Nilai langsung keluar. Simple dan keren!',
    name: 'Dina Aprilia',
    role: 'Siswa Kelas XI',
    school: 'SMAN 5 Surabaya',
    rating: 5,
    avatar: 'D',
  },
  {
    quote: 'Sebagai admin, saya bisa pantau semua aktivitas guru dan siswa dari satu dashboard. Sangat membantu pengawasan.',
    name: 'Rudi Hartono',
    role: 'Wakil Kesiswaan',
    school: 'SMAK Penabur',
    rating: 5,
    avatar: 'R',
  },
];

const faqs = [
  {
    q: 'Apakah Tugasmu gratis?',
    a: 'Ya! Tugasmu tersedia gratis untuk sekolah dasar. Untuk fitur premium seperti storage lebih besar dan koreksi otomatis, tersedia paket berbayar yang sangat terjangkau.',
  },
  {
    q: 'Bagaimana siswa login?',
    a: 'Siswa tidak perlu email atau password. Cukup gunakan kode registrasi yang diberikan guru, lalu masukkan PIN. Sangat simpel!',
  },
  {
    q: 'Apakah bisa diakses dari HP?',
    a: 'Tentu! Tugasmu dirancang mobile-first. Semua fitur bisa diakses dari browser HP tanpa perlu install aplikasi.',
  },
  {
    q: 'Data saya aman di mana?',
    a: 'Semua data disimpan di Supabase (PostgreSQL) dengan enkripsi SSL. Backup otomatis setiap hari. Server berlokasi di Indonesia.',
  },
];

// ──────────────────────────────────────────────────────────────
// COMPONENTS
// ──────────────────────────────────────────────────────────────
function useInView(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

function AnimatedSection({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, inView } = useInView(0.05);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(40px)',
        transition: `opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s, transform 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

function FloatingOrb({ className }: { className: string }) {
  return <div className={`absolute rounded-full blur-3xl opacity-20 ${className}`} />;
}

function GlowCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative group ${className}`}>
      <div className="absolute -inset-px bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-blue-500/20 rounded-[1.25rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm" />
      <div className="relative bg-white rounded-[1.25rem] border border-gray-100 group-hover:border-gray-200 transition-colors duration-300">
        {children}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
// PAGE
// ──────────────────────────────────────────────────────────────
export default function LandingPage() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-900 selection:bg-blue-100 selection:text-blue-900">
      {/* ── NAVBAR ── */}
      <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-white/80 backdrop-blur-xl shadow-[0_1px_3px_rgba(0,0,0,0.05)] border-b border-gray-100/80'
          : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 lg:h-[4.5rem] flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:shadow-lg group-hover:shadow-blue-500/30 transition-shadow duration-300">
                <BookOpen className="text-white" size={17} />
              </div>
              <span className="text-lg font-bold tracking-tight">Tugasmu</span>
            </Link>

            <nav className="hidden lg:flex items-center gap-0.5">
              {[
                { label: 'Fitur', href: '#features' },
                { label: 'Cara Kerja', href: '#how-it-works' },
                { label: 'Testimoni', href: '#testimonials' },
                { label: 'FAQ', href: '#faq' },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-50/80 transition-all duration-200"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="hidden lg:flex items-center gap-2.5">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 rounded-xl hover:bg-gray-50 transition-all duration-200"
              >
                <LogIn size={15} /> Masuk
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-gray-900 rounded-xl hover:bg-gray-800 shadow-md shadow-gray-900/10 hover:shadow-lg hover:shadow-gray-900/20 transition-all duration-300"
              >
                <UserPlus size={15} /> Daftar Gratis
              </Link>
            </div>

            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              className="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              {mobileMenu ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile */}
        {mobileMenu && (
          <div className="lg:hidden bg-white/95 backdrop-blur-xl border-t border-gray-100 px-4 pb-6 pt-3 space-y-1 shadow-lg">
            {[
              { label: 'Fitur', href: '#features' },
              { label: 'Cara Kerja', href: '#how-it-works' },
              { label: 'Testimoni', href: '#testimonials' },
              { label: 'FAQ', href: '#faq' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenu(false)}
                className="block px-4 py-3 text-sm font-medium text-gray-600 hover:text-gray-900 rounded-xl hover:bg-gray-50 transition-colors"
              >
                {item.label}
              </a>
            ))}
            <div className="border-t border-gray-100 mt-2 pt-3 space-y-2">
              <Link href="/login" onClick={() => setMobileMenu(false)} className="block text-center px-4 py-3 text-sm font-medium text-gray-700 rounded-xl hover:bg-gray-50 border border-gray-200 transition-colors">
                Masuk
              </Link>
              <Link href="/register" onClick={() => setMobileMenu(false)} className="block text-center px-4 py-3 text-sm font-semibold text-white bg-gray-900 rounded-xl hover:bg-gray-800 transition-colors">
                Daftar Gratis
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ── HERO ── */}
      <section className="relative min-h-[100dvh] flex items-center overflow-hidden">
        {/* Ambient bg */}
        <FloatingOrb className="w-[500px] h-[500px] bg-blue-300 top-[-10%] left-[-5%] animate-pulse" />
        <FloatingOrb className="w-[400px] h-[400px] bg-indigo-300 bottom-[-5%] right-[-5%] animate-pulse [animation-delay:2s]" />
        <FloatingOrb className="w-[300px] h-[300px] bg-cyan-200 top-[30%] right-[10%] animate-pulse [animation-delay:4s]" />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(circle, #1d4ed8 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 lg:py-36 w-full">
          <div className="grid lg:grid-cols-[1fr_1.1fr] gap-16 lg:gap-20 items-center">
            {/* Left */}
            <div className="max-w-2xl">
              <AnimatedSection>
                <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-6">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
                  </span>
                  Platform #1 untuk Sekolah
                </div>
              </AnimatedSection>

              <AnimatedSection delay={0.1}>
                <h1 className="text-[2.75rem] sm:text-5xl lg:text-[3.5rem] xl:text-[4rem] font-bold leading-[1.08] tracking-tight">
                  Kelola tugas
                  <br />
                  <span className="relative">
                    <span className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-600 bg-clip-text text-transparent">
                      tanpa ribet
                    </span>
                    <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none">
                      <path d="M2 8C50 2 150 2 298 8" stroke="url(#grad)" strokeWidth="3" strokeLinecap="round" />
                      <defs>
                        <linearGradient id="grad" x1="0" y1="0" x2="300" y2="0">
                          <stop stopColor="#3b82f6" />
                          <stop offset="1" stopColor="#6366f1" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </span>
                </h1>
              </AnimatedSection>

              <AnimatedSection delay={0.2}>
                <p className="mt-7 text-lg sm:text-xl text-gray-500 leading-relaxed max-w-lg">
                  Platform all-in-one untuk guru dan siswa — buat tugas, kumpulkan jawaban,
                  koreksi otomatis, dan pantau progress secara real-time.
                </p>
              </AnimatedSection>

              <AnimatedSection delay={0.3}>
                <div className="mt-10 flex flex-col sm:flex-row gap-3.5">
                  <Link
                    href="/register"
                    className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 bg-gray-900 text-white font-semibold rounded-2xl hover:bg-gray-800 shadow-xl shadow-gray-900/15 hover:shadow-2xl hover:shadow-gray-900/20 transition-all duration-300 text-[0.95rem] overflow-hidden"
                  >
                    <span className="relative z-10">Mulai Gratis</span>
                    <ArrowRight size={18} className="relative z-10 group-hover:translate-x-0.5 transition-transform" />
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </Link>
                  <Link
                    href="#how-it-works"
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-gray-200 text-gray-600 font-medium rounded-2xl hover:border-gray-300 hover:text-gray-900 hover:bg-gray-50 transition-all duration-300 text-[0.95rem]"
                  >
                    Lihat Cara Kerja
                  </Link>
                </div>
              </AnimatedSection>

              <AnimatedSection delay={0.4}>
                <div className="mt-12 flex items-center gap-5">
                  <div className="flex -space-x-3">
                    {['S', 'A', 'B', 'D'].map((letter, i) => (
                      <div
                        key={i}
                        className="w-9 h-9 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border-[2.5px] border-white flex items-center justify-center text-white text-[10px] font-bold shadow-md"
                      >
                        {letter}
                      </div>
                    ))}
                  </div>
                  <div className="text-sm">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} size={13} className="fill-amber-400 text-amber-400" />
                      ))}
                      <span className="font-semibold text-gray-900 ml-1">4.9</span>
                    </div>
                    <p className="text-gray-400 mt-0.5">Digunakan 100+ sekolah di Indonesia</p>
                  </div>
                </div>
              </AnimatedSection>
            </div>

            {/* Right — Visual */}
            <AnimatedSection delay={0.3} className="hidden lg:block">
              <div className="relative">
                {/* Main dashboard card */}
                <div className="relative bg-white rounded-3xl shadow-2xl shadow-gray-200/60 border border-gray-100/80 p-6 lg:p-7 max-w-lg">
                  {/* Top bar */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/20">
                        <BookOpen className="text-white" size={18} />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">Tugas Matematika</p>
                        <p className="text-[11px] text-gray-400">Deadline: Jumat, 20 Jul 2026</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[11px] font-semibold px-2.5 py-1 rounded-full border border-emerald-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Aktif
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="mb-5">
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <span className="text-gray-500 font-medium">Pengumpulan</span>
                      <span className="text-gray-900 font-bold">14 / 20</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-1000" style={{ width: '70%' }} />
                    </div>
                  </div>

                  {/* Student list */}
                  <div className="space-y-0">
                    {[
                      { name: 'Siti Nurhaliza', subject: 'Individu', status: 'Sudah Dinilai', color: 'bg-emerald-50 text-emerald-700', score: '92' },
                      { name: 'Budi Santoso', subject: 'Individu', status: 'Sudah Kumpul', color: 'bg-blue-50 text-blue-700', score: '—' },
                      { name: 'Dewi Lestari', subject: 'Kelompok 2', status: 'Terlambat', color: 'bg-red-50 text-red-700', score: '—' },
                      { name: 'Ahmad Rizki', subject: 'Individu', status: 'Belum Kumpul', color: 'bg-gray-100 text-gray-500', score: '—' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                            i === 0 ? 'bg-emerald-100 text-emerald-700' :
                            i === 1 ? 'bg-blue-100 text-blue-700' :
                            i === 2 ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-500'
                          }`}>
                            {item.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                            <p className="text-[11px] text-gray-400">{item.subject}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${item.color}`}>
                            {item.status}
                          </span>
                          {item.score !== '—' && (
                            <span className="text-sm font-bold text-gray-900">{item.score}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating stat */}
                <div className="absolute -bottom-5 -left-8 bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100/80 p-4 hidden xl:flex items-center gap-3 animate-[bounce_3s_infinite]">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-sm">
                    <Trophy className="text-white" size={18} />
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-400 font-medium">Rata-rata Nilai</p>
                    <p className="text-xl font-bold text-gray-900">85.6</p>
                  </div>
                </div>

                {/* Floating badge */}
                <div className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100/80 p-3 hidden xl:flex items-center gap-2.5 animate-[bounce_3s_infinite_1s]">
                  <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                    <Zap className="text-blue-600" size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-medium">Koreksi</p>
                    <p className="text-xs font-bold text-gray-900">Otomatis</p>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-400">
          <span className="text-xs font-medium">Scroll</span>
          <ChevronDown size={16} className="animate-bounce" />
        </div>
      </section>

      {/* ── LOGOS / TRUST ── */}
      <AnimatedSection className="py-12 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-semibold text-gray-300 uppercase tracking-[0.2em] mb-8">
            Dipercaya oleh sekolah-sekolah terbaik
          </p>
          <div className="flex items-center justify-center gap-12 lg:gap-20 flex-wrap opacity-30">
            {['SMPN 1 Jakarta', 'SMAN 3 Bandung', 'SMAN 5 Surabaya', 'SMAK Penabur', 'SMP Kharisma'].map((school) => (
              <span key={school} className="text-lg lg:text-xl font-bold text-gray-400 whitespace-nowrap">{school}</span>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* ── FEATURES ── */}
      <section id="features" className="py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-5">
              Fitur
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
              Semua yang Anda butuhkan,
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                dalam satu platform
              </span>
            </h2>
            <p className="mt-4 text-gray-500 text-lg">
              Dari membuat tugas hingga mengoreksi jawaban, semuanya jadi lebih cepat dan mudah.
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <AnimatedSection key={f.title} delay={i * 0.08}>
                  <GlowCard className="h-full">
                    <div className="p-6 lg:p-7">
                      <div className="flex items-start justify-between mb-5">
                        <div className={`w-12 h-12 ${f.bg} rounded-2xl flex items-center justify-center`}>
                          <Icon className={f.iconColor} size={24} />
                        </div>
                        {f.tag && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            f.tag === 'Populer' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                            'bg-amber-50 text-amber-600 border border-amber-100'
                          }`}>
                            {f.tag}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-gray-900">{f.title}</h3>
                      <p className="mt-2 text-sm text-gray-500 leading-relaxed">{f.desc}</p>
                    </div>
                  </GlowCard>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 lg:py-32 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-semibold px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-5">
              Cara Kerja
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
              Tiga langkah mudah
            </h2>
            <p className="mt-4 text-gray-500 text-lg">
              Mulai dari nol hingga siap mengajar dalam hitungan menit.
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-24 left-[16.67%] right-[16.67%] h-px bg-gradient-to-r from-blue-200 via-emerald-200 to-violet-200" />

            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <AnimatedSection key={s.step} delay={i * 0.15}>
                  <div className="text-center relative">
                    <div className="relative inline-flex mb-6">
                      <div className={`w-16 h-16 bg-gradient-to-br ${s.color} rounded-2xl flex items-center justify-center shadow-lg relative z-10`}>
                        <Icon className="text-white" size={28} />
                      </div>
                      <span className="absolute -top-2 -right-2 w-7 h-7 bg-white border-2 border-gray-200 rounded-full flex items-center justify-center text-[11px] font-bold text-gray-500 z-20">
                        {s.step}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{s.title}</h3>
                    <p className="text-gray-500 leading-relaxed max-w-xs mx-auto">{s.desc}</p>
                  </div>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section id="testimonials" className="py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-100 text-amber-700 text-xs font-semibold px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-5">
              Testimoni
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
              Kata mereka yang sudah
              <br />
              <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
                menggunakan Tugasmu
              </span>
            </h2>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {testimonials.map((t, i) => (
              <AnimatedSection key={i} delay={i * 0.1}>
                <GlowCard className="h-full">
                  <div className="p-6 lg:p-7">
                    {/* Stars */}
                    <div className="flex gap-0.5 mb-4">
                      {Array.from({ length: t.rating }).map((_, s) => (
                        <Star key={s} size={15} className="fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-gray-600 leading-relaxed mb-6">&ldquo;{t.quote}&rdquo;</p>
                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-white text-xs font-bold">
                        {t.avatar}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                        <p className="text-xs text-gray-400">{t.role} · {t.school}</p>
                      </div>
                    </div>
                  </div>
                </GlowCard>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="py-24 lg:py-32 bg-gray-50/50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-violet-50 border border-violet-100 text-violet-700 text-xs font-semibold px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-5">
              FAQ
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
              Pertanyaan Umum
            </h2>
          </AnimatedSection>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <AnimatedSection key={i} delay={i * 0.08}>
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden transition-shadow hover:shadow-sm">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between p-5 text-left"
                  >
                    <span className="font-semibold text-gray-900 text-[0.95rem] pr-4">{faq.q}</span>
                    <ChevronDown
                      size={18}
                      className={`text-gray-400 shrink-0 transition-transform duration-300 ${
                        openFaq === i ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    className="overflow-hidden transition-all duration-300"
                    style={{
                      maxHeight: openFaq === i ? '200px' : '0px',
                      opacity: openFaq === i ? 1 : 0,
                    }}
                  >
                    <p className="px-5 pb-5 text-sm text-gray-500 leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection>
            <div className="relative bg-gray-900 rounded-[2rem] p-10 sm:p-14 lg:p-20 text-center overflow-hidden">
              {/* Decorative */}
              <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
              <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-40" />

              <div className="relative">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
                  Siap merevolusi
                  <br />
                  cara mengajar?
                </h2>
                <p className="mt-4 text-gray-400 text-lg max-w-lg mx-auto">
                  Bergabung dengan 100+ sekolah yang sudah merasakan kemudahan Tugasmu.
                  Gratis untuk memulai.
                </p>
                <div className="mt-8 flex flex-col sm:flex-row gap-3.5 justify-center">
                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-gray-900 font-semibold rounded-2xl hover:bg-gray-50 shadow-xl transition-all duration-300 text-[0.95rem]"
                  >
                    Daftar Gratis <ArrowRight size={18} />
                  </Link>
                  <Link
                    href="/student/login"
                    className="inline-flex items-center justify-center px-8 py-4 border-2 border-white/20 text-white font-medium rounded-2xl hover:bg-white/5 transition-all duration-300 text-[0.95rem]"
                  >
                    Login Siswa
                  </Link>
                </div>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-gray-100 pt-14 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12">
            <div className="col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/15">
                  <BookOpen className="text-white" size={17} />
                </div>
                <span className="text-lg font-bold tracking-tight">Tugasmu</span>
              </div>
              <p className="text-sm text-gray-400 leading-relaxed max-w-xs">
                Platform pengumpulan tugas digital untuk sekolah di Indonesia.
                Dibuat dengan ❤️ untuk dunia pendidikan.
              </p>
              <div className="flex items-center gap-3 mt-5">
                {['G', 'X', 'IG'].map((s) => (
                  <a key={s} href="#" className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-400 hover:bg-gray-200 hover:text-gray-600 transition-colors">
                    {s}
                  </a>
                ))}
              </div>
            </div>
            {[
              { title: 'Produk', links: ['Fitur', 'Harga', 'FAQ', 'Status'] },
              { title: 'Perusahaan', links: ['Tentang', 'Blog', 'Karir', 'Kontak'] },
              { title: 'Legal', links: ['Privasi', 'Syarat', 'Cookie'] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="text-sm font-semibold text-gray-900 mb-4">{col.title}</h4>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-sm text-gray-400 hover:text-gray-600 transition-colors duration-200">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-12 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-400">
            <p>&copy; {new Date().getFullYear()} Tugasmu. All rights reserved.</p>
            <div className="flex items-center gap-1">
              Made with <Heart size={13} className="text-red-400 fill-red-400 mx-0.5" /> in Indonesia
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
