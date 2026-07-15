'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Users, GraduationCap, BookMarked, BookOpen } from 'lucide-react';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ teachers: 0, students: 0, classes: 0, subjects: 0 });

  useEffect(() => {
    async function load() {
      const [teachers, students, classes, subjects] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'guru'),
        supabase.from('students').select('*', { count: 'exact', head: true }),
        supabase.from('classes').select('*', { count: 'exact', head: true }),
        supabase.from('subjects').select('*', { count: 'exact', head: true }),
      ]);
      setStats({
        teachers: teachers.count || 0,
        students: students.count || 0,
        classes: classes.count || 0,
        subjects: subjects.count || 0,
      });
    }
    load();
  }, []);

  const cards = [
    { label: 'Guru', value: stats.teachers, icon: Users, color: 'bg-blue-500', href: '/users' },
    { label: 'Siswa', value: stats.students, icon: Users, color: 'bg-green-500', href: '/students' },
    { label: 'Kelas', value: stats.classes, icon: GraduationCap, color: 'bg-purple-500', href: '/classes' },
    { label: 'Mapel', value: stats.subjects, icon: BookMarked, color: 'bg-orange-500', href: '/subjects' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Admin</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href}>
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{card.label}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{card.value}</p>
                  </div>
                  <div className={`${card.color} p-3 rounded-lg`}>
                    <Icon className="text-white" size={24} />
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Akses Cepat</h2>
          <div className="space-y-3">
            <Link href="/classes" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
              <GraduationCap className="text-purple-500" size={20} />
              <span>Kelola Kelas</span>
            </Link>
            <Link href="/subjects" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
              <BookMarked className="text-orange-500" size={20} />
              <span>Kelola Mata Pelajaran</span>
            </Link>
            <Link href="/users" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
              <Users className="text-blue-500" size={20} />
              <span>Kelola Staff / Guru</span>
            </Link>
            <Link href="/students" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
              <Users className="text-green-500" size={20} />
              <span>Kelola Siswa</span>
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Informasi</h2>
          <p className="text-gray-600">
            Selamat datang di panel admin. Anda dapat mengelola data master:
            guru, siswa, kelas, dan mata pelajaran.
          </p>
        </div>
      </div>
    </div>
  );
}
