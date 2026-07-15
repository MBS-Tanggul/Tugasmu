'use client';

import { useEffect, useState } from 'react';
import { DataTable, createColumnHelper } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { Calendar, Clock, Users, Search, Filter, Grid, List, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';

const DAYS = [
  { value: 1, label: 'Senin', short: 'Sen' },
  { value: 2, label: 'Selasa', short: 'Sel' },
  { value: 3, label: 'Rabu', short: 'Rab' },
  { value: 4, label: 'Kamis', short: 'Kam' },
  { value: 5, label: 'Jumat', short: 'Jum' },
  { value: 6, label: 'Sabtu', short: 'Sab' },
];

export default function TeacherSchedulePage() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    const mockData = [
      { id: '1', subject_name: 'Matematika', class_name: 'X-A', academic_year_name: '2024/2025', semester: 'ganjil', schedule: [{ day: 1, start_time: '07:00', end_time: '08:30', room: 'R-101' }, { day: 3, start_time: '07:00', end_time: '08:30', room: 'R-101' }, { day: 5, start_time: '09:00', end_time: '10:30', room: 'R-102' }] },
      { id: '2', subject_name: 'Fisika', class_name: 'XI-A', academic_year_name: '2024/2025', semester: 'ganjil', schedule: [{ day: 2, start_time: '07:00', end_time: '08:30', room: 'Lab-Fisika' }, { day: 4, start_time: '10:30', end_time: '12:00', room: 'Lab-Fisika' }] },
      { id: '3', subject_name: 'Kimia', class_name: 'XI-B', academic_year_name: '2024/2025', semester: 'ganjil', schedule: [{ day: 1, start_time: '10:30', end_time: '12:00', room: 'Lab-Kimia' }, { day: 3, start_time: '09:00', end_time: '10:30', room: 'Lab-Kimia' }] },
    ];
    setAssignments(mockData);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) requestAnimationFrame(() => setMounted(true));
  }, [loading]);

  const scheduleGrid = DAYS.map(day => {
    const items = assignments.flatMap(a =>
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
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Jadwal Mengajar Saya</h1>
            <p className="text-sm text-gray-500">Lihat jadwal mengajar per hari dan jam pelajaran</p>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            <button onClick={() => setViewMode('grid')} className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${viewMode === 'grid' ? 'bg-white text-indigo-600 shadow' : 'text-gray-600 hover:text-gray-900'}`}>Tampilan Grid</button>
            <button onClick={() => setViewMode('list')} className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${viewMode === 'list' ? 'bg-white text-indigo-600 shadow' : 'text-gray-600 hover:text-gray-900'}`}>Daftar</button>
          </div>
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
                            className="mb-1 px-2 py-1.5 rounded bg-indigo-50 border border-indigo-200 text-xs hover:shadow-md transition-shadow"
                          >
                            <div className="font-medium text-indigo-800 truncate">{item.assignment.subject_name}</div>
                            <div className="text-indigo-600 truncate">{item.assignment.class_name}</div>
                            <div className="text-[10px] text-indigo-500 font-mono">{item.start_time} - {item.end_time}</div>
                            {item.room && <div className="text-[10px] text-indigo-400">📍 {item.room}</div>}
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
          data={assignments}
          columns={[
            { key: 'subject_name', header: 'Mata Pelajaran', accessor: row => <span className="font-medium">{row.subject_name}</span>, width: '180px' },
            { key: 'class_name', header: 'Kelas', width: '100px', align: 'center' },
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
          searchPlaceholder="Cari mapel atau kelas..."
          showSearch
          showFilters={false}
          emptyMessage="Belum ada jadwal mengajar"
          emptyDescription="Admin akan menugaskan jadwal mengajar ke Anda"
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