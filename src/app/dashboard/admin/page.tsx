'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { formatDate } from '@/lib/utils';
import {
  Users, GraduationCap, BookMarked, BookOpen, ArrowRight,
  School, UserCheck, TrendingUp, Activity, Plus, ClipboardList
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ teachers: 0, students: 0, classes: 0, subjects: 0 });
  const [recentAssignments, setRecentAssignments] = useState<any[]>([]);
  const [recentStudents, setRecentStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    async function load() {
      const [teachers, students, classes, subjects, assignments, recentStud] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'guru'),
        supabase.from('students').select('*', { count: 'exact', head: true }),
        supabase.from('classes').select('*', { count: 'exact', head: true }),
        supabase.from('subjects').select('*', { count: 'exact', head: true }),
        supabase.from('v_assignments').select('*').order('created_at', { ascending: false }).limit(4),
        supabase.from('students').select('*').order('created_at', { ascending: false }).limit(5),
      ]);
      setStats({
        teachers: teachers.count || 0,
        students: students.count || 0,
        classes: classes.count || 0,
        subjects: subjects.count || 0,
      });
      setRecentAssignments(assignments.data || []);
      setRecentStudents(recentStud.data || []);
      setLoading(false);
    }
    load();
  }, []);

  const statCards = [
    { label: 'Guru', value: stats.teachers, icon: Users, gradient: 'from-blue-500 to-blue-600', shadow: 'shadow-blue-500/25', href: '/users' },
    { label: 'Siswa', value: stats.students, icon: School, gradient: 'from-emerald-500 to-emerald-600', shadow: 'shadow-emerald-500/25', href: '/students' },
    { label: 'Kelas', value: stats.classes, icon: GraduationCap, gradient: 'from-violet-500 to-violet-600', shadow: 'shadow-violet-500/25', href: '/classes' },
    { label: 'Mapel', value: stats.subjects, icon: BookMarked, gradient: 'from-amber-500 to-orange-500', shadow: 'shadow-amber-500/25', href: '/subjects' },
  ];

  const quickActions = [
    { label: 'Buat Tugas', href: '/assignments/new', icon: Plus, desc: 'Buat tugas baru untuk siswa', color: 'bg-blue-50 text-blue-600' },
    { label: 'Data Kelas', href: '/classes', icon: GraduationCap, desc: 'Kelola kelas dan wali kelas', color: 'bg-violet-50 text-violet-600' },
    { label: 'Mata Pelajaran', href: '/subjects', icon: BookMarked, desc: 'Atur mapel dan guru pengajar', color: 'bg-amber-50 text-amber-600' },
    { label: 'Staff & Guru', href: '/users', icon: UserCheck, desc: 'Manajemen akun guru', color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Data Siswa', href: '/students', icon: Users, desc: 'Kelola data dan kode registrasi', color: 'bg-pink-50 text-pink-600' },
    { label: 'Pengumpulan', href: '/submissions', icon: ClipboardList, desc: 'Review pengumpulan siswa', color: 'bg-cyan-50 text-cyan-600' },
  ];

  return (
    <div>
      {/* Header */}
      <div
        className="mb-8"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(10px)',
          transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Activity size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Dashboard Admin</h1>
            <p className="text-sm text-gray-500">Selamat datang di panel administrasi Tugasmu</p>
          </div>
        </div>
      </div>

      {/* Gradient Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className={`gradient-stat bg-gradient-to-br ${card.gradient} ${card.shadow} shadow-lg hover:shadow-xl transition-all duration-300 group hover:-translate-y-1 !p-4`}
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(20px)',
                transition: `all 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${0.1 + i * 0.05}s`,
              }}
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                    <Icon size={16} className="text-white" />
                  </div>
                  <ArrowRight size={14} className="text-white/60 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-2xl font-bold tracking-tight">{card.value}</p>
                <p className="text-xs text-white/80 mt-0.5">{card.label}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div
        className="mb-8"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.3s',
        }}
      >
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <div className="w-1 h-5 bg-gradient-to-b from-blue-500 to-indigo-500 rounded-full" />
          Akses Cepat
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.href} href={action.href} className="action-card">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${action.color}`}>
                  <Icon size={22} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{action.label}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{action.desc}</p>
                </div>
                <ArrowRight size={16} className="text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Recent Assignments */}
        <div
          className="lg:col-span-3 premium-card"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.4s',
          }}
        >
          <div className="premium-card-header flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <BookOpen size={16} className="text-blue-500" />
              Tugas Terbaru
            </h3>
            <Link href="/dashboard/assignments" className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors">
              Lihat Semua
            </Link>
          </div>
          <div className="premium-card-body">
            {recentAssignments.length === 0 ? (
              <div className="flex flex-col items-center py-8">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mb-3">
                  <BookOpen className="text-gray-400" size={24} />
                </div>
                <p className="text-gray-500 font-medium">Belum ada tugas</p>
                <p className="text-sm text-gray-400 mt-1">Buat tugas pertama untuk siswa</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentAssignments.map((a: any) => (
                  <Link
                    key={a.id}
                    href={`/assignments/${a.id}`}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors group"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-900 truncate group-hover:text-blue-600 transition-colors">{a.title}</p>
                      <p className="text-sm text-gray-500">{a.class_name} — {a.subject_name}</p>
                    </div>
                    <div className="text-right ml-4 shrink-0">
                      <p className="text-xs text-gray-400">{formatDate(a.deadline)}</p>
                      <p className="text-xs font-medium text-blue-600 mt-0.5">{a.total_submissions || 0} pengumpulan</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Students */}
        <div
          className="lg:col-span-2 premium-card"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.5s',
          }}
        >
          <div className="premium-card-header flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Users size={16} className="text-emerald-500" />
              Siswa Terbaru
            </h3>
            <Link href="/dashboard/students" className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors">
              Lihat Semua
            </Link>
          </div>
          <div className="premium-card-body">
            {recentStudents.length === 0 ? (
              <div className="flex flex-col items-center py-8">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mb-3">
                  <Users className="text-gray-400" size={24} />
                </div>
                <p className="text-gray-500 font-medium">Belum ada siswa</p>
                <p className="text-sm text-gray-400 mt-1">Tambah siswa baru</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentStudents.map((s: any) => (
                  <div key={s.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-500 flex items-center justify-center text-white text-xs font-bold">
                      {s.nama?.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{s.nama}</p>
                      <p className="text-xs text-gray-400">{s.kode_reg}</p>
                    </div>
                    <span className={`w-2 h-2 rounded-full ${s.is_active ? 'bg-emerald-400' : 'bg-gray-300'}`} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Info Card */}
      <div
        className="mt-8 premium-card bg-gradient-to-r from-blue-50 via-indigo-50 to-violet-50 border-blue-100"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.6s',
        }}
      >
        <div className="p-6 flex items-start gap-4">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/25">
            <BookOpen className="text-white" size={18} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Tips: Kelola Master Data</h3>
            <p className="text-sm text-gray-600 mt-1 leading-relaxed">
              Pastikan data kelas, mata pelajaran, guru, dan siswa sudah terisi sebelum mulai membuat tugas.
              Siswa login menggunakan kode registrasi yang bisa dicetak dari halaman data siswa.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
