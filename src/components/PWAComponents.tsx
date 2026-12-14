import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { UILanguage } from '../types/lexora';

export const PWAInstallButton: React.FC<{ lang: UILanguage; compact?: boolean }> = ({
  lang,
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        onClick={handleInstallClick}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0'
            : 'w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors'
        }
      >
        {compact ? <Download className="w-4 h-4" /> : <Smartphone className="w-5 h-5" />}
        <span>
          {lang === 'fa'
            ? isIOS
              ? 'نصب روی آیفون'
              : 'نصب روی اندروید'
            : isIOS
            ? 'Install on iOS'
            : 'Install Android App'}
        </span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {lang === 'fa' ? 'راهنمای نصب LEXORA روی گوشی' : 'Install LEXORA on Your Phone'}
              </h3>
              <button
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed list-decimal list-inside">
                <li>
                  {lang === 'fa'
                    ? 'در مرورگر Safari، دکمه اشتراک‌گذاری (Share) در پایین صفحه را بزنید.'
                    : 'Tap the Share icon in the Safari toolbar.'}
                </li>
                <li>
                  {lang === 'fa'
                    ? 'گزینه Add to Home Screen را انتخاب کنید.'
                    : 'Scroll down and tap Add to Home Screen.'}
                </li>
                <li>
                  {lang === 'fa'
                    ? 'روی Add بزنید تا آیکون LEXORA روی صفحه اصلی گوشی قرار گیرد.'
                    : 'Tap Add to place LEXORA on your home screen.'}
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed list-decimal list-inside">
                <li>
                  {lang === 'fa'
                    ? 'لینک برنامه را مستقیماً در مرورگر Google Chrome گوشی اندروید باز کنید.'
                    : 'Open the app URL directly in Google Chrome on Android.'}
                </li>
                <li>
                  {lang === 'fa'
                    ? 'روی منوی سه‌نقطه (⋮) گوشه بالای مرورگر بزنید.'
                    : 'Tap the three-dot menu (⋮) in the top corner of Chrome.'}
                </li>
                <li>
                  {lang === 'fa'
                    ? 'گزینه «Install app» یا «Add to Home screen» را انتخاب کنید تا مثل اپلیکیشن بومی اندروید نصب شود و آفلاین کار کند.'
                    : 'Tap "Install app" or "Add to Home screen" to install LEXORA with offline support.'}
                </li>
              </ol>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium transition-colors"
            >
              {lang === 'fa' ? 'متوجه شدم' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC<{ lang: UILanguage }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 md:bottom-5 left-4 right-4 md:left-auto md:right-6 z-40 flex items-center gap-2.5 rounded-xl bg-amber-600 text-white px-4 py-2.5 text-xs font-medium shadow-lg">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>
        {lang === 'fa'
          ? 'حالت آفلاین — تمام درس‌ها و فلش‌کارت‌ها در دسترس هستند'
          : 'Offline mode — cached lessons & flashcards are ready'}
      </span>
    </div>
  );
};
