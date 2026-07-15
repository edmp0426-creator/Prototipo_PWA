'use client';

import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { useRef, useState } from 'react';

const INITIAL_SECONDS = 5;

async function requestNotificationPermission() {
  if (Capacitor.isNativePlatform()) {
    const result = await LocalNotifications.requestPermissions();
    if (result.display !== 'granted') throw new Error('Permiso de notificaciones no concedido.');
    return;
  }
  if (!('Notification' in window)) throw new Error('Este navegador no admite notificaciones.');
  const result = await Notification.requestPermission();
  if (result !== 'granted') throw new Error('Permiso de notificaciones no concedido.');
}

async function sendNotification() {
  if (Capacitor.isNativePlatform()) {
    await LocalNotifications.schedule({ notifications: [{ id: Math.floor(Date.now() / 1000), title: 'Geo PWA', body: 'Notificación exitosa' }] });
    return;
  }
  new Notification('Geo PWA', { body: 'Notificación exitosa' });
}

export default function CountdownNotification() {
  const [seconds, setSeconds] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const running = useRef(false);

  async function startCountdown() {
    if (running.current) return;
    try {
      await requestNotificationPermission();
      running.current = true;
      setMessage('');
      let remaining = INITIAL_SECONDS;
      setSeconds(remaining);
      const timer = window.setInterval(async () => {
        remaining -= 1;
        setSeconds(remaining);
        if (remaining === 0) {
          window.clearInterval(timer);
          try { await sendNotification(); setMessage('Notificacion enviada.'); }
          catch { setMessage('No fue posible enviar la notificacion.'); }
          finally { running.current = false; setSeconds(null); }
        }
      }, 1000);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No fue posible iniciar la cuenta regresiva.');
    }
  }

  return <section className="mb-4 rounded-xl bg-white p-4 shadow-sm"><h2 className="font-semibold text-slate-800">Notificacion de prueba</h2><p className="mt-1 text-sm text-slate-600">Al terminar la cuenta regresiva recibiras una notificacion.</p><button type="button" onClick={startCountdown} disabled={seconds !== null} className="mt-3 rounded-lg bg-teal-700 px-4 py-2 font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-400">{seconds === null ? 'Iniciar cuenta regresiva' : `Enviando en ${seconds}s`}</button>{message && <p className="mt-2 text-sm text-slate-600" role="status">{message}</p>}</section>;
}
