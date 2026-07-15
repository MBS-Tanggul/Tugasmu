'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCurrentProfile, getSubmissions } from '@/lib/api';
import { formatDate, getStatusLabel } from '@/lib/utils';
import { TableSkeleton } from '@/components/ui/Loading';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Profile, VSubmission } from '@/types/database';
import { ExternalLink, ClipboardList, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

export default function SubmissionsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [submissions, setSubmissions] = useState<VSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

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

  useEffect(() => {
    if (!loading) {
      requestAnimationFrame(() => setMounted(true));
    }
  }, [loading]);

  const gradedCount = submissions.filter(s => s.status === 'sudah_dinilai').length;
  const pendingCount = submissions.filter(s => s.status === 'sudah_kumpul' || s.status === 'sedang_mengerjakan').length;
  const lateCount = submissions.filter(s => s.status === 'telat').length;

  const statCards = [
    { label: 'Total', value: submissions.length, icon: ClipboardList, gradient: 'from-blue-500 to-indigo-600', shadow: 'shadow-blue-500/25' },
    { label: 'Dinilai', value: gradedCount, icon: CheckCircle, gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/25' },
    { label: 'Menunggu', value: pendingCount, icon: Clock, gradient: 'from-amber-500 to-orange-500', shadow: 'shadow-amber-500/25' },
    { label: 'Terlambat', value: lateCount, icon: AlertTriangle, gradient: 'from-red-500 to-rose-500', shadow: 'shadow-red-500/25' },
  ];

  if (loading) return <TableSkeleton rows={5} />;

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
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <ClipboardList size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">
              {!profile ? 'Pengumpulan Saya' : 'Semua Pengumpulan'}
            </h1>
            <p className="text-sm text-gray-500">
              {!profile ? 'Lihat pengumpulan tugas Anda' : 'Review pengumpulan dari seluruh siswa'}
            </p>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`gradient-stat bg-gradient-to-br ${card.gradient} ${card.shadow} shadow-lg !p-4`}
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

      {/* Table */}
      <div
        className="premium-card"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(10px)',
          transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s',
        }}
      >
        {submissions.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="Belum ada pengumpulan"
            description="Pengumpulan tugas akan muncul di sini"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="table-header">
                <tr>
                  <th>Tugas</th>
                  {profile && <th>Siswa</th>}
                  <th>Mapel</th>
                  <th>Kelas</th>
                  <th>Dikumpulkan</th>
                  <th>Status</th>
                  <th>Nilai</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {submissions.map((s) => (
                  <tr key={s.id}>
                    <td className="font-medium text-gray-900">{s.assignment_title}</td>
                    {profile && <td className="text-muted-foreground">{s.student_name}</td>}
                    <td className="text-muted-foreground">{s.subject_name}</td>
                    <td className="text-muted-foreground">{s.class_name}</td>
                    <td className="text-muted-foreground whitespace-nowrap">{formatDate(s.submitted_at)}</td>
                    <td>
                      <span className={
                        s.status === 'sudah_dinilai' ? 'badge-green' :
                        s.status === 'telat' ? 'badge-red' : 'badge-blue'
                      }>
                        {getStatusLabel(s.status)}
                      </span>
                    </td>
                    <td>
                      {s.score !== null ? (
                        <span className="font-bold text-gray-900">{s.score}</span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="text-right">
                      <Link href={`/dashboard/submissions/${s.id}`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80">
                        Detail <ExternalLink size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
