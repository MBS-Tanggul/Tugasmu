'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { getAssignments } from '@/lib/api';
import { formatDate, getTimeRemaining } from '@/lib/utils';
import type { VAssignment } from '@/types/database';
import {
  BookOpen, CheckSquare, Clock, AlertTriangle,
  ArrowRight, Calendar, TrendingUp, ChevronRight, Star
} from 'lucide-react';

export default function StudentDashboardPage() {
  const [assignments, setAssignments] = useState<VAssignment[]>([]);
  const [submissionCount, setSubmissionCount] = useState(0);
  const [studentName, setStudentName] = useState('Siswa');
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    async function load() {
      // Get student from cookie session
      const cookie = document.cookie.split(';').find(c => c.trim().startsWith('student_token='));
      if (cookie) {
        const token = cookie.split('=')[1];
        const { data: session } = await supabase
          .from('student_sessions')
          .select('student_id')
          .eq('token', token)
          .single();

        if (session) {
          const { data: student } = await supabase
            .from('students')
            .select('id, nama')
            .eq('id', session.student_id)
            .single();

          if (student) {
            setStudentName(student.nama);
            const { count } = await supabase
              .from('submissions')
              .select('*', { count: 'exact', head: true })
              .eq('student_id', student.id);
            setSubmissionCount(count || 0);
          }
        }
      }

      const data = await getAssignments();
      setAssignments(data.slice(0, 10));
      setLoading(false);
    }
    load();
  }, []);

  const activeAssignments = assignments.filter(a => new Date(a.deadline) > new Date());
  const pastDueAssignments = assignments.filter(a => new Date(a.deadline) <= new Date());

  const statCards = [
    { label: 'Tugas Aktif', value: activeAssignments.length, icon: BookOpen, gradient: 'from-blue-500 to-blue-600', shadow: 'shadow-blue-500/25' },
    { label: 'Sudah Dikumpul', value: submissionCount, icon: CheckSquare, gradient: 'from-emerald-500 to-emerald-600', shadow: 'shadow-emerald-500/25' },
    { label: 'Menunggu Nilai', value: 0, icon: Clock, gradient: 'from-amber-500 to-orange-500', shadow: 'shadow-amber-500/25' },
    { label: 'Terlambat', value: pastDueAssignments.length, icon: AlertTriangle, gradient: 'from-red-500 to-rose-500', shadow: 'shadow-red-500/25' },
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 11) return 'Selamat pagi';
    if (hour < 15) return 'Selamat siang';
    if (hour < 18) return 'Selamat sore';
    return 'Selamat malam';
  };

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
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/25">
            <Star size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">
              {getGreeting()}, {studentName.split(' ')[0]}
            </h1>
            <p className="text-sm text-gray-500">Dashboard Siswa — kerjakan tugas dan pantau nilai</p>
          </div>
        </div>
      </div>

      {/* Gradient Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`gradient-stat bg-gradient-to-br ${card.gradient} ${card.shadow} shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 !p-4`}
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(20px)',
                transition: `all 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${0.1 + i * 0.05}s`,
              }}
            >
              <div className="relative z-10">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center mb-2">
                  <Icon size={16} className="text-white" />
                </div>
                <p className="text-2xl font-bold tracking-tight">{card.value}</p>
                <p className="text-xs text-white/80 mt-0.5">{card.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Assignments */}
      <div
        className="premium-card"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.3s',
        }}
      >
        <div className="premium-card-header flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <Calendar size={16} className="text-blue-500" />
            Tugas Aktif
          </h3>
          <Link href="/dashboard/assignments" className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors flex items-center gap-1">
            Lihat Semua
            <ChevronRight size={14} />
          </Link>
        </div>
        <div className="premium-card-body">
          {assignments.length === 0 ? (
            <div className="flex flex-col items-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
                <BookOpen className="text-gray-400" size={32} />
              </div>
              <p className="text-gray-900 font-semibold">Tidak ada tugas saat ini</p>
              <p className="text-sm text-gray-500 mt-1">Semangat belajar!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {assignments.map((a, i) => {
                const isPastDue = new Date(a.deadline) < new Date();
                return (
                  <Link
                    key={a.id}
                    href={`/assignments/${a.id}`}
                    className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-all duration-200 group border border-transparent hover:border-gray-100"
                    style={{
                      opacity: mounted ? 1 : 0,
                      transform: mounted ? 'translateX(0)' : 'translateX(-10px)',
                      transition: `all 0.4s cubic-bezier(0.16, 1, 0.3, 1) ${0.4 + i * 0.05}s`,
                    }}
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isPastDue ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-500'}`}>
                        {isPastDue ? <AlertTriangle size={18} /> : <BookOpen size={18} />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">{a.title}</p>
                        <p className="text-sm text-gray-500">{a.subject_name} — {a.class_name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 ml-4 shrink-0">
                      <div className="text-right">
                        <p className="text-xs text-gray-400">{formatDate(a.deadline)}</p>
                        <p className={`text-xs font-semibold px-2 py-0.5 rounded-lg mt-0.5 inline-block ${isPastDue ? 'text-red-600 bg-red-50' : 'text-emerald-700 bg-emerald-50'}`}>
                          {isPastDue ? 'Terlambat' : getTimeRemaining(a.deadline)}
                        </p>
                      </div>
                      <ChevronRight size={16} className="text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Motivation card */}
      <div
        className="mt-6 premium-card bg-gradient-to-r from-violet-50 via-purple-50 to-fuchsia-50 border-violet-100"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.5s',
        }}
      >
        <div className="p-5 flex items-start gap-4">
          <div className="w-9 h-9 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-violet-500/25">
            <TrendingUp className="text-white" size={16} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm">Semangat Belajar!</h3>
            <p className="text-sm text-gray-600 mt-0.5 leading-relaxed">
              Kumpulkan tugas tepat waktu untuk mendapat nilai terbaik. Kamu bisa melihat feedback dari guru di halaman pengumpulan.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
