'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { staffLogin } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import {
  BookOpen, ArrowRight, Eye, EyeOff, LogIn,
  GraduationCap, ClipboardCheck, BarChart3, CheckCircle2, AlertCircle
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { data, error: err } = await staffLogin(email, password);
    if (err) {
      setError(err.message === 'Invalid login credentials'
        ? 'Email atau password salah'
        : err.message
      );
      setLoading(false);
      return;
    }

    const role = data?.role || '';
    if (role === 'admin') {
      router.replace('/dashboard/admin');
    } else if (role === 'guru') {
      router.replace('/dashboard/teacher');
    } else {
      router.replace('/dashboard');
    }
  }

  return (
    <div className="min-h-screen flex bg-white">
      {/* ── Left Panel: Visual ── */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        {/* Decorative orbs */}
        <div className="absolute w-[500px] h-[500px] bg-blue-500/15 rounded-full blur-3xl top-[-10%] left-[-10%]" />
        <div className="absolute w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-3xl bottom-[-10%] right-[-5%]" />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(circle, #60a5fa 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative flex flex-col justify-between p-10 lg:p-14 w-full">
          {/* Logo */}
          <div
            className="flex items-center gap-2.5"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(-10px)',
              transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div className="w-9 h-9 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/10">
              <BookOpen className="text-white" size={17} />
            </div>
            <span className="text-lg font-bold text-white">Tugasmu</span>
          </div>

          {/* Hero text */}
          <div
            className="max-w-lg"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.1s',
            }}
          >
            <h1 className="text-4xl lg:text-5xl font-bold text-white leading-tight tracking-tight">
              Selamat datang
              <br />
              kembali, guru.
            </h1>
            <p className="mt-5 text-gray-400 text-lg leading-relaxed">
              Kelola tugas, nilai siswa, dan pantau progress — semuanya dari satu tempat.
            </p>

            {/* Feature highlights */}
            <div className="mt-10 space-y-4">
              {[
                { icon: ClipboardCheck, text: 'Buat tugas dengan mudah', color: 'text-blue-400' },
                { icon: GraduationCap, text: 'Monitor pengumpulan real-time', color: 'text-emerald-400' },
                { icon: BarChart3, text: 'Dashboard statistik lengkap', color: 'text-violet-400' },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <div
                    key={i}
                    className="flex items-center gap-3"
                    style={{
                      opacity: mounted ? 1 : 0,
                      transform: mounted ? 'translateX(0)' : 'translateX(-20px)',
                      transition: `all 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${0.3 + i * 0.1}s`,
                    }}
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                      <Icon size={16} className={item.color} />
                    </div>
                    <span className="text-sm text-gray-300">{item.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom trust */}
          <div
            className="flex items-center gap-4"
            style={{
              opacity: mounted ? 1 : 0,
              transition: 'opacity 0.6s ease 0.6s',
            }}
          >
            <div className="flex -space-x-2">
              {['S', 'A', 'B'].map((l, i) => (
                <div key={i} className="w-8 h-8 rounded-full bg-white/10 border-2 border-gray-800 flex items-center justify-center text-[10px] font-bold text-white">
                  {l}
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-500">
              Bergabung dengan <span className="text-gray-300 font-medium">100+</span> sekolah di Indonesia
            </p>
          </div>
        </div>
      </div>

      {/* ── Right Panel: Form ── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12">
        <div className="w-full max-w-[400px]">
          {/* Mobile logo */}
          <div
            className="lg:hidden flex items-center gap-2.5 mb-10"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(-10px)',
              transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/20">
              <BookOpen className="text-white" size={17} />
            </div>
            <span className="text-lg font-bold text-gray-900">Tugasmu</span>
          </div>

          {/* Form section */}
          <div
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.15s',
            }}
          >
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Masuk</h2>
            <p className="mt-1.5 text-sm text-gray-500">
              Masukkan email dan password untuk mengakses dashboard.
            </p>
          </div>

          <div
            className="mt-8"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.25s',
            }}
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Error */}
              {error && (
                <div className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl text-sm animate-in slide-in-from-top-2 duration-300">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Email */}
              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <div className="relative">
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@sekolah.sch.id"
                    className="flex h-11 w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all duration-200"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="flex h-11 w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 pr-11 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all duration-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Forgot password */}
              <div className="flex items-center justify-end">
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Lupa password?
                </Link>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                loading={loading}
                className="w-full h-11 rounded-xl text-sm font-semibold shadow-md shadow-blue-500/15 hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-300"
              >
                {loading ? 'Memproses...' : 'Masuk'}
              </Button>
            </form>
          </div>

          {/* Divider */}
          <div
            className="relative my-8"
            style={{
              opacity: mounted ? 1 : 0,
              transition: 'opacity 0.5s ease 0.4s',
            }}
          >
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-gray-400 font-medium">atau</span>
            </div>
          </div>

          {/* Student login CTA */}
          <div
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(10px)',
              transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.5s',
            }}
          >
            <Link
              href="/student/login"
              className="group flex items-center justify-between w-full bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl px-5 py-4 transition-all duration-200"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center group-hover:bg-emerald-200 transition-colors">
                  <GraduationCap size={18} className="text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Login Siswa</p>
                  <p className="text-[11px] text-gray-400">Gunakan kode registrasi + PIN</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-gray-400 group-hover:text-gray-600 group-hover:translate-x-0.5 transition-all" />
            </Link>
          </div>

          {/* Register link */}
          <p
            className="mt-6 text-center text-sm text-gray-500"
            style={{
              opacity: mounted ? 1 : 0,
              transition: 'opacity 0.5s ease 0.6s',
            }}
          >
            Belum punya akun?{' '}
            <Link href="/register" className="font-semibold text-gray-900 hover:text-blue-600 transition-colors">
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
