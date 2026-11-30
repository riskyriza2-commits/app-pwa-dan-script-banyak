import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface DrawerModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
  tone?: 'default' | 'sage';
  headerStyle?: 'sage-pill' | 'white-pill' | 'white-bar';
}

export const DrawerModal: React.FC<DrawerModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'md:max-w-xl',
  tone = 'sage',
  headerStyle = 'sage-pill',
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const surfaceClass =
    tone === 'sage'
      ? 'bg-[#b4deb1] dark:bg-[#132518] text-[#102916] dark:text-[#e8f3ec] border-[#4b7d48] dark:border-[#294730]'
      : 'bg-white dark:bg-[#15211a] text-[#12261a] dark:text-[#e8f3ec] border-[#e1e9e3] dark:border-[#243329]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/55 backdrop-blur-xs p-0 md:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidthClass} ${surfaceClass} rounded-t-3xl md:rounded-3xl shadow-2xl border-t md:border max-h-[92vh] flex flex-col overflow-hidden transition-transform duration-200`}
      >
        {/* Soft green top bar */}
        <div className="h-3 bg-[#4c8c5c] dark:bg-[#235c33] w-full shrink-0" />

        {headerStyle === 'white-bar' ? (
          <div className="bg-white dark:bg-[#192b1f] border-b border-[#d9e7d8] dark:border-[#243829] px-5 py-3 flex items-center justify-between gap-3 shrink-0">
            <div className="w-9 shrink-0" aria-hidden="true" />
            <h2 className="font-serif-ui text-lg md:text-xl font-medium text-[#102916] dark:text-white text-center truncate">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full bg-[#eef4ee] dark:bg-[#1e3524] text-[#102916] dark:text-white hover:opacity-80 transition-opacity shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-2.5 shrink-0">
            <div className="min-w-0 flex-1">
              <div
                className={
                  headerStyle === 'white-pill'
                    ? 'inline-flex items-center rounded-full bg-white dark:bg-[#1c3323] border-2 border-[#0f5023] dark:border-[#539e5d] px-5 py-1 shadow-2xs'
                    : 'inline-flex items-center rounded-full bg-[#699665] dark:bg-[#234729] px-5 py-1.5 shadow-2xs'
                }
              >
                <h2
                  className={`font-serif-ui text-sm md:text-base font-semibold tracking-tight truncate ${
                    headerStyle === 'white-pill'
                      ? 'text-[#0c2612] dark:text-white'
                      : 'text-[#0d2210] dark:text-white'
                  }`}
                >
                  {title}
                </h2>
              </div>
              {subtitle && (
                <p className="font-serif-ui text-xs text-[#193b1e] dark:text-[#a8c7af] mt-2 px-1 leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full bg-white/85 dark:bg-[#1e3524] border border-[#0f5023]/30 text-[#102916] dark:text-white hover:opacity-80 transition-opacity shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="px-5 pb-6 pt-1 pb-safe overflow-y-auto flex-1">
          {children}
        </div>
      </div>
    </div>
  );
};

