'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ManageBatchesRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace('/dashboard/admin/academic-config'); }, [router]);
  return null;
}
