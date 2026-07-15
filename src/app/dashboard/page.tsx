'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentProfile } from '@/lib/api';
import type { StaffRole } from '@/types/database';
import type { Profile } from '@/types/database';

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentProfile().then((profile: Profile | null) => {
      if (profile?.role === 'admin') {
        router.replace('/dashboard/admin');
      } else if (profile?.role === 'guru') {
        router.replace('/dashboard/teacher');
      } else {
        // Cek apakah student login via session
        setLoading(false);
      }
    });
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return null;
}
