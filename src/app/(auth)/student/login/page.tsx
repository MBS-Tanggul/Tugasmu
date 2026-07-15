'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function StudentLoginPage() {
  const router = useRouter();
  const [kodeReg, setKodeReg] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
      setError('Kode registrasi tidak ditemukan');
      setLoading(false);
      return;
    }

    // Buat session token sederhana
    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    await supabase.from('student_sessions').insert({
      student_id: student.id,
      token,
      expires_at: expiresAt,
    });

    // Simpan token di cookie via client-side
    document.cookie = `student_token=${token}; path=/; max-age=86400; SameSite=Lax`;

    setLoading(false);
    router.push('/dashboard/student');
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md space-y-8 p-8 bg-white rounded-xl shadow-lg">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Login Siswa</h1>
          <p className="mt-2 text-gray-600">Masuk menggunakan kode registrasi</p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700">Kode Registrasi</label>
            <input type="text" required value={kodeReg}
              onChange={(e) => setKodeReg(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">PIN</label>
            <input type="password" required value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          </div>

          <button type="submit" disabled={loading}
            className="w-full flex justify-center py-2.5 px-4 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-50">
            {loading ? 'Memproses...' : 'Masuk'}
          </button>

          <p className="text-center text-sm text-gray-600">
            <Link href="/login" className="text-blue-600 hover:text-blue-500 font-medium">
              Login Staff/Guru
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
