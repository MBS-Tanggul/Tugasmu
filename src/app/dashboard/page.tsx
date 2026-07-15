'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentProfile } from '@/lib/api';
import { supabase } from '@/lib/supabase';

export default function DashboardPage() {
  const router = useRouter();
  const [msg, setMsg] = useState('Memuat...');

  useEffect(() => {
    async function run() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        const cookie = document.cookie.split(';').find(c => c.trim().startsWith('student_token='));
        if (cookie) {
          router.replace('/dashboard/student');
          return;
        }
        router.replace('/login');
        return;
      }

      const metaRole = (user.user_metadata?.role as string) || '';

      if (metaRole === 'admin') {
        router.replace('/dashboard/admin');
      } else if (metaRole === 'guru') {
        router.replace('/dashboard/teacher');
      } else {
        try {
          const profile: any = await getCurrentProfile();
          if (profile?.role === 'admin') {
            router.replace('/dashboard/admin');
          } else if (profile?.role === 'guru') {
            router.replace('/dashboard/teacher');
          } else {
            router.replace('/dashboard/teacher');
          }
        } catch {
          router.replace('/dashboard/teacher');
        }
      }
    }
    run();
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-blue-200 rounded-full animate-spin border-t-blue-600 mx-auto" />
        </div>
        <p className="mt-4 text-sm text-gray-500 font-medium">{msg}</p>
      </div>
    </div>
  );
}
