import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4 text-blue-700" aria-hidden="true" />
        <span>{compact ? 'Installer' : "Installer l'app"}</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
      >
        <Smartphone className="h-4 w-4 text-blue-700" aria-hidden="true" />
        <span>{compact ? 'Installer' : isIOS ? 'Installer sur iPhone' : 'Installer mobile'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4">
              <h3 id="pwa-guide-title" className="text-lg font-bold text-slate-900">
                Installer Examen d'État RDC
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fermer"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Ajoutez l'application sur votre écran d'accueil pour réviser plus vite et utiliser le mode hors ligne sans navigateur :
            </p>
            <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              {isIOS ? (
                <>
                  <p className="flex items-start gap-2">
                    <span className="font-mono font-semibold text-blue-700">1.</span>
                    <span>
                      Appuyez sur le bouton <strong className="inline-flex items-center gap-1">Partager <Share className="h-3.5 w-3.5" /></strong> en bas de Safari.
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <span className="font-mono font-semibold text-blue-700">2.</span>
                    <span>
                      Faites défiler et choisissez <strong>Sur l'écran d'accueil</strong>, puis appuyez sur <strong>Ajouter</strong>.
                    </span>
                  </p>
                </>
              ) : (
                <>
                  <p className="flex items-start gap-2">
                    <span className="font-mono font-semibold text-blue-700">1.</span>
                    <span>
                      Ouvrez le menu de votre navigateur Android (Chrome, Edge ou Opera) en haut à droite.
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <span className="font-mono font-semibold text-blue-700">2.</span>
                    <span>
                      Appuyez sur <strong>Installer l'application</strong> ou <strong>Ajouter à l'écran d'accueil</strong>.
                    </span>
                  </p>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
};
