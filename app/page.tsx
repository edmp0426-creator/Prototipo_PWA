'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import CountdownNotification from '@/components/CountdownNotification';

const Map = dynamic(() => import('@/components/Map'), { ssr: false, loading: () => <div className="grid h-[70vh] place-items-center">Cargando mapa…</div> });

export default function Home() {
  useEffect(() => { navigator.serviceWorker?.register('/sw.js'); }, []);
  return <main className="mx-auto max-w-5xl p-4"><header className="mb-4"><h1 className="text-2xl font-bold text-teal-800">Geo PWA</h1><p className="text-slate-600">Puntos compartidos en tiempo real.</p></header><CountdownNotification /><Map /></main>;
}
