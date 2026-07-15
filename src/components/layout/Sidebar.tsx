'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/cn';
import { signOut, getCurrentProfile } from '@/lib/api';
import { ROUTES } from '@/lib/constants';
import type { Profile } from '@/types/database';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard, BookOpen, CheckSquare, Users,
  GraduationCap, BookMarked, LogOut, Menu, X
} from 'lucide-react';

const menuItems: Record<string, { label: string; href: string; icon: any }[]> = {
  admin: [
    { label: 'Dashboard', href: ROUTES.ADMIN_DASHBOARD, icon: LayoutDashboard },
    { label: 'Kelas', href: ROUTES.CLASSES, icon: GraduationCap },
    { label: 'Mata Pelajaran', href: ROUTES.SUBJECTS, icon: BookMarked },
    { label: 'Staff / Guru', href: ROUTES.USERS, icon: Users },
    { label: 'Siswa', href: ROUTES.STUDENTS, icon: Users },
    { label: 'Tugas', href: ROUTES.ASSIGNMENTS, icon: BookOpen },
    { label: 'Pengumpulan', href: ROUTES.SUBMISSIONS, icon: CheckSquare },
  ],
  guru: [
    { label: 'Dashboard', href: ROUTES.TEACHER_DASHBOARD, icon: LayoutDashboard },
    { label: 'Tugas', href: ROUTES.ASSIGNMENTS, icon: BookOpen },
    { label: 'Pengumpulan', href: ROUTES.SUBMISSIONS, icon: CheckSquare },
  ],
};

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    getCurrentProfile().then(setProfile);
  }, []);

  async function handleLogout() {
    await signOut();
    router.push('/login');
  }

  if (!profile) return null;

  const items = menuItems[profile.role] || [];

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setOpen(false)} />
      )}

      <button
        className="fixed top-4 left-4 z-50 lg:hidden p-2 rounded-lg bg-white shadow-md"
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200',
        'lg:translate-x-0 lg:static lg:inset-auto',
        open ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-gray-200">
            <Link href="/dashboard" className="text-2xl font-bold text-blue-600">
              Tugasmu
            </Link>
            <p className="text-sm text-gray-500 mt-1 capitalize">{profile.role}</p>
          </div>

          <div className="px-6 py-4 border-b border-gray-100">
            <p className="font-medium text-gray-900">{profile.nama}</p>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {items.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    active ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  )}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-gray-200">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
