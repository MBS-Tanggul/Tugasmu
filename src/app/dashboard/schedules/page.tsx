'use client';

import { useEffect, useState } from 'react';
import { getSubjectAssignments, getClasses, getProfiles, getAcademicYears } from '@/lib/api';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import type { VSubjectAssignment, Class, Profile, AcademicYear } from '@/types/database';
import { Calendar, Clock, Users, Search, Filter, ChevronLeft, ChevronRight, Grid, List, Download, Plus } from 'lucide-react';
import { cn } from '@/lib/cn';

const DAYS = [
  { value: 1, label: 'Senin', short: 'Sen' },
  { value: 2, label: 'Selasa', short: 'Sel' },
  { value: 3, label: 'Rabu', short: 'Rab' },
  { value: 4, label: 'Kamis', short: 'Kam' },
  { value: 5, label: 'Jumat', short: 'Jum' },
  { value: 6, label: 'Sabtu', short: 'Sab' },
];

export default function SchedulesPage() {
  const [assignments, setAssignments] = useState<VSubjectAssignment[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [teachers, setTeachers] = useState<Profile[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedClass, setSelectedClass] = useState<string>('');

  async function load() {
    setLoading(true);
    const [a, c, t, ay] = await Promise.all([
      getSubjectAssignments(),
      getClasses(),
      getProfiles('guru'),
      getAcademicYears(),
    ]);
    setAssignments(a);
    setClasses(c);
    setTeachers(t);
    setAcademicYears(ay);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const filteredAssignments = assignments.filter(a => !selectedClass || a.class_id === selectedClass);

  // Build schedule grid
  const scheduleGrid = DAYS.map(day => {
    const items = filteredAssignments.flatMap(a => 
      (a.schedule || []).filter(s => s.day === day.value).map(s => ({ ...s, assignment: a }))
    ).sort((a, b) => a.start_time.localeCompare(b.start_time));
    return { day, items };
  });

  if (loading) return <DataTable data={[]} columns={[]} keyAccessor={d => d.id} loading skeletonRows={5} />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Calendar size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Jadwal Pelajaran</h1>
            <p className="text-sm text-gray-500">Lihat dan kelola jadwal mengajar per kelas dan guru</p>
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
          <Button variant="outline" icon={<Download size={16} />} size="sm">Export</Button>
        </div>
      </div>

      {viewMode === 'grid' && (
        <div className="overflow-x-auto" style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(10px)', transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s' }}>
          <table className="w-full min-w-[900px]">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="w-32 px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                  <div className="flex items-center gap-2"><Clock size={14} className="text-gray-400" /> Jam</div>
                </th>
                {DAYS.map(day => (
                  <th key={day.value} className="px-3 py-2 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200 border-l border-gray-100 min-w-[180px]">{day.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {generateTimeSlots().map((slot, slotIndex) => (
                <tr key={slot}>
                  <td className="w-32 px-3 py-1.5 text-xs text-gray-600 font-mono border-b border-gray-100 border-r border-gray-100 bg-gray-50/50 sticky left-0">{slot}</td>
                  {DAYS.map(day => (
                    <td key={day.value} className="px-1 py-1.5 border-b border-gray-100 border-l border-gray-100 min-h-[80px] align-top">
                      {scheduleGrid.find(d => d.day.value === day.value)?.items
                        .filter(item => timeOverlaps(item.start_time, item.end_time, slot))
                        .map((item, idx) => (
                          <div
                            key={`${item.assignment.id}-${idx}`}
                            className="mb-1 px-2 py-1.5 rounded bg-blue-50 border border-blue-200 text-xs hover:shadow-md transition-shadow cursor-default"
                          >
                            <div className="font-medium text-blue-800 truncate">{item.assignment.subject_name}</div>
                            <div className="text-blue-600 truncate">{item.assignment.teacher_name}</div>
                            <div className="text-[10px] text-blue-500 font-mono">{item.start_time} - {item.end_time}</div>
                            {item.room && <div className="text-[10px] text-blue-400">📍 {item.room}</div>}
                          </div>
                        ))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewMode === 'list' && (
        <DataTable
          data={filteredAssignments}
          columns={[
            { key: 'subject_name', header: 'Mata Pelajaran', accessor: row => <span className="font-medium">{row.subject_name}</span>, width: '180px' },
            { key: 'teacher_name', header: 'Guru', width: '160px' },
            { key: 'class_name', header: 'Kelas', width: '120px' },
            { key: 'academic_year_name', header: 'Tahun Ajaran', width: '140px' },
            { key: 'semester', header: 'Semester', width: '100px', align: 'center', cell: row => <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', row.semester === 'ganjil' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700')}>{row.semester === 'ganjil' ? 'Ganjil' : 'Genap'}</span> },
            { key: 'schedule', header: 'Jadwal', cell: row => (
              <div className="space-y-1 max-w-xs">
                {(row.schedule || []).slice(0, 3).map((s, i) => (
                  <div key={i} className="text-xs text-gray-600 flex items-center gap-1">
                    <span className="w-10 text-gray-400">{DAYS.find(d => d.value === s.day)?.short}</span>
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
          searchPlaceholder="Cari mapel, guru, atau kelas..."
          showSearch
          showFilters
          filterOptions={{
            academic_year_id: academicYears.map(a => ({ value: a.id, label: a.name })),
            semester: [{ value: 'ganjil', label: 'Ganjil' }, { value: 'genap', label: 'Genap' }],
          }}
          emptyMessage="Belum ada jadwal"
          emptyDescription="Tambahkan penugasan guru dengan jadwal mengajar"
          className="premium-card"
        />
      )}
    </div>
  );
}

function generateTimeSlots(): string[] {
  const slots: string[] = [];
  const start = 7 * 60;
  const end = 16 * 60;
  const interval = 45;
  for (let m = start; m < end; m += interval) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    const endM = m + interval;
    const endH = Math.floor(endM / 60);
    const endMin = endM % 60;
    slots.push(`${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')} - ${String(endH).padStart(2, '0')}:${String(endMin).padStart(2, '0')}`);
  }
  return slots;
}

function timeOverlaps(start: string, end: string, slot: string): boolean {
  const [slotStart, slotEnd] = slot.split(' - ');
  return start < slotEnd && end > slotStart;
}