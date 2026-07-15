'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard, BookOpen, CheckSquare, Users,
  GraduationCap, BookMarked, PanelLeftClose, PanelLeftOpen,
  ChevronRight, Zap, Calendar, Users as UsersIcon,
  FileText, Settings, Building2, Clock, Award,
  BookUser, UserCheck, Key, Database, ListChecks,
  FolderOpen, BarChart2, AlertCircle, Bell, HelpCircle
} from 'lucide-react';

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

interface NavItem {
  label: string;
  href: string;
  icon: any;
  badge?: string;
  children?: NavItem[];
  expanded?: boolean;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const navGroups: Record<string, NavGroup[]> = {
  admin: [
    {
      title: 'Menu Utama',
      items: [
        { label: 'Dashboard', href: '/dashboard/admin', icon: LayoutDashboard },
      ],
    },
    {
      title: 'Master Data',
      items: [
        { label: 'Tahun Ajaran', href: '/dashboard/academic-years', icon: Calendar },
        { label: 'Tingkat Kelas', href: '/dashboard/grade-levels', icon: Award },
        { label: 'Kelas', href: '/dashboard/classes', icon: GraduationCap },
        { label: 'Mata Pelajaran', href: '/dashboard/subjects', icon: BookMarked },
        { label: 'Penugasan Mapel', href: '/dashboard/subject-assignments', icon: BookUser },
        { label: 'Siswa', href: '/dashboard/students', icon: Users },
        { label: 'Staff / Guru', href: '/dashboard/users', icon: UsersIcon },
      ],
    },
    {
      title: 'Jadwal & Aktivitas',
      items: [
        { label: 'Jadwal Pelajaran', href: '/dashboard/schedules', icon: Clock },
        { label: 'Tugas', href: '/dashboard/assignments', icon: BookOpen },
        { label: 'Pengumpulan', href: '/dashboard/submissions', icon: CheckSquare },
      ],
    },
    {
      title: 'Laporan & Analisis',
      items: [
        { label: 'Rekap Nilai', href: '/dashboard/reports/grades', icon: BarChart2 },
        { label: 'Absensi', href: '/dashboard/reports/attendance', icon: FileText },
        { label: 'Statistik Siswa', href: '/dashboard/reports/students', icon: Users },
      ],
    },
    {
      title: 'Pengaturan',
      items: [
        { label: 'Pengaturan Umum', href: '/dashboard/settings', icon: Settings },
        { label: 'Notifikasi', href: '/dashboard/notifications', icon: Bell },
        { label: 'Bantuan', href: '/dashboard/help', icon: HelpCircle },
      ],
    },
  ],
  guru: [
    {
      title: 'Menu Utama',
      items: [
        { label: 'Dashboard', href: '/dashboard/teacher', icon: LayoutDashboard },
      ],
    },
    {
      title: 'Kelas Saya',
      items: [
        { label: 'Mata Pelajaran', href: '/dashboard/teacher/subjects', icon: BookMarked },
        { label: 'Jadwal Mengajar', href: '/dashboard/teacher/schedule', icon: Clock },
        { label: 'Siswa', href: '/dashboard/teacher/students', icon: Users },
      ],
    },
    {
      title: 'Aktivitas',
      items: [
        { label: 'Buat Tugas', href: '/dashboard/assignments/new', icon: FileText },
        { label: 'Tugas Saya', href: '/dashboard/teacher/assignments', icon: BookOpen },
        { label: 'Penilaian', href: '/dashboard/teacher/grading', icon: CheckSquare },
      ],
    },
    {
      title: 'Akun',
      items: [
        { label: 'Profil', href: '/dashboard/teacher/profile', icon: UserCheck },
        { label: 'Pengaturan', href: '/dashboard/teacher/settings', icon: Settings },
      ],
    },
  ],
};

const roleLabels: Record<string, string> = {
  admin: 'Administrator',
  guru: 'Guru',
};

const roleGradients: Record<string, string> = {
  admin: 'from-violet-500 to-indigo-600',
  guru: 'from-blue-500 to-cyan-500',
};

export default function Sidebar({ collapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const [profile, setProfile] = useState<any>(null);
  const [mounted, setMounted] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    setMounted(true);
    import('@/lib/supabase').then(({ supabase }) => {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) {
          setProfile({
            nama: user.user_metadata?.nama || user.email?.split('@')[0] || 'User',
            role: user.user_metadata?.role || 'guru',
            email: user.email,
          });
        }
      });
    });
  }, []);

  const groups = navGroups[profile?.role] || navGroups.guru;
  const initials = profile?.nama?.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase() || 'U';

  const toggleExpand = (href: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(href)) next.delete(href);
      else next.add(href);
      return next;
    });
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const isGroupActive = (items: NavItem[]) => items.some(item => isActive(item.href) || (item.children?.some(c => isActive(c.href))));

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 bg-white border-r border-gray-100 transition-all duration-300 ease-out',
        'lg:static lg:inset-auto',
        collapsed ? 'w-[72px]' : 'w-[280px]'
      )}
    >
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className={cn(
          'flex items-center h-16 border-b border-gray-100 transition-all duration-300',
          collapsed ? 'justify-center px-2' : 'px-5'
        )}>
          <Link href="/dashboard" className="flex items-center gap-3 min-w-0">
            <div className={cn(
              'flex items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/20 transition-all duration-300',
              collapsed ? 'w-9 h-9' : 'w-9 h-9'
            )}>
              <Zap size={18} className="text-white" />
            </div>
            {!collapsed && (
              <span className="text-lg font-bold text-gray-900 tracking-tight">Tugasmu</span>
            )}
          </Link>
        </div>

        {/* User card */}
        {!collapsed && (
          <div className="px-4 py-4 border-b border-gray-50">
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50/80">
              <div className={cn(
                'w-9 h-9 rounded-xl bg-gradient-to-br flex items-center justify-center text-white text-xs font-bold shadow-md',
                roleGradients[profile?.role] || roleGradients.guru
              )}>
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{profile?.nama || 'Memuat...'}</p>
                <p className="text-[11px] text-gray-500">{roleLabels[profile?.role] || profile?.role}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-3">
          {groups.map((group, gi) => (
            <div key={group.title} className={gi > 0 ? 'mt-6' : ''}>
              {!collapsed && (
                <p className="px-3 mb-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  {group.title}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  const hasChildren = item.children && item.children.length > 0;
                  const expanded = expandedItems.has(item.href);
                  const childrenActive = hasChildren && item.children.some(c => isActive(c.href));

                  if (collapsed) {
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        title={item.label}
                        className={cn(
                          'flex items-center gap-3 rounded-xl text-sm font-medium transition-all duration-200',
                          'justify-center px-2 py-2.5',
                          active || childrenActive
                            ? 'bg-blue-50 text-blue-700 shadow-sm'
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        )}
                      >
                        <Icon size={18} className={active || childrenActive ? 'text-blue-600' : 'text-gray-400'} />
                        {item.badge && (
                          <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-red-500 text-white rounded-full">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  }

                  return (
                    <div key={item.href}>
                      {hasChildren ? (
                        <>
                          <button
                            onClick={() => toggleExpand(item.href)}
                            className={cn(
                              'flex items-center gap-3 w-full rounded-xl text-sm font-medium transition-all duration-200',
                              'px-3 py-2.5',
                              active || childrenActive
                                ? 'bg-blue-50 text-blue-700 shadow-sm'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                            )}
                          >
                            <Icon size={18} className={active || childrenActive ? 'text-blue-600' : 'text-gray-400'} />
                            <span className="flex-1">{item.label}</span>
                            {item.badge && (
                              <span className="px-2 py-0.5 text-[10px] font-bold bg-red-500 text-white rounded-full">
                                {item.badge}
                              </span>
                            )}
                            <ChevronRight
                              size={16}
                              className={cn(
                                'text-gray-400 transition-transform duration-200',
                                expanded && 'rotate-90'
                              )}
                            />
                          </button>
                          {expanded && (
                            <div className="ml-8 mt-1 space-y-0.5 border-l-2 border-gray-100 pl-3 animate-slideDown">
                              {item.children!.map(child => {
                                const childActive = isActive(child.href);
                                const ChildIcon = child.icon;
                                return (
                                  <Link
                                    key={child.href}
                                    href={child.href}
                                    className={cn(
                                      'flex items-center gap-2.5 rounded-lg text-sm font-medium px-2.5 py-2 transition-all duration-200',
                                      childActive
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                    )}
                                  >
                                    <ChildIcon size={16} className={childActive ? 'text-blue-600' : 'text-gray-400'} />
                                    <span>{child.label}</span>
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </>
                      ) : (
                        <Link
                          href={item.href}
                          className={cn(
                            'flex items-center gap-3 rounded-xl text-sm font-medium transition-all duration-200',
                            'px-3 py-2.5',
                            active
                              ? 'bg-blue-50 text-blue-700 shadow-sm'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          )}
                        >
                          <Icon size={18} className={active ? 'text-blue-600' : 'text-gray-400'} />
                          <span>{item.label}</span>
                          {item.badge && (
                            <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-red-500 text-white rounded-full">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Collapse toggle */}
        <div className="p-3 border-t border-gray-100">
          <button
            onClick={onToggle}
            className={cn(
              'flex items-center gap-3 w-full rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-all duration-200',
              collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'
            )}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            {!collapsed && <span>Tutup Sidebar</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}
