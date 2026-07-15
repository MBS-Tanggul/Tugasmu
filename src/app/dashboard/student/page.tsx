'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { getCurrentProfile, getAssignments } from '@/lib/api';
import { formatDate, getTimeRemaining } from '@/lib/utils';
import type { Profile, VAssignment } from '@/types/database';
import { BookOpen, CheckSquare, Clock, AlertTriangle } from 'lucide-react';

export default function StudentDashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [assignments, setAssignments] = useState<VAssignment[]>([]);
  const [submissionCount, setSubmissionCount] = useState(0);
  const [studentId, setStudentId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const p = await getCurrentProfile();
      setProfile(p);

      // Ambil student ID dari session atau context
      const { data: { user } } = await supabase.auth.getUser();
      setStudentId(user?.id || null);

      if (user?.id) {
        const { count } = await supabase
          .from('submissions')
          .select('*', { count: 'exact', head: true })
          .eq('student_id', user.id);
        setSubmissionCount(count || 0);
      }

      const data = await getAssignments();
      setAssignments(data.slice(0, 10));
    }
    load();
  }, []);

  const pastDue = assignments.filter(a => new Date(a.deadline) < new Date()).length;

  const cards = [
    { label: 'Tugas Aktif', value: assignments.length, icon: BookOpen, color: 'bg-blue-500' },
    { label: 'Sudah Dikumpul', value: submissionCount, icon: CheckSquare, color: 'bg-green-500' },
    { label: 'Menunggu Nilai', value: 0, icon: Clock, color: 'bg-yellow-500' },
    { label: 'Terlambat', value: pastDue, icon: AlertTriangle, color: 'bg-red-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">
        Halo, {profile?.nama || 'Siswa'}
      </h1>
      <p className="text-gray-500 mb-6">Dashboard Siswa</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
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
          );
        })}
      </div>

      <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Tugas Aktif</h2>
          <Link href="/assignments" className="text-sm text-blue-600 hover:text-blue-500">
            Lihat Semua
          </Link>
        </div>
        {assignments.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Tidak ada tugas saat ini</p>
        ) : (
          <div className="space-y-3">
            {assignments.map((a) => {
              const isPastDue = new Date(a.deadline) < new Date();
              return (
                <Link key={a.id} href={`/assignments/${a.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900">{a.title}</p>
                    <p className="text-sm text-gray-500">{a.subject_name} - {a.class_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">{formatDate(a.deadline)}</p>
                    <p className={`text-sm font-medium ${isPastDue ? 'text-red-600' : 'text-green-600'}`}>
                      {isPastDue ? 'Terlambat' : getTimeRemaining(a.deadline)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
