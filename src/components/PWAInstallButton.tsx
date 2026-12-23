import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'footer';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const isFooter = variant === 'footer';

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  // In header, only show automatically when native prompt is ready or on iOS to preserve clean minimal header
  if (!isFooter && !isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      <button
        onClick={handleClick}
        className={
          isFooter
            ? 'inline-flex items-center gap-1.5 text-xs font-medium text-[#8c661c] hover:text-[#1c1a17] cursor-pointer whitespace-nowrap'
            : 'hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#8c661c] text-[#8c661c] hover:bg-[#f5efe2] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="w-3.5 h-3.5" />
        Install App
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm bg-[#faf8f4] border border-[#e4ddd0] p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-5 h-5 text-[#8c661c]" />
                <h3 className="font-display text-2xl font-semibold text-[#1c1a17]">
                  Install Lira Gold App
                </h3>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="text-[#5c564b] hover:text-[#1c1a17] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-xs text-[#5c564b] space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  Safari browser me neeche <strong className="text-[#1c1a17]">Share</strong> icon par tap karein.
                </li>
                <li>
                  Scroll karke <strong className="text-[#1c1a17]">Add to Home Screen</strong> chunein.
                </li>
                <li>
                  Top-right me <strong className="text-[#1c1a17]">Add</strong> tap karein — Lira Gold app icon screen par aa jayega.
                </li>
              </ol>
            ) : (
              <ol className="text-xs text-[#5c564b] space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  Chrome / Edge browser ke top-right <strong className="text-[#1c1a17]">Menu (⋮)</strong> par tap karein.
                </li>
                <li>
                  <strong className="text-[#1c1a17]">Install app</strong> ya <strong className="text-[#1c1a17]">Add to Home screen</strong> select karein.
                </li>
                <li>
                  Confirm karte hi Lira Gold bina browser bar ke mobile app ki tarah open hoga.
                </li>
              </ol>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 bg-[#1c1a17] text-white text-xs font-medium hover:bg-[#35312b] cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-5 left-5 z-50 bg-[#1c1a17] border border-[#8c661c] text-[#faf8f4] text-xs px-4 py-2 shadow-lg"
    >
      Offline mode — cached pages available. Reconnect to sync live orders.
    </div>
  );
}
