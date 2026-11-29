'use client'; // Error components must be Client Components

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, RefreshCw } from '@/components/ui/icons';
import { OwlArt } from '@/components/brand/art';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-12 text-center">
      <OwlArt className="w-36" />
      <p className="eyebrow mt-6 text-berry-ink">Something slipped</p>
      <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">Something went wrong!</h2>
      <p className="mt-3 max-w-md text-base text-ink-soft">
        An unexpected error occurred while loading this page.
      </p>
      <div className="mt-8 flex w-full max-w-sm flex-col gap-2.5 sm:w-auto sm:max-w-none sm:flex-row">
        <button type="button" onClick={() => reset()} className="btn btn-primary">
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
        <Link href="/dashboard" className="btn btn-outline">
          Go to Dashboard
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
