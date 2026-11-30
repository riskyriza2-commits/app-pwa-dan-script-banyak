import React, { useState } from 'react';
import {
  Download,
  MonitorSmartphone,
  Share,
  PlusSquare,
  CheckCircle2,
  Copy,
  Check,
  Smartphone,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { DrawerModal } from './DrawerModal';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'secondary' | 'compact';
  showFallback?: boolean;
  onInstalledToast?: (msg: string) => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'primary',
  showFallback = true,
  onInstalledToast,
}) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } =
    usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted && onInstalledToast) {
        onInstalledToast('ECO-TING berhasil dipasang ke layar utama perangkat.');
      }
      return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      if (onInstalledToast) {
        onInstalledToast('Link aplikasi disalin. Buka di Chrome / Safari untuk memasang.');
      }
      setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      if (onInstalledToast) {
        onInstalledToast('Salin URL dari bilah alamat browser lalu buka di Chrome / Safari.');
      }
    }
  };

  if (!isInstallable && !isIOS && !showFallback) {
    return null;
  }

  const buttonClasses =
    variant === 'compact'
      ? 'inline-flex items-center gap-2 rounded-full border border-[#dce6dc] dark:border-[#243329] bg-white dark:bg-[#15211a] px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#3c7d4d] dark:text-[#7ecb94] hover:bg-[#f3f7f4] dark:hover:bg-[#1c2b22] transition-colors whitespace-nowrap shrink-0'
      : variant === 'secondary'
        ? 'inline-flex items-center justify-center gap-2 rounded-full border border-[#4c8c5c]/35 dark:border-[#4c8c5c]/50 bg-[#edf5ef] dark:bg-[#163322] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-[#3c7d4d] dark:text-[#7ecb94] hover:bg-[#dfeee3] dark:hover:bg-[#1c402b] transition-colors whitespace-nowrap shrink-0'
        : 'inline-flex items-center justify-center gap-2 rounded-full bg-[#4c8c5c] hover:bg-[#3d764b] text-white px-4 py-2.5 min-h-[44px] text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0';

  const label = isIOS ? 'Install di iPhone' : 'Install Aplikasi';

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClasses}>
        <Download className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </button>

      <DrawerModal
        open={showGuide}
        onClose={() => setShowGuide(false)}
        title={isIOS ? 'Pasang di iPhone / iPad' : 'Pasang Aplikasi ECO-TING'}
        subtitle="Pasang sebagai aplikasi penuh (tanpa bilah alamat browser)."
        maxWidthClass="md:max-w-md"
      >
        <div className="space-y-3.5 text-sm">
          {isInIframe && (
            <div className="rounded-2xl border border-[#4c8c5c]/30 bg-[#edf5ef] dark:bg-[#163322] p-3.5 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <Smartphone className="w-4 h-4 text-[#3c7d4d] dark:text-[#7ecb94] shrink-0 mt-0.5" />
                <p className="text-xs text-[#22452b] dark:text-[#cfe8d6] leading-relaxed">
                  Anda sedang membuka mode pratinjau tersemat. Untuk memasang sebagai aplikasi penuh berikon di layar utama, buka link aplikasi ini langsung di{' '}
                  <strong>Chrome</strong> (Android/PC) atau <strong>Safari</strong> (iPhone).
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="w-full min-h-[40px] rounded-full bg-[#4c8c5c] hover:bg-[#3d764b] text-white text-xs font-semibold px-4 flex items-center justify-center gap-2 transition-colors"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Link Aplikasi Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Salin Link Aplikasi</span>
                  </>
                )}
              </button>
            </div>
          )}

          {isIOS ? (
            <div className="rounded-2xl border border-[#dce6dc] dark:border-[#243329] bg-[#f4f9f4] dark:bg-[#0c1510] p-4 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#4c8c5c]/15 text-[#3c7d4d] dark:text-[#7ecb94] flex items-center justify-center shrink-0">
                  <Share className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold">1. Ketuk tombol Bagikan (Share)</p>
                  <p className="text-xs text-[#5f7367] dark:text-[#93a89b] mt-0.5">
                    Pilih ikon kotak dengan panah ke atas di bilah bawah Safari.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#4c8c5c]/15 text-[#3c7d4d] dark:text-[#7ecb94] flex items-center justify-center shrink-0">
                  <PlusSquare className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold">2. Pilih Tambah ke Layar Utama</p>
                  <p className="text-xs text-[#5f7367] dark:text-[#93a89b] mt-0.5">
                    Gulir ke bawah lalu ketuk &ldquo;Add to Home Screen&rdquo; / &ldquo;Tambah ke Layar Utama&rdquo;, lalu ketuk Tambah.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#dce6dc] dark:border-[#243329] bg-[#f4f9f4] dark:bg-[#0c1510] p-4 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#4c8c5c]/15 text-[#3c7d4d] dark:text-[#7ecb94] flex items-center justify-center shrink-0">
                  <MonitorSmartphone className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold">Pasang di Android / PC (Chrome &amp; Edge)</p>
                  <p className="text-xs text-[#5f7367] dark:text-[#93a89b] mt-1 leading-relaxed">
                    Setelah membuka link di tab penuh Chrome/Edge, ketuk menu{' '}
                    <strong>⋮ → Tambahkan ke layar utama → Instal</strong> (di HP) atau klik ikon{' '}
                    <strong>Install</strong> di ujung kanan bilah alamat (di PC).
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 pt-2 border-t border-[#dce6dc] dark:border-[#243329]">
                <div className="w-8 h-8 rounded-xl bg-[#4c8c5c]/15 text-[#3c7d4d] dark:text-[#7ecb94] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold">Ingin file installer .APK?</p>
                  <p className="text-xs text-[#5f7367] dark:text-[#93a89b] mt-0.5 leading-relaxed">
                    Jangan mengunduh file .html. Jika butuh file installer Android (.apk), tempel URL live aplikasi (mis. dari Vercel) ke <strong>pwabuilder.com</strong> untuk mengemasnya menjadi paket Android resmi.
                  </p>
                </div>
              </div>
            </div>
          )}

          {!isInIframe && (
            <button
              type="button"
              onClick={handleCopyUrl}
              className="w-full min-h-[42px] rounded-full border border-[#dce6dc] dark:border-[#243329] bg-white dark:bg-[#15211a] hover:border-[#4c8c5c] px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              {copiedUrl ? (
                <>
                  <Check className="w-4 h-4 text-[#4c8c5c]" />
                  <span>Link Aplikasi Disalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#4c8c5c]" />
                  <span>Salin Link Aplikasi</span>
                </>
              )}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowGuide(false)}
          className="mt-4 w-full min-h-[44px] rounded-full bg-[#4c8c5c] hover:bg-[#3d764b] text-white font-semibold text-sm transition-colors"
        >
          Tutup
        </button>
      </DrawerModal>
    </>
  );
};
