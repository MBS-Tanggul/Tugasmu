'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { StatCard, Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { PageSkeleton } from '@/components/ui/Loading';
import { Users, GraduationCap, BookMarked, BookOpen, ArrowRight, School, UserCheck } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ teachers: 0, students: 0, classes: 0, subjects: 0 });
  const [loading, setLoading] = useState(true);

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
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <PageSkeleton />;

  const quickLinks = [
    { label: 'Data Kelas', href: '/classes', icon: GraduationCap, desc: 'Kelola kelas dan wali kelas' },
    { label: 'Mata Pelajaran', href: '/subjects', icon: BookMarked, desc: 'Atur mapel dan guru pengajar' },
    { label: 'Staff & Guru', href: '/users', icon: UserCheck, desc: 'Manajemen akun guru' },
    { label: 'Data Siswa', href: '/students', icon: Users, desc: 'Kelola data dan kode registrasi' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Admin</h1>
          <p className="page-subtitle">Selamat datang di panel administrasi Tugasmu</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard label="Guru" value={stats.teachers} icon={Users} color="bg-blue-500" href="/users" />
        <StatCard label="Siswa" value={stats.students} icon={School} color="bg-green-500" href="/students" />
        <StatCard label="Kelas" value={stats.classes} icon={GraduationCap} color="bg-purple-500" href="/classes" />
        <StatCard label="Mapel" value={stats.subjects} icon={BookMarked} color="bg-orange-500" href="/subjects" />
      </div>

      {/* Quick Links */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Akses Cepat</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quickLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href}>
                <Card hover className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <Icon className="text-primary" size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">{link.label}</p>
                    <p className="text-sm text-muted-foreground">{link.desc}</p>
                  </div>
                  <ArrowRight size={18} className="text-muted-foreground shrink-0" />
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Info Card */}
      <Card className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shrink-0">
            <BookOpen className="text-white" size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Tip: Kelola Master Data</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Pastikan data kelas, mata pelajaran, guru, dan siswa sudah terisi sebelum mulai membuat tugas.
              Siswa login menggunakan kode registrasi yang bisa dicetak dari halaman data siswa.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
