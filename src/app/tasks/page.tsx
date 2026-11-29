'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function TasksRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/planner#tasks');
  }, [router]);

  return (
    <div role="status" className="flex min-h-[50vh] items-center justify-center">
      <p className="flex items-center gap-2.5 text-sm font-semibold text-ink-soft">
        <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-line-strong border-t-rose" />
        Redirecting to Daily Planner…
      </p>
    </div>
  );
}
