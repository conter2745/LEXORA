import React from 'react';
import {
  Cloud,
  Flame,
  Globe,
  LogIn,
  LogOut,
  Moon,
  Smartphone,
  Sun,
  Trophy,
  Volume2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { PWAInstallButton } from './PWAComponents';
import type {
  AccentType,
  CEFRLevel,
  QuizSessionRecord,
  ThemeMode,
  UILanguage,
  UserProfile,
  VocabProgressRecord,
} from '../types/lexora';

interface ProfileSettingsViewProps {
  profile: UserProfile;
  authUser: User | null;
  vocabMap: Record<string, VocabProgressRecord>;
  sessions: QuizSessionRecord[];
  onSignIn: () => void;
  onSignOut: () => void;
  onUpdatePreferences: (patch: Partial<UserProfile>) => void;
}

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({
  profile,
  authUser,
  vocabMap,
  sessions,
  onSignIn,
  onSignOut,
  onUpdatePreferences,
}) => {
  const lang = profile.uiLanguage;
  const masteredWords = Object.values(vocabMap).filter((w) => w.mastery >= 4).length;
  const avgAccuracy =
    sessions.length > 0
      ? Math.round(sessions.reduce((sum, s) => sum + s.score, 0) / sessions.length)
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
          {lang === 'fa' ? 'پروفایل، آمار و تنظیمات اندروید' : 'Profile, Stats & Android App'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          {lang === 'fa'
            ? 'همگام‌سازی ابری پیشرفت، تنظیمات لهجه و نصب مستقیم برنامه روی گوشی.'
            : 'Cloud sync, pronunciation preferences, and Android home-screen installation.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Account + Android Install + Stats */}
        <div className="lg:col-span-5 space-y-4">
          {/* Account & Sync Card */}
          <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-lg">
                {(profile.displayName || 'L').slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                  {profile.displayName}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Cloud className="w-3.5 h-3.5 text-indigo-500" />
                  <span>
                    {authUser
                      ? lang === 'fa'
                        ? 'همگام‌سازی ابری فعال (Google)'
                        : 'Cloud Sync Active'
                      : lang === 'fa'
                      ? 'ذخیره‌سازی محلی روی دستگاه'
                      : 'Local Device Storage'}
                  </span>
                </p>
              </div>
            </div>

            {authUser ? (
              <button
                onClick={onSignOut}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>{lang === 'fa' ? 'خروج از حساب گوگل' : 'Sign Out'}</span>
              </button>
            ) : (
              <button
                onClick={onSignIn}
                className="w-full min-h-[48px] rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>{lang === 'fa' ? 'ورود با گوگل و ذخیره ابری' : 'Sign in with Google'}</span>
              </button>
            )}
          </section>

          {/* Android PWA Install Card */}
          <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Smartphone className="w-5 h-5" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {lang === 'fa' ? 'نصب اپلیکیشن اندروید LEXORA' : 'Install LEXORA on Android'}
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {lang === 'fa'
                ? 'LEXORA یک وب‌اپلیکیشن پیشرفته (PWA) است که بدون نیاز به فایل APK و فروشگاه، مستقیماً روی صفحه اصلی اندروید نصب می‌شود و به‌صورت آفلاین نیز کار می‌کند.'
                : 'Install LEXORA directly to your Android home screen for full-screen standalone launch and offline lesson access.'}
            </p>
            <PWAInstallButton lang={lang} />
          </section>

          {/* Learning Metrics */}
          <section className="grid grid-cols-2 gap-3 tabular-nums">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{lang === 'fa' ? 'امتیاز کل' : 'Total XP'}</span>
                <Trophy className="w-4 h-4 text-indigo-500" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{profile.xp}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{lang === 'fa' ? 'استمرار' : 'Streak'}</span>
                <Flame className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {profile.streakDays} {lang === 'fa' ? 'روز' : 'd'}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1">
              <span className="text-xs text-slate-500">
                {lang === 'fa' ? 'واژگان مسلط' : 'Mastered Words'}
              </span>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {masteredWords}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1">
              <span className="text-xs text-slate-500">
                {lang === 'fa' ? 'میانگین دقت' : 'Avg Accuracy'}
              </span>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {avgAccuracy}%
              </p>
            </div>
          </section>
        </div>

        {/* Right column: Preferences & Activity */}
        <div className="lg:col-span-7 space-y-4">
          <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {lang === 'fa' ? 'تنظیمات یادگیری و ظاهر' : 'Learning Preferences'}
            </h3>

            {/* Level */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                {lang === 'fa' ? 'سطح فعلی شما' : 'Current CEFR Level'}
              </label>
              <div className="grid grid-cols-5 gap-2">
                {(['A1', 'A2', 'B1', 'B2', 'C1'] as CEFRLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => onUpdatePreferences({ level: lvl })}
                    className={`min-h-[44px] rounded-xl text-xs font-en font-bold border transition-colors ${
                      profile.level === lvl
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Daily Goal */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                {lang === 'fa' ? 'هدف امتیاز روزانه (XP)' : 'Daily XP Goal'}
              </label>
              <div className="grid grid-cols-4 gap-2 tabular-nums">
                {[30, 50, 100, 150].map((goal) => (
                  <button
                    key={goal}
                    onClick={() => onUpdatePreferences({ dailyGoalXp: goal })}
                    className={`min-h-[44px] rounded-xl text-xs font-en font-semibold border transition-colors ${
                      profile.dailyGoalXp === goal
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {goal} XP
                  </button>
                ))}
              </div>
            </div>

            {/* Accent + Theme + UI Language */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{lang === 'fa' ? 'لهجه تلفظ' : 'Accent'}</span>
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['en-US', 'en-GB'] as AccentType[]).map((acc) => (
                    <button
                      key={acc}
                      onClick={() => onUpdatePreferences({ accent: acc })}
                      className={`min-h-[44px] rounded-xl text-xs font-en font-semibold border ${
                        profile.accent === acc
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {acc === 'en-US' ? 'US' : 'UK'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {profile.theme === 'dark' ? (
                    <Moon className="w-3.5 h-3.5" />
                  ) : (
                    <Sun className="w-3.5 h-3.5" />
                  )}
                  <span>{lang === 'fa' ? 'پوسته' : 'Theme'}</span>
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['light', 'dark'] as ThemeMode[]).map((th) => (
                    <button
                      key={th}
                      onClick={() => onUpdatePreferences({ theme: th })}
                      className={`min-h-[44px] rounded-xl text-xs font-medium border ${
                        profile.theme === th
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {th === 'light'
                        ? lang === 'fa'
                          ? 'روشن'
                          : 'Light'
                        : lang === 'fa'
                        ? 'تیره'
                        : 'Dark'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Globe className="w-3.5 h-3.5" />
                  <span>{lang === 'fa' ? 'زبان رابط' : 'UI Language'}</span>
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['fa', 'en'] as UILanguage[]).map((ul) => (
                    <button
                      key={ul}
                      onClick={() => onUpdatePreferences({ uiLanguage: ul })}
                      className={`min-h-[44px] rounded-xl text-xs font-medium border ${
                        profile.uiLanguage === ul
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {ul === 'fa' ? 'فارسی' : 'English'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Recent Practice History */}
          <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {lang === 'fa' ? 'تاریخچه تمرین‌های اخیر' : 'Recent Practice History'}
            </h3>
            {sessions.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'fa'
                  ? 'هنوز تمرینی ثبت نشده است. اولین درس یا آزمون خود را شروع کنید!'
                  : 'No sessions recorded yet. Start your first lesson or quiz!'}
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {sessions.slice(0, 8).map((s) => (
                  <div
                    key={s.id}
                    className="py-3 flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100 font-en">
                        {s.topic}
                      </p>
                      <p className="text-slate-500 tabular-nums">
                        {s.correctCount}/{s.totalQuestions} · {s.score}%
                      </p>
                    </div>
                    <span className="font-en font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      +{s.xpEarned} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
