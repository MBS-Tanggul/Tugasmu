'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  BookOpen, ArrowRight, Eye, EyeOff,
  Shield, CheckCircle2, AlertCircle, Users, GraduationCap, Lock
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function StudentLoginPage() {
  const router = useRouter();
  const [kodeReg, setKodeReg] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { data: student, error: err } = await supabase
      .from('students')
      .select('*')
      .eq('kode_reg', kodeReg)
      .eq('is_active', true)
      .single();

    if (err || !student) {
      setError('Kode registrasi tidak ditemukan atau tidak aktif');
      setLoading(false);
      return;
    }

    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const { error: sessionErr } = await supabase.from('student_sessions').insert({
      student_id: student.id,
      token,
      expires_at: expiresAt,
    });

    if (sessionErr) {
      setError('Gagal membuat sesi. Coba lagi.');
      setLoading(false);
      return;
    }

    document.cookie = `student_token=${token}; path=/; max-age=86400; SameSite=Lax`;
    setLoading(false);
    router.push('/dashboard/student');
  }

  return (
    <div className="min-h-screen flex bg-white">
      {/* ── Left Panel: Visual ── */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        {/* Orbs */}
        <div className="absolute w-[500px] h-[500px] bg-emerald-500/15 rounded-full blur-3xl top-[-10%] left-[-10%]" />
        <div className="absolute w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-3xl bottom-[-10%] right-[-5%]" />
        {/* Dot grid */}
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
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(-10px)',
              transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/10">
                <BookOpen className="text-white" size={17} />
              </div>
              <span className="text-lg font-bold text-white">Tugasmu</span>
            </div>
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
              Kerjakan tugasmu
              <br />
              dengan mudah.
            </h1>
            <p className="mt-5 text-gray-400 text-lg leading-relaxed">
              Akses tugas, kumpulkan jawaban, dan pantau nilai — semua dari satu tempat.
            </p>

            <div className="mt-10 space-y-4">
              {[
                { icon: Users, text: 'Gabung kelas dengan kode dari guru', color: 'text-emerald-400' },
                { icon: Lock, text: 'Login cepat hanya dengan PIN', color: 'text-blue-400' },
                { icon: CheckCircle2, text: 'Pantau nilai dan feedback real-time', color: 'text-violet-400' },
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

          {/* Bottom badge */}
          <div
            className="flex items-center gap-4"
            style={{
              opacity: mounted ? 1 : 0,
              transition: 'opacity 0.6s ease 0.6s',
            }}
          >
            <div className="flex -space-x-2">
              {['R', 'A', 'D'].map((l, i) => (
                <div key={i} className="w-8 h-8 rounded-full bg-white/10 border-2 border-gray-800 flex items-center justify-center text-[10px] font-bold text-white">
                  {l}
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-500">
              Platform untuk <span className="text-gray-300 font-medium">1000+ siswa</span> di Indonesia
            </p>
          </div>
        </div>
      </div>

      {/* ── Right Panel: Form ── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12 overflow-y-auto">
        <div className="w-full max-w-[420px] py-8">
          {/* Mobile logo */}
          <div
            className="lg:hidden flex items-center gap-2.5 mb-10"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(-10px)',
              transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl flex items-center justify-center shadow-md shadow-emerald-500/20">
              <BookOpen className="text-white" size={17} />
            </div>
            <span className="text-lg font-bold text-gray-900">Tugasmu</span>
          </div>

          {/* Header */}
          <div
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.15s',
            }}
          >
            <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center mb-4">
              <GraduationCap size={24} className="text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Login Siswa</h2>
            <p className="mt-1.5 text-sm text-gray-500">
              Masukkan kode registrasi dan PIN dari guru Anda.
            </p>
          </div>

          {/* Form */}
          <div
            className="mt-8"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.25s',
            }}
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2.5 bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl text-sm animate-in slide-in-from-top-2 duration-300">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="kodeReg" className="block text-sm font-medium text-gray-700">
                  Kode Registrasi
                </label>
                <input
                  id="kodeReg"
                  type="text"
                  required
                  value={kodeReg}
                  onChange={(e) => setKodeReg(e.target.value)}
                  placeholder="Contoh: XIPA01"
                  className="flex h-11 w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all duration-200 uppercase tracking-wider font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pin" className="block text-sm font-medium text-gray-700">
                  PIN
                </label>
                <div className="relative">
                  <input
                    id="pin"
                    type={showPin ? 'text' : 'password'}
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="Masukkan PIN"
                    maxLength={6}
                    className="flex h-11 w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 pr-11 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all duration-200 tracking-[0.3em] font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin(!showPin)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                loading={loading}
                className="w-full h-11 rounded-xl text-sm font-semibold shadow-md shadow-emerald-500/15 hover:shadow-lg hover:shadow-emerald-500/20 transition-all duration-300 mt-2 bg-emerald-600 hover:bg-emerald-700"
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

          {/* Staff login CTA */}
          <div
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(10px)',
              transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.5s',
            }}
          >
            <Link
              href="/login"
              className="group flex items-center justify-between w-full bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl px-5 py-4 transition-all duration-200"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <Shield size={18} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Login Staff / Guru</p>
                  <p className="text-[11px] text-gray-400">Gunakan email & password</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-gray-400 group-hover:text-gray-600 group-hover:translate-x-0.5 transition-all" />
            </Link>
          </div>

          {/* Back to home */}
          <p
            className="mt-6 text-center text-sm text-gray-500"
            style={{
              opacity: mounted ? 1 : 0,
              transition: 'opacity 0.5s ease 0.6s',
            }}
          >
            <Link href="/" className="font-semibold text-gray-900 hover:text-emerald-600 transition-colors">
              Kembali ke Beranda
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
