/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  Dumbbell,
  Layers,
  User as UserIcon,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeLearnView } from './components/HomeLearnView';
import { LibraryGrammarView } from './components/LibraryGrammarView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAComponents';
import { PracticeArenaView } from './components/PracticeArenaView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { VocabFlashcardsView } from './components/VocabFlashcardsView';
import { auth, googleProvider } from './lib/firebase';
import { t } from './lib/i18n';
import {
  createCloudSession,
  fetchCloudSessions,
  fetchCloudVocab,
  getTodayIsoDate,
  loadLocalProfile,
  loadLocalSessions,
  loadLocalVocab,
  saveLocalProfile,
  saveLocalSessions,
  saveLocalVocab,
  syncOrFetchCloudProfile,
  updateCloudProfilePreferences,
  updateCloudProfileProgress,
  upsertCloudVocabRecord,
} from './lib/storage';
import type {
  LessonUnit,
  PracticeMode,
  QuizSessionRecord,
  UserProfile,
  VocabProgressRecord,
} from './types/lexora';

type TabKey = 'learn' | 'vocab' | 'practice' | 'library' | 'profile';

function LexoraApp() {
  const [activeTab, setActiveTab] = useState<TabKey>('learn');
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile>(() => loadLocalProfile());
  const [vocabMap, setVocabMap] = useState<Record<string, VocabProgressRecord>>(() =>
    loadLocalVocab()
  );
  const [sessions, setSessions] = useState<QuizSessionRecord[]>(() => loadLocalSessions());

  // Sync HTML dir, lang, and dark theme class
  useEffect(() => {
    const root = document.documentElement;
    root.lang = profile.uiLanguage;
    root.dir = profile.uiLanguage === 'fa' ? 'rtl' : 'ltr';
    if (profile.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [profile.uiLanguage, profile.theme]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (user) {
        try {
          const synced = await syncOrFetchCloudProfile(
            user.uid,
            user.displayName || user.email?.split('@')[0] || 'Learner'
          );
          setProfile(synced);
          const [cloudVocab, cloudSessions] = await Promise.all([
            fetchCloudVocab(user.uid),
            fetchCloudSessions(user.uid),
          ]);
          setVocabMap(cloudVocab);
          setSessions(cloudSessions);
        } catch (err) {
          console.error('Cloud sync failed, continuing with local data:', err);
        }
      }
    });
    return unsubscribe;
  }, []);

  const persistProfileProgress = useCallback(
    (next: UserProfile) => {
      setProfile(next);
      saveLocalProfile(next);
      if (authUser && authUser.uid === next.uid) {
        void updateCloudProfileProgress(next);
      }
    },
    [authUser]
  );

  const awardXp = useCallback(
    (xpDelta: number, patch?: Partial<UserProfile>) => {
      const today = getTodayIsoDate();
      setProfile((prev) => {
        const isNewDay = prev.lastActiveDate !== today;
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const nextStreak = isNewDay
          ? prev.lastActiveDate === yesterday
            ? prev.streakDays + 1
            : 1
          : prev.streakDays;

        const next: UserProfile = {
          ...prev,
          ...patch,
          xp: prev.xp + xpDelta,
          dailyXpEarned: (isNewDay ? 0 : prev.dailyXpEarned) + xpDelta,
          streakDays: nextStreak,
          lastActiveDate: today,
        };
        saveLocalProfile(next);
        if (authUser && authUser.uid === next.uid) {
          void updateCloudProfileProgress(next);
        }
        return next;
      });
    },
    [authUser]
  );

  const recordSession = useCallback(
    (
      mode: PracticeMode,
      topic: string,
      score: number,
      xpEarned: number,
      correctCount: number,
      totalQuestions: number
    ) => {
      const session: QuizSessionRecord = {
        id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        mode,
        topic,
        score,
        xpEarned,
        correctCount,
        totalQuestions,
        createdAtMs: Date.now(),
      };
      setSessions((prev) => {
        const next = [session, ...prev].slice(0, 50);
        saveLocalSessions(next);
        return next;
      });
      if (authUser) {
        void createCloudSession(authUser.uid, session);
      }
    },
    [authUser]
  );

  const handleCompleteLesson = (
    unit: LessonUnit,
    score: number,
    correctCount: number,
    total: number
  ) => {
    const alreadyDone = profile.completedLessons.includes(unit.id);
    const updatedLessons = alreadyDone
      ? profile.completedLessons
      : [...profile.completedLessons, unit.id];

    awardXp(unit.xpReward, { completedLessons: updatedLessons });
    recordSession('lesson', unit.titleEn, score, unit.xpReward, correctCount, total);
  };

  const handleFinishPractice = (
    mode: PracticeMode,
    topic: string,
    score: number,
    xpEarned: number,
    correctCount: number,
    totalQuestions: number
  ) => {
    awardXp(xpEarned);
    recordSession(mode, topic, score, xpEarned, correctCount, totalQuestions);
  };

  const handleReviewCard = (
    wordId: string,
    quality: 'again' | 'hard' | 'good' | 'easy'
  ) => {
    const current = vocabMap[wordId];
    if (!current) return;

    const now = Date.now();
    const intervalsMs = {
      again: 10 * 60 * 1000,
      hard: 12 * 60 * 60 * 1000,
      good: 2 * 24 * 60 * 60 * 1000,
      easy: 5 * 24 * 60 * 60 * 1000,
    };
    const masteryDelta = { again: -1, hard: 0, good: 1, easy: 2 };
    const nextMastery = Math.min(5, Math.max(0, current.mastery + masteryDelta[quality]));

    const updated: VocabProgressRecord = {
      ...current,
      mastery: nextMastery,
      reviewsCount: current.reviewsCount + 1,
      nextReviewAt: now + intervalsMs[quality],
    };

    const nextMap = { ...vocabMap, [wordId]: updated };
    setVocabMap(nextMap);
    saveLocalVocab(nextMap);

    if (authUser) {
      void upsertCloudVocabRecord(authUser.uid, updated);
    }
    awardXp(5);
  };

  const handleToggleBookmark = (wordId: string) => {
    const current = vocabMap[wordId];
    if (!current) return;
    const updated: VocabProgressRecord = {
      ...current,
      isBookmarked: !current.isBookmarked,
    };
    const nextMap = { ...vocabMap, [wordId]: updated };
    setVocabMap(nextMap);
    saveLocalVocab(nextMap);
    if (authUser) {
      void upsertCloudVocabRecord(authUser.uid, updated);
    }
  };

  const handleAddCustomWord = (
    draft: Omit<
      VocabProgressRecord,
      'id' | 'mastery' | 'nextReviewAt' | 'reviewsCount' | 'isBookmarked' | 'isCustom'
    >
  ) => {
    const id = `custom_${Date.now()}`;
    const record: VocabProgressRecord = {
      ...draft,
      id,
      mastery: 1,
      nextReviewAt: 0,
      reviewsCount: 0,
      isBookmarked: true,
      isCustom: true,
    };
    const nextMap = { [id]: record, ...vocabMap };
    setVocabMap(nextMap);
    saveLocalVocab(nextMap);
    if (authUser) {
      void upsertCloudVocabRecord(authUser.uid, record);
    }
    awardXp(10);
  };

  const handleCompleteStory = (storyId: string) => {
    if (profile.completedStories.includes(storyId)) return;
    awardXp(25, { completedStories: [...profile.completedStories, storyId] });
  };

  const handleMasterGrammar = (grammarId: string) => {
    if (profile.masteredGrammar.includes(grammarId)) return;
    awardXp(20, { masteredGrammar: [...profile.masteredGrammar, grammarId] });
  };

  const handleUpdatePreferences = (patch: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      saveLocalProfile(next);
      if (authUser && authUser.uid === next.uid) {
        void updateCloudProfilePreferences(next);
      }
      return next;
    });
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Google Sign-In error:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      const local = loadLocalProfile();
      setProfile({ ...local, uid: 'guest' });
    } catch (error) {
      console.error('Sign-Out error:', error);
    }
  };

  // Expose persistProfileProgress usage check cleanly
  void persistProfileProgress;

  const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'learn', label: t(profile.uiLanguage, 'navHome'), icon: <Compass className="w-5 h-5" /> },
    { key: 'vocab', label: t(profile.uiLanguage, 'navVocab'), icon: <Layers className="w-5 h-5" /> },
    { key: 'practice', label: t(profile.uiLanguage, 'navPractice'), icon: <Dumbbell className="w-5 h-5" /> },
    { key: 'library', label: t(profile.uiLanguage, 'navLibrary'), icon: <BookOpen className="w-5 h-5" /> },
    { key: 'profile', label: t(profile.uiLanguage, 'navProfile'), icon: <UserIcon className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Desktop Top Bar (3-zone contract) & Mobile Compact App Bar */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand wordmark */}
          <button
            onClick={() => setActiveTab('learn')}
            className="text-lg sm:text-xl font-bold font-en tracking-tight text-indigo-600 dark:text-indigo-400 whitespace-nowrap shrink-0"
          >
            LEXORA
          </button>

          {/* Zone 2: Desktop single-line nav links */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setActiveTab(item.key)}
                  className={`min-h-[40px] text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <PWAInstallButton lang={profile.uiLanguage} compact />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        {activeTab === 'learn' && (
          <HomeLearnView profile={profile} onCompleteLesson={handleCompleteLesson} />
        )}
        {activeTab === 'vocab' && (
          <VocabFlashcardsView
            profile={profile}
            vocabMap={vocabMap}
            onReviewCard={handleReviewCard}
            onToggleBookmark={handleToggleBookmark}
            onAddCustomWord={handleAddCustomWord}
          />
        )}
        {activeTab === 'practice' && (
          <PracticeArenaView profile={profile} onFinishPractice={handleFinishPractice} />
        )}
        {activeTab === 'library' && (
          <LibraryGrammarView
            profile={profile}
            onCompleteStory={handleCompleteStory}
            onMasterGrammar={handleMasterGrammar}
          />
        )}
        {activeTab === 'profile' && (
          <ProfileSettingsView
            profile={profile}
            authUser={authUser}
            vocabMap={vocabMap}
            sessions={sessions}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onUpdatePreferences={handleUpdatePreferences}
          />
        )}
      </main>

      {/* Android-style Mobile Bottom Tab Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe">
        <div className="grid grid-cols-5 items-center h-16">
          {navItems.map((item) => {
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.icon}
                <span className="text-[10px] font-medium tracking-tight truncate max-w-[64px]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator lang={profile.uiLanguage} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LexoraApp />
    </ErrorBoundary>
  );
}
