'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCurrentProfile, getAssignments } from '@/lib/api';
import { Card, CardHeader, CardTitle, StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Loading';
import { formatDate } from '@/lib/utils';
import type { Profile, VAssignment } from '@/types/database';
import { BookOpen, Plus, ArrowRight, Clock, AlertCircle } from 'lucide-react';

export default function TeacherDashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [assignments, setAssignments] = useState<VAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const p = await getCurrentProfile();
      setProfile(p);
      const data = await getAssignments();
      setAssignments(data.slice(0, 5));
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <Spinner />;

  const activeCount = assignments.filter(a => new Date(a.deadline) > new Date()).length;
  const pastDueCount = assignments.filter(a => new Date(a.deadline) < new Date()).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Selamat datang, {profile?.nama}</h1>
          <p className="page-subtitle">Dashboard Guru — kelola tugas dan nilai siswa</p>
        </div>
        <Link href="/assignments/new">
          <Button icon={<Plus size={16} />}>Buat Tugas Baru</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard label="Total Tugas" value={assignments.length} icon={BookOpen} color="bg-blue-500" />
        <StatCard label="Tugas Aktif" value={activeCount} icon={Clock} color="bg-green-500" />
        <StatCard label="Perlu Dinilai" value={0} icon={AlertCircle} color="bg-yellow-500" />
        <StatCard label="Telah Lalu" value={pastDueCount} icon={BookOpen} color="bg-red-500" />
      </div>

      {/* Recent Assignments */}
      <div className="mt-8">
        <CardHeader>
          <CardTitle>Tugas Terbaru</CardTitle>
          <Link href="/assignments" className="text-sm text-primary hover:text-primary/80 font-medium">
            Lihat Semua
          </Link>
        </CardHeader>
        {assignments.length === 0 ? (
          <Card>
            <div className="flex flex-col items-center py-10">
              <BookOpen className="text-muted-foreground mb-3" size={32} />
              <p className="text-muted-foreground">Belum ada tugas</p>
              <Link href="/assignments/new" className="mt-3">
                <Button variant="outline" size="sm" icon={<Plus size={14} />}>Buat Tugas</Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {assignments.map((a) => (
              <Link key={a.id} href={`/assignments/${a.id}`}>
                <Card hover className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900 truncate">{a.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {a.class_name} — {a.subject_name}
                    </p>
                  </div>
                  <div className="text-right ml-4 shrink-0">
                    <p className="text-sm text-muted-foreground">{formatDate(a.deadline)}</p>
                    <p className="text-sm font-medium text-primary">
                      {a.total_submissions} pengumpulan
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
