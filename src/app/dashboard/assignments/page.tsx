'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getAssignments, getCurrentProfile } from '@/lib/api';
import { formatDate, getTimeRemaining, getAssignmentTypeLabel } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { TableSkeleton } from '@/components/ui/Loading';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Profile, VAssignment } from '@/types/database';
import { Plus, BookOpen, ExternalLink, Clock, AlertCircle, FileText } from 'lucide-react';

export default function AssignmentsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [assignments, setAssignments] = useState<VAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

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

  useEffect(() => {
    if (!loading) {
      requestAnimationFrame(() => setMounted(true));
    }
  }, [loading]);

  const openCount = assignments.filter(a => new Date(a.deadline) >= new Date()).length;
  const closedCount = assignments.length - openCount;

  const statCards = [
    { label: 'Total Tugas', value: assignments.length, icon: FileText, gradient: 'from-purple-500 to-pink-600', shadow: 'shadow-purple-500/25' },
    { label: 'Terbuka', value: openCount, icon: Clock, gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/25' },
    { label: 'Ditutup', value: closedCount, icon: AlertCircle, gradient: 'from-red-500 to-rose-500', shadow: 'shadow-red-500/25' },
  ];

  if (loading) return <TableSkeleton rows={6} />;

  return (
    <div>
      {/* Header */}
      <div
        className="flex items-center justify-between mb-8"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(10px)',
          transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
            <BookOpen size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Daftar Tugas</h1>
            <p className="text-sm text-gray-500">
              {!profile ? 'Lihat dan kumpulkan tugas' :
               profile.role === 'guru' ? 'Kelola tugas yang Anda berikan' :
               'Semua tugas yang terdaftar'}
            </p>
          </div>
        </div>
        {profile && (profile.role === 'guru' || profile.role === 'admin') && (
          <Link href="/dashboard/assignments/new">
            <Button icon={<Plus size={16} />}>Tugas Baru</Button>
          </Link>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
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
        {assignments.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Belum ada tugas"
            description="Tugas yang dibuat akan muncul di sini"
            action={
              profile && (profile.role === 'guru' || profile.role === 'admin') ? (
                <Link href="/dashboard/assignments/new"><Button variant="outline" size="sm" icon={<Plus size={14} />}>Buat Tugas</Button></Link>
              ) : null
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="table-header">
                <tr>
                  <th>Judul</th>
                  <th>Kelas</th>
                  <th>Mapel</th>
                  <th>Tipe</th>
                  <th>Guru</th>
                  <th>Tenggat</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {assignments.map((a) => {
                  const pastDue = new Date(a.deadline) < new Date();
                  return (
                    <tr key={a.id}>
                      <td className="font-medium text-gray-900">{a.title}</td>
                      <td className="text-muted-foreground">{a.class_name}</td>
                      <td className="text-muted-foreground">{a.subject_name}</td>
                      <td>
                        <span className="badge-purple">{getAssignmentTypeLabel(a.type)}</span>
                      </td>
                      <td className="text-muted-foreground">{a.teacher_name}</td>
                      <td className="text-muted-foreground whitespace-nowrap">{formatDate(a.deadline)}</td>
                      <td>
                        <span className={pastDue ? 'badge-red' : 'badge-green'}>
                          {pastDue ? 'Ditutup' : getTimeRemaining(a.deadline)}
                        </span>
                      </td>
                      <td className="text-right">
                        <Link href={`/dashboard/assignments/${a.id}`}
                          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80">
                          Detail <ExternalLink size={14} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
