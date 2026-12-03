import React from 'react';
import { WifiOff } from 'lucide-react';

interface OfflineIndicatorProps {
  isOffline: boolean;
  cachedCount: number;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ isOffline, cachedCount }) => {
  if (!isOffline) return null;

  return (
    <div
      role="status"
      className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-900"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <WifiOff className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            Mode hors ligne actif · {cachedCount} matière{cachedCount > 1 ? 's' : ''} disponible
            {cachedCount > 1 ? 's' : ''} sans connexion.
          </span>
        </div>
      </div>
    </div>
  );
};
