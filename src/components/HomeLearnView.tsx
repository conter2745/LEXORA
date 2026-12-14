import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { LESSON_UNITS, VOCABULARY_DECK } from '../data/curriculum';
import { speakEnglish } from '../lib/speech';
import type { CEFRLevel, LessonUnit, UILanguage, UserProfile } from '../types/lexora';

interface HomeLearnViewProps {
  profile: UserProfile;
  onCompleteLesson: (unit: LessonUnit, score: number, correctCount: number, total: number) => void;
}

const LEVELS: Array<'ALL' | CEFRLevel> = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'];

export const HomeLearnView: React.FC<HomeLearnViewProps> = ({
  profile,
  onCompleteLesson,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<'ALL' | CEFRLevel>('ALL');
  const [activeLesson, setActiveLesson] = useState<LessonUnit | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const lang: UILanguage = profile.uiLanguage;
  const dailyPct = Math.min(100, Math.round((profile.dailyXpEarned / Math.max(1, profile.dailyGoalXp)) * 100));

  const nextRecommendedUnit = useMemo(() => {
    return (
      LESSON_UNITS.find((u) => !profile.completedLessons.includes(u.id)) ||
      LESSON_UNITS[0]
    );
  }, [profile.completedLessons]);

  const filteredUnits = useMemo(() => {
    if (selectedLevel === 'ALL') return LESSON_UNITS;
    return LESSON_UNITS.filter((u) => u.level === selectedLevel);
  }, [selectedLevel]);

  const ringRadius = 28;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (dailyPct / 100) * ringCircumference;

  return (
    <div className="space-y-8">
      {/* Hero & Daily Tracker Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{lang === 'fa' ? 'مسیر یادگیری ساختارمند' : 'Structured English Path'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-en font-medium">{profile.level}</span>
              <span aria-hidden="true">·</span>
              <span>{LESSON_UNITS.length} {lang === 'fa' ? 'واحد درسی' : 'Units'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
              {lang === 'fa'
                ? 'انگلیسی را واقعی، روان و کاربردی یاد بگیرید'
                : 'Master real-world English, one focused session at a time'}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
              {lang === 'fa'
                ? `درس پیشنهادی بعدی: «${nextRecommendedUnit.titleFa}» — شامل واژگان صوتی، مکالمه واقعی و تمرین تعاملی.`
                : `Up next: "${nextRecommendedUnit.titleEn}" with native audio, real dialogue, and interactive drills.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveLesson(nextRecommendedUnit)}
              className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white text-sm font-semibold transition-all whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {lang === 'fa'
                  ? `شروع درس ${nextRecommendedUnit.unitNumber}: ${nextRecommendedUnit.titleFa}`
                  : `Start Unit ${nextRecommendedUnit.unitNumber}`}
              </span>
            </button>
          </div>
        </div>

        {/* Hero Visual + Daily Metrics */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 min-h-[168px] flex-1">
            {!imgFailed ? (
              <img
                src="/src/assets/images/lexora_hero_study_1797245575666.jpg"
                alt="LEXORA English learning studio illustration"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full min-h-[168px] flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-indigo-600/15 via-slate-100 to-slate-200 dark:from-indigo-900/30 dark:via-slate-900 dark:to-slate-950 p-6">
                <BookOpen className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 font-en">
                  LEXORA Academy
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center gap-3.5">
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 68 68">
                  <circle
                    cx="34"
                    cy="34"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    className="text-slate-100 dark:text-slate-800"
                  />
                  <circle
                    cx="34"
                    cy="34"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="text-indigo-600 dark:text-indigo-400 transition-all duration-300"
                  />
                </svg>
                <span className="absolute text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {dailyPct}%
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'fa' ? 'هدف امروز' : 'Daily Goal'}
                </p>
                <p className="text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {profile.dailyXpEarned}/{profile.dailyGoalXp}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-en">XP</p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-center gap-1">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span className="text-xs">{lang === 'fa' ? 'استمرار و امتیاز' : 'Streak & XP'}</span>
                <Flame className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {profile.streakDays} {lang === 'fa' ? 'روز' : 'days'}
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium tabular-nums">
                {profile.xp} XP · {profile.completedLessons.length}/{LESSON_UNITS.length}{' '}
                {lang === 'fa' ? 'درس' : 'units'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Level Filter & Units Grid */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
              {lang === 'fa' ? 'درس‌های سطح‌بندی شده (A1 تا C1)' : 'Guided Curriculum (A1 – C1)'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {lang === 'fa'
                ? 'هر درس شامل واژگان کلیدی، مکالمه با تلفظ صوتی و سه تمرین تعاملی است.'
                : 'Each unit pairs core vocabulary, spoken dialogue, and three interactive exercises.'}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedLevel(lvl)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 font-en ${
                  selectedLevel === lvl
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {lvl === 'ALL' ? (lang === 'fa' ? 'همه' : 'All') : lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredUnits.map((unit) => {
            const isDone = profile.completedLessons.includes(unit.id);
            return (
              <article
                key={unit.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <span className="font-en font-semibold text-indigo-600 dark:text-indigo-400">
                        {unit.level}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {unit.durationMinutes} {lang === 'fa' ? 'دقیقه' : 'min'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums font-en">+{unit.xpReward} XP</span>
                    </div>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{lang === 'fa' ? 'تکمیل شد' : 'Done'}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {unit.unitNumber}. {lang === 'fa' ? unit.titleFa : unit.titleEn}
                  </h3>
                  <p className="text-xs font-en text-slate-500 dark:text-slate-400">
                    {unit.titleEn}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {unit.subtitleFa}
                  </p>
                </div>

                <button
                  onClick={() => setActiveLesson(unit)}
                  className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
                    isDone
                      ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  <Play className="w-4 h-4" />
                  <span>
                    {isDone
                      ? lang === 'fa'
                        ? 'مرور دوباره درس'
                        : 'Review Unit'
                      : lang === 'fa'
                      ? 'شروع یادگیری'
                      : 'Start Unit'}
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive Lesson Modal */}
      {activeLesson && (
        <LessonPlayerModal
          unit={activeLesson}
          profile={profile}
          onClose={() => setActiveLesson(null)}
          onComplete={(score, correctCount, total) => {
            onCompleteLesson(activeLesson, score, correctCount, total);
          }}
        />
      )}
    </div>
  );
};

interface LessonPlayerModalProps {
  unit: LessonUnit;
  profile: UserProfile;
  onClose: () => void;
  onComplete: (score: number, correctCount: number, total: number) => void;
}

const LessonPlayerModal: React.FC<LessonPlayerModalProps> = ({
  unit,
  profile,
  onClose,
  onComplete,
}) => {
  const lang = profile.uiLanguage;
  // Stages: 0 = vocab, 1 = dialogue, 2..N = exercises, final = summary
  const totalExercises = unit.exercises.length;
  const [stage, setStage] = useState<'vocab' | 'dialogue' | 'exercise' | 'summary'>('vocab');
  const [exIndex, setExIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [builtWords, setBuiltWords] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const unitVocab = useMemo(
    () => VOCABULARY_DECK.filter((v) => unit.vocabIds.includes(v.id)),
    [unit.vocabIds]
  );

  const currentExercise = unit.exercises[exIndex];

  const scrambledWords = useMemo(() => {
    if (!currentExercise || currentExercise.type !== 'sentence') return [];
    const words = currentExercise.correctAnswer.split(' ');
    return [...words].sort((a, b) => a.localeCompare(b));
  }, [currentExercise]);

  const availableWords = useMemo(() => {
    const remaining = [...scrambledWords];
    for (const w of builtWords) {
      const idx = remaining.indexOf(w);
      if (idx !== -1) remaining.splice(idx, 1);
    }
    return remaining;
  }, [scrambledWords, builtWords]);

  const handleCheck = () => {
    if (!currentExercise || checked) return;
    const userAnswer =
      currentExercise.type === 'sentence' ? builtWords.join(' ').trim() : selectedOption || '';
    const ok = userAnswer.toLowerCase() === currentExercise.correctAnswer.toLowerCase();
    setIsCorrect(ok);
    setChecked(true);
    if (ok) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNextExercise = () => {
    if (exIndex + 1 < totalExercises) {
      setExIndex((i) => i + 1);
      setSelectedOption(null);
      setBuiltWords([]);
      setChecked(false);
      setIsCorrect(false);
    } else {
      const finalCorrect = correctCount;
      const pct = Math.round((finalCorrect / Math.max(1, totalExercises)) * 100);
      onComplete(pct, finalCorrect, totalExercises);
      setStage('summary');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {unit.level} · {lang === 'fa' ? `درس ${unit.unitNumber}` : `Unit ${unit.unitNumber}`}
            </p>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
              {lang === 'fa' ? unit.titleFa : unit.titleEn}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close lesson"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stage Body */}
        <div className="p-5 sm:p-6 space-y-6 flex-1">
          {stage === 'vocab' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {lang === 'fa' ? '۱. واژگان کلیدی درس' : '1. Core Vocabulary'}
                </h4>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {unitVocab.length} {lang === 'fa' ? 'واژه' : 'words'}
                </span>
              </div>

              <div className="space-y-3">
                {unitVocab.map((word) => (
                  <div
                    key={word.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-base font-bold font-en text-slate-900 dark:text-slate-100">
                          {word.word}
                        </span>
                        <span className="text-xs font-ipa text-slate-500 dark:text-slate-400">
                          {word.phonetic}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                        {word.meaningFa}
                      </p>
                      <p className="text-xs font-en text-slate-700 dark:text-slate-300">
                        {word.exampleEn}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {word.exampleFa}
                      </p>
                    </div>
                    <button
                      onClick={() => speakEnglish(`${word.word}. ${word.exampleEn}`, profile.accent)}
                      aria-label={`Listen to ${word.word}`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 shrink-0"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setStage('dialogue')}
                className="w-full min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <span>{lang === 'fa' ? 'مرحله بعد: مکالمه واقعی' : 'Next: Real Dialogue'}</span>
                {lang === 'fa' ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          )}

          {stage === 'dialogue' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {lang === 'fa' ? '۲. مکالمه طبیعی با تلفظ' : '2. Spoken Dialogue'}
                </h4>
                <button
                  onClick={() =>
                    speakEnglish(
                      unit.dialogue.map((d) => d.textEn).join(' '),
                      profile.accent,
                      0.9
                    )
                  }
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{lang === 'fa' ? 'پخش کامل' : 'Play All'}</span>
                </button>
              </div>

              <div className="space-y-3">
                {unit.dialogue.map((line, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <span className="text-xs font-bold font-en text-indigo-600 dark:text-indigo-400">
                        {line.speaker}
                      </span>
                      <p className="text-sm sm:text-base font-en font-medium text-slate-900 dark:text-slate-100">
                        {line.textEn}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{line.textFa}</p>
                    </div>
                    <button
                      onClick={() => speakEnglish(line.textEn, profile.accent)}
                      aria-label="Play dialogue line"
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStage('vocab')}
                  className="min-h-[48px] px-5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {lang === 'fa' ? 'قبلی' : 'Back'}
                </button>
                <button
                  onClick={() => setStage('exercise')}
                  className="flex-1 min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <span>{lang === 'fa' ? 'شروع آزمون پایانی درس' : 'Start Unit Quiz'}</span>
                  {lang === 'fa' ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {stage === 'exercise' && currentExercise && (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {lang === 'fa'
                    ? `سؤال ${exIndex + 1} از ${totalExercises}`
                    : `Question ${exIndex + 1} of ${totalExercises}`}
                </span>
                <span className="tabular-nums font-en">
                  {Math.round(((exIndex + 1) / totalExercises) * 100)}%
                </span>
              </div>

              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${((exIndex + 1) / totalExercises) * 100}%` }}
                />
              </div>

              <div className="space-y-3">
                <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {currentExercise.promptFa}
                </h4>

                {currentExercise.promptEn && (
                  <p className="text-lg font-en font-semibold text-indigo-600 dark:text-indigo-400">
                    {currentExercise.promptEn}
                  </p>
                )}

                {currentExercise.type === 'listening' && currentExercise.audioText && (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => speakEnglish(currentExercise.audioText!, profile.accent, 0.92)}
                      className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                    >
                      <Volume2 className="w-5 h-5" />
                      <span>{lang === 'fa' ? 'پخش جمله صوتی' : 'Play Audio'}</span>
                    </button>
                    <button
                      onClick={() => speakEnglish(currentExercise.audioText!, profile.accent, 0.68)}
                      className="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <span>{lang === 'fa' ? 'آهسته (۰.۷×)' : 'Slow (0.7x)'}</span>
                    </button>
                  </div>
                )}

                {(currentExercise.type === 'choice' || currentExercise.type === 'listening') &&
                  currentExercise.options && (
                    <div className="space-y-2.5 pt-2">
                      {currentExercise.options.map((opt) => {
                        const isSelected = selectedOption === opt;
                        const isAnswer = opt === currentExercise.correctAnswer;
                        let style =
                          'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-indigo-400';

                        if (checked) {
                          if (isAnswer) {
                            style =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300';
                          } else if (isSelected) {
                            style =
                              'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300';
                          }
                        } else if (isSelected) {
                          style =
                            'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200';
                        }

                        return (
                          <button
                            key={opt}
                            disabled={checked}
                            onClick={() => setSelectedOption(opt)}
                            className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-sm font-medium text-start transition-colors ${
                              currentExercise.type === 'listening' ? 'font-en' : ''
                            } ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                {currentExercise.type === 'sentence' && (
                  <div className="space-y-4 pt-2">
                    <div
                      dir="ltr"
                      className="min-h-[60px] p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 flex flex-wrap gap-2 items-center"
                    >
                      {builtWords.length === 0 && (
                        <span className="text-xs text-slate-400">
                          Tap words below in order...
                        </span>
                      )}
                      {builtWords.map((word, idx) => (
                        <button
                          key={`${word}-${idx}`}
                          disabled={checked}
                          onClick={() =>
                            setBuiltWords((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-sm font-en font-medium"
                        >
                          {word}
                        </button>
                      ))}
                    </div>

                    <div dir="ltr" className="flex flex-wrap gap-2">
                      {availableWords.map((word, idx) => (
                        <button
                          key={`${word}-${idx}`}
                          disabled={checked}
                          onClick={() => setBuiltWords((prev) => [...prev, word])}
                          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-en font-medium hover:border-indigo-400"
                        >
                          {word}
                        </button>
                      ))}
                      {builtWords.length > 0 && !checked && (
                        <button
                          onClick={() => setBuiltWords([])}
                          className="min-h-[44px] px-3 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 text-xs"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {checked && (
                <div
                  className={`rounded-2xl p-4 border text-sm space-y-1 ${
                    isCorrect
                      ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                      : 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  <p className="font-bold">
                    {isCorrect
                      ? lang === 'fa'
                        ? 'آفرین! کاملاً درست است'
                        : 'Correct!'
                      : lang === 'fa'
                      ? `پاسخ صحیح: ${currentExercise.correctAnswer}`
                      : `Correct answer: ${currentExercise.correctAnswer}`}
                  </p>
                  <p className="text-xs leading-relaxed opacity-90">
                    {currentExercise.explanationFa}
                  </p>
                </div>
              )}

              <div className="pt-2">
                {!checked ? (
                  <button
                    disabled={
                      currentExercise.type === 'sentence'
                        ? builtWords.length === 0
                        : !selectedOption
                    }
                    onClick={handleCheck}
                    className="w-full min-h-[48px] rounded-xl bg-indigo-600 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
                  >
                    {lang === 'fa' ? 'بررسی پاسخ' : 'Check Answer'}
                  </button>
                ) : (
                  <button
                    onClick={handleNextExercise}
                    className="w-full min-h-[48px] rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
                  >
                    {exIndex + 1 < totalExercises
                      ? lang === 'fa'
                        ? 'سؤال بعدی'
                        : 'Next Question'
                      : lang === 'fa'
                      ? 'تکمیل درس و دریافت امتیاز'
                      : 'Finish Unit'}
                  </button>
                )}
              </div>
            </div>
          )}

          {stage === 'summary' && (
            <div className="py-6 text-center space-y-5">
              <div className="w-16 h-16 rounded-3xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <Trophy className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {lang === 'fa' ? 'درس با موفقیت تکمیل شد!' : 'Unit Completed!'}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
                  {lang === 'fa'
                    ? `${correctCount} پاسخ صحیح از ${totalExercises} سؤال · +${unit.xpReward} XP دریافت کردید`
                    : `${correctCount} of ${totalExercises} correct · +${unit.xpReward} XP earned`}
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                <Sparkles className="w-4 h-4" />
                <span>
                  {lang === 'fa'
                    ? 'پیشرفت شما در پروفایل ذخیره شد'
                    : 'Your progress has been saved'}
                </span>
              </div>
              <button
                onClick={onClose}
                className="w-full min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
              >
                {lang === 'fa' ? 'بازگشت به مسیر یادگیری' : 'Back to Path'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
