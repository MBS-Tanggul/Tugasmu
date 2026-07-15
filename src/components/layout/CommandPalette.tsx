'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/cn';
import {
  Search, LayoutDashboard, BookOpen, CheckSquare, Users,
  GraduationCap, BookMarked, Settings, ArrowRight, X,
  FileText, Home, LogOut
} from 'lucide-react';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface CommandItem {
  label: string;
  href: string;
  icon: any;
  category: string;
  shortcut?: string;
}

const allCommands: CommandItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, category: 'Navigasi', shortcut: 'G D' },
  { label: 'Tugas', href: '/assignments', icon: FileText, category: 'Navigasi', shortcut: 'G T' },
  { label: 'Pengumpulan', href: '/submissions', icon: CheckSquare, category: 'Navigasi' },
  { label: 'Kelas', href: '/classes', icon: GraduationCap, category: 'Navigasi' },
  { label: 'Mata Pelajaran', href: '/subjects', icon: BookMarked, category: 'Navigasi' },
  { label: 'Staff / Guru', href: '/users', icon: Users, category: 'Navigasi' },
  { label: 'Siswa', href: '/students', icon: Users, category: 'Navigasi' },
  { label: 'Buat Tugas Baru', href: '/assignments/new', icon: BookOpen, category: 'Aksi' },
  { label: 'Dashboard Admin', href: '/dashboard/admin', icon: LayoutDashboard, category: 'Dashboard' },
  { label: 'Dashboard Guru', href: '/dashboard/teacher', icon: LayoutDashboard, category: 'Dashboard' },
  { label: 'Dashboard Siswa', href: '/dashboard/student', icon: LayoutDashboard, category: 'Dashboard' },
  { label: 'Beranda', href: '/', icon: Home, category: 'Lainnya' },
];

export default function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = query
    ? allCommands.filter(
        (cmd) =>
          cmd.label.toLowerCase().includes(query.toLowerCase()) ||
          cmd.category.toLowerCase().includes(query.toLowerCase())
      )
    : allCommands;

  const grouped = filtered.reduce((acc, cmd) => {
    if (!acc[cmd.category]) acc[cmd.category] = [];
    acc[cmd.category].push(cmd);
    return acc;
  }, {} as Record<string, CommandItem[]>);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = useCallback(
    (href: string) => {
      onClose();
      router.push(href);
    },
    [onClose, router]
  );

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const cmd = filtered[selectedIndex];
        if (cmd) handleSelect(cmd.href);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, filtered, selectedIndex, handleSelect, onClose]);

  useEffect(() => {
    if (listRef.current) {
      const selected = listRef.current.querySelector('[data-selected="true"]');
      if (selected) {
        selected.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  if (!open) return null;

  let flatIndex = -1;

  return (
    <div className="fixed inset-0 z-[100]">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Palette */}
      <div className="absolute top-[15%] left-1/2 -translate-x-1/2 w-full max-w-[560px] mx-4">
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-in slide-in-from-top-4 fade-in duration-200">
          {/* Search input */}
          <div className="flex items-center gap-3 px-5 border-b border-gray-100">
            <Search size={18} className="text-gray-400 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari halaman, aksi, atau menu..."
              className="flex-1 h-14 text-sm text-gray-900 placeholder:text-gray-400 bg-transparent outline-none"
            />
            <kbd className="px-2 py-1 text-[10px] font-medium text-gray-400 bg-gray-100 rounded-lg">
              ESC
            </kbd>
          </div>

          {/* Results */}
          <div ref={listRef} className="max-h-[360px] overflow-y-auto py-2">
            {filtered.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className="text-sm text-gray-500">Tidak ditemukan hasil untuk "{query}"</p>
              </div>
            ) : (
              Object.entries(grouped).map(([category, items]) => (
                <div key={category}>
                  <p className="px-5 py-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                    {category}
                  </p>
                  {items.map((cmd) => {
                    flatIndex++;
                    const Icon = cmd.icon;
                    const isSelected = flatIndex === selectedIndex;
                    const currentIndex = flatIndex;
                    return (
                      <button
                        key={cmd.href + cmd.label}
                        data-selected={isSelected}
                        onClick={() => handleSelect(cmd.href)}
                        onMouseEnter={() => setSelectedIndex(currentIndex)}
                        className={cn(
                          'flex items-center gap-3 w-full px-5 py-2.5 text-sm transition-colors',
                          isSelected ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
                        )}
                      >
                        <Icon size={16} className={isSelected ? 'text-blue-500' : 'text-gray-400'} />
                        <span className="flex-1 text-left font-medium">{cmd.label}</span>
                        {cmd.shortcut && (
                          <kbd className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                            {cmd.shortcut}
                          </kbd>
                        )}
                        <ArrowRight size={14} className={isSelected ? 'text-blue-400 opacity-100' : 'opacity-0'} />
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-2.5 border-t border-gray-100 flex items-center gap-4 text-[11px] text-gray-400">
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.5 bg-gray-100 rounded text-[10px]">↑↓</kbd> navigasi
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.5 bg-gray-100 rounded text-[10px]">↵</kbd> pilih
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.5 bg-gray-100 rounded text-[10px]">esc</kbd> tutup
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
