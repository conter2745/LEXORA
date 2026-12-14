import type { UILanguage } from '../types/lexora';

export const UI_COPY = {
  fa: {
    brand: 'LEXORA',
    navHome: 'مسیر یادگیری',
    navVocab: 'واژگان',
    navPractice: 'تمرین',
    navLibrary: 'گرامر و خواندن',
    navProfile: 'پروفایل',
    continueLearning: 'ادامه مسیر یادگیری',
    dailyGoal: 'هدف روزانه',
    streak: 'روز پیوسته',
    totalXp: 'امتیاز کل',
    completed: 'تکمیل شده',
    startLesson: 'شروع درس',
    reviewLesson: 'مرور درس',
    minutes: 'دقیقه',
    words: 'واژه',
    offlineNotice: 'حالت آفلاین فعال است — دسترسی کامل به درس‌ها و واژگان ذخیره شده',
    installAndroid: 'نصب نسخه اندروید (PWA)',
    signInGoogle: 'ورود و همگام‌سازی با گوگل',
    signOut: 'خروج از حساب',
    guestMode: 'حالت آفلاین / مهمان (ذخیره روی دستگاه)',
    syncedCloud: 'همگام‌سازی ابری فعال',
  },
  en: {
    brand: 'LEXORA',
    navHome: 'Learn',
    navVocab: 'Vocabulary',
    navPractice: 'Practice',
    navLibrary: 'Grammar & Read',
    navProfile: 'Profile',
    continueLearning: 'Continue Learning',
    dailyGoal: 'Daily Goal',
    streak: 'Day Streak',
    totalXp: 'Total XP',
    completed: 'Completed',
    startLesson: 'Start Lesson',
    reviewLesson: 'Review Lesson',
    minutes: 'min',
    words: 'words',
    offlineNotice: 'Offline mode active — saved lessons and flashcards remain available',
    installAndroid: 'Install Android App (PWA)',
    signInGoogle: 'Sign in with Google to Sync',
    signOut: 'Sign Out',
    guestMode: 'Guest / Offline Mode (Saved locally)',
    syncedCloud: 'Cloud sync active',
  },
} as const;

export function t(lang: UILanguage, key: keyof typeof UI_COPY.fa): string {
  return UI_COPY[lang][key];
}
