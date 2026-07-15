'use client';

import { useEffect, useState } from 'react';
import { getSubjectAssignments, getSubjects, getClasses, getAcademicYears } from '@/lib/api';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import type { VSubjectAssignment, Subject, Class, AcademicYear } from '@/types/database';
import { BookMarked, Users, Calendar, Search, Filter, ChevronLeft, ChevronRight, Grid, List, Download, Plus } from 'lucide-react';
import { cn } from '@/lib/cn';

export default function TeacherSubjectsPage() {
  const [assignments, setAssignments] = useState<VSubjectAssignment[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [selectedClass, setSelectedClass] = useState<string>('');

  async function load() {
    setLoading(true);
    const [a, s, c, ay] = await Promise.all([
      getSubjectAssignments(),
      getSubjects(),
      getClasses(),
      getAcademicYears(),
    ]);
    setAssignments(a);
    setSubjects(s);
    setClasses(c);
    setAcademicYears(ay);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const myAssignments = assignments.filter(a => {
    if (selectedClass && a.class_id !== selectedClass) return false;
    return true;
  });

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/25">
            <BookMarked size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Mata Pelajaran Saya</h1>
            <p className="text-sm text-gray-500">Mata pelajaran yang Anda ampu beserta jadwal mengajar</p>
          </div>
        </div>
        <div className="flex gap-2">
          <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500">
            <option value="">Semua Kelas</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.nama_kelas}</option>)}
          </select>
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            <Button variant={viewMode === 'grid' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('grid')} icon={<Grid size={16} />} />
            <Button variant={viewMode === 'list' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('list')} icon={<List size={16} />} />
          </div>
        </div>
      </div>

      {viewMode === 'list' && (
        <DataTable
          data={myAssignments}
          columns={[
            { key: 'subject_name', header: 'Mata Pelajaran', accessor: row => <span className="font-medium">{row.subject_name}</span>, width: '200px' },
            { key: 'class_name', header: 'Kelas', width: '120px' },
            { key: 'academic_year_name', header: 'Tahun Ajaran', width: '140px' },
            { key: 'semester', header: 'Semester', width: '100px', align: 'center', cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', row.semester === 'ganjil' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700')}>{row.semester === 'ganjil' ? 'Ganjil' : 'Genap'}</span> },
            { key: 'schedule', header: 'Jadwal', cell: row => (
              <div className="space-y-1 max-w-xs">
                {(row.schedule || []).slice(0, 3).map((s, i) => (
                  <div key={i} className="text-xs text-gray-600 flex items-center gap-1">
                    <span className="w-10 text-gray-400">{['Sen','Sel','Rab','Kam','Jum','Sab'][s.day - 1]}</span>
                    <span className="font-mono">{s.start_time}-{s.end_time}</span>
                    {s.room && <span className="text-blue-600">📍{s.room}</span>}
                  </div>
                ))}
                {(row.schedule || []).length > 3 && <span className="text-xs text-gray-400">+{(row.schedule || []).length - 3} lagi...</span>}
              </div>
            ) },
          ]}
          keyAccessor={d => d.id}
          searchKey="subject_name"
          searchPlaceholder="Cari mapel atau kelas..."
          showSearch
          showFilters
          filterOptions={{
            academic_year_id: academicYears.map(a => ({ value: a.id, label: a.name })),
            semester: [{ value: 'ganjil', label: 'Ganjil' }, { value: 'genap', label: 'Genap' }],
          }}
          emptyMessage="Belum ada mata pelajaran yang diampu"
          emptyDescription="Admin akan menugaskan mata pelajaran ke Anda"
          className="premium-card"
        />
      )}

      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s' }}>
          {myAssignments.map((a, i) => (
            <div key={a.id} className="premium-card group hover:shadow-md transition-all duration-300 hover:-translate-y-1">
              <div className="premium-card-header flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">{a.subject_name}</h3>
                <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', a.semester === 'ganjil' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700')}>{a.semester === 'ganjil' ? 'Ganjil' : 'Genap'}</span>
              </div>
              <div className="premium-card-body space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users size={14} className="text-gray-400" />
                  <span>{a.class_name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar size={14} className="text-gray-400" />
                  <span>{a.academic_year_name}</span>
                </div>
                {(a.schedule || []).length > 0 && (
                  <div className="border-t pt-2 space-y-1">
                    <p className="text-xs font-medium text-gray-500">Jadwal Mingguan:</p>
                    {(a.schedule || []).slice(0, 4).map((s, idx) => (
                      <div key={idx} className="text-xs text-gray-600 flex items-center gap-1">
                        <span className="w-10 text-gray-400">{['Sen','Sel','Rab','Kam','Jum','Sab'][s.day - 1]}</span>
                        <span className="font-mono">{s.start_time}-{s.end_time}</span>
                        {s.room && <span className="text-blue-600">📍{s.room}</span>}
                      </div>
                    ))}
                    {(a.schedule || []).length > 4 && <p className="text-xs text-gray-400">+{(a.schedule || []).length - 4} jadwal lain...</p>}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}