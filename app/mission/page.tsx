'use client';
import { Suspense } from 'react';
import MissionInner from '@/components/MissionInner';

export default function MissionPage() {
  return (
    <main className="min-h-screen">
      <Suspense>
        <MissionInner />
      </Suspense>
    </main>
  );
}
