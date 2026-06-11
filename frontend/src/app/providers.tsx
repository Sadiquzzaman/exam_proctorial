'use client';

import { useEffect } from 'react';
import { initScreenShareMonitor } from '../services/screenShareMonitor';

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    initScreenShareMonitor();
  }, []);

  return children;
}
