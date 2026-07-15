'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCurrentProfile, getSubmissions } from '@/lib/api';
import { formatDate, getStatusLabel } from '@/lib/utils';
import type { Profile, VSubmission } from '@/types/database';
import { ExternalLink } from 'lucide-react';

export default function SubmissionsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [submissions, setSubmissions] = useState<VSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const p = await getCurrentProfile();
      setProfile(p);
      const data = await getSubmissions();
      setSubmissions(data);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mt-20" />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {!profile ? 'Pengumpulan Saya' : 'Semua Pengumpulan'}
      </h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {submissions.length === 0 ? (
          <p className="text-gray-500 text-center py-12">Belum ada pengumpulan</p>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Tugas</th>
                {profile && <th className="text-left p-4 text-sm font-medium text-gray-500">Siswa</th>}
                <th className="text-left p-4 text-sm font-medium text-gray-500">Mapel</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Kelas</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Dikumpulkan</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Status</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Nilai</th>
                <th className="text-right p-4 text-sm font-medium text-gray-500">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {submissions.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-900">{s.assignment_title}</td>
                  {profile && <td className="p-4 text-gray-600">{s.student_name}</td>}
                  <td className="p-4 text-gray-600">{s.subject_name}</td>
                  <td className="p-4 text-gray-600">{s.class_name}</td>
                  <td className="p-4 text-gray-600">{formatDate(s.submitted_at)}</td>
                  <td className="p-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      s.status === 'sudah_dinilai' ? 'bg-green-100 text-green-700' :
                      s.status === 'telat' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>{getStatusLabel(s.status)}</span>
                  </td>
                  <td className="p-4">
                    {s.score !== null ? (
                      <span className="font-bold">{s.score}</span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <Link href={`/submissions/${s.id}`}
                      className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-500">
                      Detail <ExternalLink size={14} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
