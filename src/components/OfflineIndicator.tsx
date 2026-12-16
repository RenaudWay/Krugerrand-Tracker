import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-14 left-4 z-50 flex items-center space-x-2 rounded-xl bg-amber-500/95 text-slate-950 font-semibold px-3.5 py-2 text-xs shadow-xl backdrop-blur-md border border-amber-400">
      <WifiOff className="w-4 h-4 animate-bounce" />
      <span>Offline Mode — Displaying cached Krugerrand valuations</span>
    </div>
  );
};
