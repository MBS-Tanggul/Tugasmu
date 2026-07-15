'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCurrentProfile, getAssignments } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { Profile, VAssignment } from '@/types/database';
import { BookOpen } from 'lucide-react';

export default function TeacherDashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [assignments, setAssignments] = useState<VAssignment[]>([]);

  useEffect(() => {
    async function load() {
      const p = await getCurrentProfile();
      setProfile(p);
      const data = await getAssignments();
      setAssignments(data.slice(0, 5));
    }
    load();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">
        Selamat datang, {profile?.nama}
      </h1>
      <p className="text-gray-500 mb-6">Dashboard Guru</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Tugas</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{assignments.length}</p>
            </div>
            <div className="bg-blue-500 p-3 rounded-lg">
              <BookOpen className="text-white" size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Tugas Terbaru</h2>
          <Link href="/assignments" className="text-sm text-blue-600 hover:text-blue-500">
            Lihat Semua
          </Link>
        </div>
        {assignments.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Belum ada tugas</p>
        ) : (
          <div className="space-y-3">
            {assignments.map((a) => (
              <Link key={a.id} href={`/assignments/${a.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
                <div>
                  <p className="font-medium text-gray-900">{a.title}</p>
                  <p className="text-sm text-gray-500">{a.class_name} - {a.subject_name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">{formatDate(a.deadline)}</p>
                  <p className="text-sm font-medium">{a.total_submissions} pengumpulan</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
