'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getAssignments, getCurrentProfile } from '@/lib/api';
import { formatDate, getTimeRemaining, getAssignmentTypeLabel } from '@/lib/utils';
import type { Profile, VAssignment } from '@/types/database';
import { Plus, ExternalLink } from 'lucide-react';

export default function AssignmentsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [assignments, setAssignments] = useState<VAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const p = await getCurrentProfile();
      setProfile(p);
      const data = await getAssignments();
      setAssignments(data);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mt-20" />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Daftar Tugas</h1>
          <p className="text-gray-500 mt-1">
            {!profile ? 'Lihat dan kumpulkan tugas' :
             profile?.role === 'guru' ? 'Kelola tugas yang Anda berikan' :
             'Semua tugas yang terdaftar'}
          </p>
        </div>
        {profile && (profile?.role === 'guru' || profile?.role === 'admin') && (
          <Link
            href="/assignments/new"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus size={18} />
            Tugas Baru
          </Link>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {assignments.length === 0 ? (
          <p className="text-gray-500 text-center py-12">Belum ada tugas</p>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Judul</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Kelas</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Mapel</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Tipe</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Guru</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Tenggat</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Status</th>
                <th className="text-right p-4 text-sm font-medium text-gray-500">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {assignments.map((a) => {
                const pastDue = new Date(a.deadline) < new Date();
                return (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="p-4">
                      <p className="font-medium text-gray-900">{a.title}</p>
                    </td>
                    <td className="p-4 text-gray-600">{a.class_name}</td>
                    <td className="p-4 text-gray-600">{a.subject_name}</td>
                    <td className="p-4">
                      <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-700">
                        {getAssignmentTypeLabel(a.type)}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600">{a.teacher_name}</td>
                    <td className="p-4">
                      <p className="text-sm text-gray-600">{formatDate(a.deadline)}</p>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        pastDue ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {pastDue ? 'Ditutup' : getTimeRemaining(a.deadline)}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/assignments/${a.id}`}
                        className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-500"
                      >
                        Detail <ExternalLink size={14} />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
