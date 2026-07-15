'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { formatDate } from '@/lib/utils';
import {
  Users, BookMarked, ClipboardList, BookOpen, CheckSquare,
  TrendingUp, Activity, Calendar, Clock, Award
} from 'lucide-react';

export default function TeacherDashboardPage() {
  const [stats, setStats] = useState({
    mySubjects: 0,
    myStudents: 0,
    pendingGrading: 0,
    totalAssignments: 0,
  });
  const [recentAssignments, setRecentAssignments] = useState<any[]>([]);
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [subjects, students, grading, assignments] = await Promise.all([
        supabase.from('subject_assignments').select('*', { count: 'exact', head: true }).eq('teacher_id', user.id),
        supabase.from('students').select('*', { count: 'exact', head: true }).in('kelas_id', (
          await supabase.from('subject_assignments').select('class_id').eq('teacher_id', user.id)
        ).data?.map(sa => sa.class_id) || []),
        supabase.from('v_submissions').select('*').eq('graded_by_name', '').order('submitted_at', { ascending: false }).limit(5),
        supabase.from('v_assignments').select('*').eq('teacher_name', '').order('deadline', { ascending: true }).limit(4),
      ]);

      setStats({
        mySubjects: subjects.count || 0,
        myStudents: students.count || 0,
        pendingGrading: grading.count || 0,
        totalAssignments: assignments.count || 0,
      });
      setRecentAssignments(assignments.data || []);
      setRecentSubmissions(grading.data || []);
      setLoading(false);
    }
    load();
  }, []);

  const statCards = [
    { label: 'Mata Pelajaran Saya', value: stats.mySubjects, icon: BookMarked, gradient: 'from-indigo-500 to-purple-600', shadow: 'shadow-indigo-500/25', href: '/dashboard/teacher/subjects' },
    { label: 'Siswa Bimbingan', value: stats.myStudents, icon: Users, gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/25', href: '/dashboard/teacher/students' },
    { label: 'Menunggu Penilaian', value: stats.pendingGrading, icon: ClipboardList, gradient: 'from-amber-500 to-orange-500', shadow: 'shadow-amber-500/25', href: '/dashboard/teacher/grading' },
    { label: 'Total Tugas', value: stats.totalAssignments, icon: BookOpen, gradient: 'from-blue-500 to-cyan-500', shadow: 'shadow-blue-500/25', href: '/dashboard/teacher/assignments' },
  ];

  const quickActions = [
    { label: 'Buat Tugas Baru', href: '/dashboard/assignments/new', icon: Plus, desc: 'Buat tugas untuk siswa', color: 'bg-blue-50 text-blue-600' },
    { label: 'Jadwal Mengajar', href: '/dashboard/teacher/schedule', icon: Calendar, desc: 'Lihat jadwal mingguan', color: 'bg-violet-50 text-violet-600' },
    { label: 'Penilaian', href: '/dashboard/teacher/grading', icon: CheckSquare, desc: 'Nilai pengumpulan siswa', color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Mata Pelajaran', href: '/dashboard/teacher/subjects', icon: BookMarked, desc: 'Kelola mapel yang diajar', color: 'bg-amber-50 text-amber-600' },
    { label: 'Data Siswa', href: '/dashboard/teacher/students', icon: Users, desc: 'Lihat daftar siswa', color: 'bg-pink-50 text-pink-600' },
    { label: 'Tugas Saya', href: '/dashboard/teacher/assignments', icon: BookOpen, desc: 'Daftar tugas yang dibuat', color: 'bg-cyan-50 text-cyan-600' },
  ];

  return (
    <div>
      <div
        className="mb-8"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(10px)',
          transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Activity size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Dashboard Guru</h1>
            <p className="text-sm text-gray-500">Selamat datang di panel pengajar Tugasmu</p>
          </div>
        </div>
      </div>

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
                </div>
                <p className="text-2xl font-bold tracking-tight">{card.value}</p>
                <p className="text-xs text-white/80 mt-0.5">{card.label}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <div
        className="mb-8"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.3s',
        }}
      >
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <div className="w-1 h-5 bg-gradient-to-b from-blue-500 to-cyan-500 rounded-full" />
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
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div
          className="premium-card"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.4s',
          }}
        >
          <div className="premium-card-header flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <BookOpen size={16} className="text-blue-500" />
              Tugas Aktif
            </h3>
            <Link href="/dashboard/teacher/assignments" className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors">
              Lihat Semua
            </Link>
          </div>
          <div className="premium-card-body">
            {recentAssignments.length === 0 ? (
              <div className="flex flex-col items-center py-8">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mb-3">
                  <BookOpen className="text-gray-400" size={24} />
                </div>
                <p className="text-gray-500 font-medium">Belum ada tugas aktif</p>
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
                      <p className="text-xs font-medium text-blue-600 mt-0.5">{a.total_submissions || 0} dikumpulkan</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div
          className="premium-card"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.5s',
          }}
        >
          <div className="premium-card-header flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <ClipboardList size={16} className="text-emerald-500" />
              Pengumpulan Terbaru
            </h3>
            <Link href="/dashboard/teacher/grading" className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors">
              Lihat Semua
            </Link>
          </div>
          <div className="premium-card-body">
            {recentSubmissions.length === 0 ? (
              <div className="flex flex-col items-center py-8">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mb-3">
                  <ClipboardList className="text-gray-400" size={24} />
                </div>
                <p className="text-gray-500 font-medium">Belum ada pengumpulan</p>
                <p className="text-sm text-gray-400 mt-1">Siswa belum mengumpulkan tugas</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentSubmissions.map((s: any) => (
                  <div key={s.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-500 flex items-center justify-center text-white text-xs font-bold">
                      {s.student_name?.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{s.student_name}</p>
                      <p className="text-xs text-gray-400">{s.assignment_title}</p>
                    </div>
                    <span className={`w-2 h-2 rounded-full ${s.status === 'sudah_dinilai' ? 'bg-emerald-400' : s.status === 'sudah_kumpul' ? 'bg-blue-400' : 'bg-amber-400'}`} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        className="mt-8 premium-card bg-gradient-to-r from-blue-50 via-cyan-50 to-indigo-50 border-blue-100"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.6s',
        }}
      >
        <div className="p-6 flex items-start gap-4">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/25">
            <Award className="text-white" size={18} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Tips: Kelola Kelas dengan Efisien</h3>
            <p className="text-sm text-gray-600 mt-1 leading-relaxed">
              Gunakan fitur "Buat Tugas" untuk membuat tugas cepat. Siswa login dengan kode registrasi.
              Cek "Penilaian" secara berkala untuk memberikan feedback tepat waktu.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}