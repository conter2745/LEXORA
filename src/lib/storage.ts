import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { VOCABULARY_DECK } from '../data/curriculum';
import type { QuizSessionRecord, UserProfile, VocabProgressRecord } from '../types/lexora';

const LOCAL_PROFILE_KEY = 'lexora_profile_v1';
const LOCAL_VOCAB_KEY = 'lexora_vocab_v1';
const LOCAL_SESSIONS_KEY = 'lexora_sessions_v1';

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createDefaultProfile(uid = 'guest', displayName = 'زبان‌آموز'): UserProfile {
  return {
    uid,
    displayName,
    level: 'A1',
    xp: 0,
    streakDays: 1,
    lastActiveDate: getTodayIsoDate(),
    dailyGoalXp: 50,
    dailyXpEarned: 0,
    accent: 'en-US',
    uiLanguage: 'fa',
    theme: 'light',
    completedLessons: [],
    completedStories: [],
    masteredGrammar: [],
  };
}

export function createInitialVocabMap(): Record<string, VocabProgressRecord> {
  const map: Record<string, VocabProgressRecord> = {};
  for (const item of VOCABULARY_DECK) {
    map[item.id] = {
      id: item.id,
      word: item.word,
      phonetic: item.phonetic,
      meaningFa: item.meaningFa,
      exampleEn: item.exampleEn,
      exampleFa: item.exampleFa,
      category: item.category,
      level: item.level,
      mastery: 0,
      nextReviewAt: 0,
      reviewsCount: 0,
      isBookmarked: false,
      isCustom: false,
    };
  }
  return map;
}

export function loadLocalProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(LOCAL_PROFILE_KEY);
    if (!raw) return createDefaultProfile();
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    const base = createDefaultProfile();
    const today = getTodayIsoDate();
    const merged: UserProfile = {
      ...base,
      ...parsed,
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      completedStories: Array.isArray(parsed.completedStories) ? parsed.completedStories : [],
      masteredGrammar: Array.isArray(parsed.masteredGrammar) ? parsed.masteredGrammar : [],
    };
    if (merged.lastActiveDate !== today) {
      merged.dailyXpEarned = 0;
    }
    return merged;
  } catch {
    return createDefaultProfile();
  }
}

export function saveLocalProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore quota errors in restricted mode
  }
}

export function loadLocalVocab(): Record<string, VocabProgressRecord> {
  const defaults = createInitialVocabMap();
  try {
    const raw = localStorage.getItem(LOCAL_VOCAB_KEY);
    if (!raw) return defaults;
    const saved = JSON.parse(raw) as Record<string, VocabProgressRecord>;
    return { ...defaults, ...saved };
  } catch {
    return defaults;
  }
}

export function saveLocalVocab(vocabMap: Record<string, VocabProgressRecord>): void {
  try {
    localStorage.setItem(LOCAL_VOCAB_KEY, JSON.stringify(vocabMap));
  } catch {
    // Ignore storage errors
  }
}

export function loadLocalSessions(): QuizSessionRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QuizSessionRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalSessions(sessions: QuizSessionRecord[]): void {
  try {
    localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(sessions.slice(0, 50)));
  } catch {
    // Ignore storage errors
  }
}

export async function syncOrFetchCloudProfile(uid: string, displayName: string): Promise<UserProfile> {
  const userRef = doc(db, 'users', uid);
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(userRef);
    const today = getTodayIsoDate();

    if (!snap.exists()) {
      const local = loadLocalProfile();
      const newProfile: UserProfile = {
        ...local,
        uid,
        displayName: displayName.slice(0, 80) || 'Learner',
        lastActiveDate: today,
      };
      await setDoc(userRef, {
        uid: newProfile.uid,
        displayName: newProfile.displayName,
        level: newProfile.level,
        xp: Math.max(0, Math.round(newProfile.xp)),
        streakDays: Math.max(0, Math.round(newProfile.streakDays)),
        lastActiveDate: newProfile.lastActiveDate,
        dailyGoalXp: Math.min(500, Math.max(10, Math.round(newProfile.dailyGoalXp))),
        dailyXpEarned: Math.max(0, Math.round(newProfile.dailyXpEarned)),
        accent: newProfile.accent,
        uiLanguage: newProfile.uiLanguage,
        theme: newProfile.theme,
        completedLessons: newProfile.completedLessons.slice(0, 100),
        completedStories: newProfile.completedStories.slice(0, 100),
        masteredGrammar: newProfile.masteredGrammar.slice(0, 100),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      saveLocalProfile(newProfile);
      return newProfile;
    }

    const data = snap.data();
    const cloudProfile: UserProfile = {
      uid,
      displayName: String(data.displayName || displayName || 'Learner'),
      level: data.level || 'A1',
      xp: Number(data.xp ?? 0),
      streakDays: Number(data.streakDays ?? 1),
      lastActiveDate: String(data.lastActiveDate || today),
      dailyGoalXp: Number(data.dailyGoalXp ?? 50),
      dailyXpEarned: data.lastActiveDate === today ? Number(data.dailyXpEarned ?? 0) : 0,
      accent: data.accent === 'en-GB' ? 'en-GB' : 'en-US',
      uiLanguage: data.uiLanguage === 'en' ? 'en' : 'fa',
      theme: data.theme === 'dark' ? 'dark' : 'light',
      completedLessons: Array.isArray(data.completedLessons) ? data.completedLessons : [],
      completedStories: Array.isArray(data.completedStories) ? data.completedStories : [],
      masteredGrammar: Array.isArray(data.masteredGrammar) ? data.masteredGrammar : [],
    };
    saveLocalProfile(cloudProfile);
    return cloudProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateCloudProfileProgress(profile: UserProfile): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || uid !== profile.uid) return;
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      xp: Math.min(1000000, Math.max(0, Math.round(profile.xp))),
      streakDays: Math.min(10000, Math.max(0, Math.round(profile.streakDays))),
      lastActiveDate: profile.lastActiveDate.slice(0, 20),
      dailyXpEarned: Math.min(10000, Math.max(0, Math.round(profile.dailyXpEarned))),
      completedLessons: profile.completedLessons.slice(0, 100),
      completedStories: profile.completedStories.slice(0, 100),
      masteredGrammar: profile.masteredGrammar.slice(0, 100),
      level: profile.level,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCloudProfilePreferences(profile: UserProfile): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || uid !== profile.uid) return;
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: profile.displayName.slice(0, 80) || 'Learner',
      level: profile.level,
      dailyGoalXp: Math.min(500, Math.max(10, Math.round(profile.dailyGoalXp))),
      accent: profile.accent,
      uiLanguage: profile.uiLanguage,
      theme: profile.theme,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchCloudVocab(uid: string): Promise<Record<string, VocabProgressRecord>> {
  const base = loadLocalVocab();
  const path = `users/${uid}/vocabProgress`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    snap.forEach((d) => {
      const data = d.data();
      base[d.id] = {
        id: d.id,
        word: String(data.word || ''),
        phonetic: String(data.phonetic || ''),
        meaningFa: String(data.meaningFa || ''),
        exampleEn: String(data.exampleEn || ''),
        exampleFa: String(data.exampleFa || ''),
        category: String(data.category || 'Daily Life'),
        level: data.level || 'A1',
        mastery: Number(data.mastery ?? 0),
        nextReviewAt: Number(data.nextReviewAt ?? 0),
        reviewsCount: Number(data.reviewsCount ?? 0),
        isBookmarked: Boolean(data.isBookmarked),
        isCustom: Boolean(data.isCustom),
      };
    });
    saveLocalVocab(base);
    return base;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertCloudVocabRecord(
  uid: string,
  record: VocabProgressRecord
): Promise<void> {
  const safeId = record.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `users/${uid}/vocabProgress/${safeId}`;
  const ref = doc(db, `users/${uid}/vocabProgress`, safeId);
  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        word: record.word.slice(0, 80),
        phonetic: record.phonetic.slice(0, 80),
        meaningFa: record.meaningFa.slice(0, 200),
        exampleEn: record.exampleEn.slice(0, 300),
        exampleFa: record.exampleFa.slice(0, 300),
        category: record.category.slice(0, 50),
        level: record.level,
        mastery: Math.min(5, Math.max(0, Math.round(record.mastery))),
        nextReviewAt: Math.max(0, Math.round(record.nextReviewAt)),
        reviewsCount: Math.max(0, Math.round(record.reviewsCount)),
        isBookmarked: Boolean(record.isBookmarked),
        isCustom: Boolean(record.isCustom),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        mastery: Math.min(5, Math.max(0, Math.round(record.mastery))),
        nextReviewAt: Math.max(0, Math.round(record.nextReviewAt)),
        reviewsCount: Math.max(0, Math.round(record.reviewsCount)),
        isBookmarked: Boolean(record.isBookmarked),
        meaningFa: record.meaningFa.slice(0, 200),
        exampleEn: record.exampleEn.slice(0, 300),
        exampleFa: record.exampleFa.slice(0, 300),
        phonetic: record.phonetic.slice(0, 80),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudSessions(uid: string): Promise<QuizSessionRecord[]> {
  const path = `users/${uid}/quizSessions`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    const list: QuizSessionRecord[] = [];
    snap.forEach((d) => {
      const data = d.data();
      const createdAtMs =
        typeof data.createdAt?.toMillis === 'function' ? data.createdAt.toMillis() : Date.now();
      list.push({
        id: d.id,
        mode: data.mode || 'quiz',
        topic: String(data.topic || ''),
        score: Number(data.score ?? 0),
        xpEarned: Number(data.xpEarned ?? 0),
        correctCount: Number(data.correctCount ?? 0),
        totalQuestions: Number(data.totalQuestions ?? 1),
        createdAtMs,
      });
    });
    saveLocalSessions(list);
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCloudSession(
  uid: string,
  session: QuizSessionRecord
): Promise<void> {
  const safeId = session.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `users/${uid}/quizSessions/${safeId}`;
  try {
    await setDoc(doc(db, `users/${uid}/quizSessions`, safeId), {
      ownerId: uid,
      mode: session.mode,
      topic: session.topic.slice(0, 100),
      score: Math.min(100, Math.max(0, Math.round(session.score))),
      xpEarned: Math.min(500, Math.max(0, Math.round(session.xpEarned))),
      correctCount: Math.max(0, Math.round(session.correctCount)),
      totalQuestions: Math.max(1, Math.round(session.totalQuestions)),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
