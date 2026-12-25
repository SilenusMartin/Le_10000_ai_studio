import {Download} from 'lucide-react';
import {useEffect, useState} from 'react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowIOSGuide(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showIOSGuide]);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-1.5 rounded-full bg-[#1976d2] px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-[#1565c0] active:bg-[#0d47a1] transition-colors cursor-pointer"
        title="Installer l'application hors ligne"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Installer</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#1976d2] bg-white px-3.5 py-1.5 text-sm font-medium text-[#1976d2] hover:bg-blue-50 active:bg-blue-100 transition-colors cursor-pointer"
          title="Installer sur iPhone ou iPad"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Installer</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setShowIOSGuide(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-dialog-title"
          >
            <div
              className="w-full max-w-[340px] rounded-[28px] bg-[#ece6f0] p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2
                id="ios-install-dialog-title"
                className="text-[20px] font-medium text-[#1d1b20]"
              >
                Installer sur iPhone / iPad
              </h2>
              <ol className="mt-3 space-y-2 text-sm text-[#49454f] list-decimal list-inside">
                <li>
                  Touchez le bouton <strong>Partager</strong> dans la barre
                  d&apos;outils de Safari.
                </li>
                <li>
                  Faites défiler et touchez{' '}
                  <strong>Sur l&apos;écran d&apos;accueil</strong>.
                </li>
                <li>
                  Confirmez avec <strong>Ajouter</strong> pour l&apos;ouvrir
                  hors ligne.
                </li>
              </ol>
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="rounded-full bg-[#fef7ff] px-5 py-2 text-sm font-medium text-[#1976d2] shadow-sm hover:bg-blue-50 active:bg-blue-100 cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
