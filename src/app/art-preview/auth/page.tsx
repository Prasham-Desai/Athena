'use client';

// Temporary: marks the headless screenshot profile as signed in so real pages
// can be reviewed. Development only; removed before hand-off.
import { useEffect, useState } from 'react';

export default function Page() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    window.localStorage.setItem('athena_auth', 'true');
    window.localStorage.setItem('athena-tutorial-seen', 'true');
    const year = new URLSearchParams(window.location.search).get('year');
    if (year) window.localStorage.setItem('athena_active_year_id', year);
    const id = window.setTimeout(() => setDone(true), 0);
    return () => window.clearTimeout(id);
  }, []);
  return <main style={{ padding: 40 }}>{done ? 'Screenshot profile is signed in.' : 'Signing in…'}</main>;
}
