'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getAssignments, getCurrentProfile } from '@/lib/api';
import { formatDate, getTimeRemaining, getAssignmentTypeLabel } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TableSkeleton } from '@/components/ui/Loading';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Profile, VAssignment } from '@/types/database';
import { Plus, BookOpen, ExternalLink, Clock, AlertCircle } from 'lucide-react';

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

  if (loading) return <TableSkeleton rows={6} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Daftar Tugas</h1>
          <p className="page-subtitle">
            {!profile ? 'Lihat dan kumpulkan tugas' :
             profile.role === 'guru' ? 'Kelola tugas yang Anda berikan' :
             'Semua tugas yang terdaftar'}
          </p>
        </div>
        {profile && (profile.role === 'guru' || profile.role === 'admin') && (
          <Link href="/assignments/new">
            <Button icon={<Plus size={16} />}>Tugas Baru</Button>
          </Link>
        )}
      </div>

      <div className="table-wrap">
        {assignments.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Belum ada tugas"
            description="Tugas yang dibuat akan muncul di sini"
            action={
              profile && (profile.role === 'guru' || profile.role === 'admin') ? (
                <Link href="/assignments/new"><Button variant="outline" size="sm" icon={<Plus size={14} />}>Buat Tugas</Button></Link>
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
                        <Link href={`/assignments/${a.id}`}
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
