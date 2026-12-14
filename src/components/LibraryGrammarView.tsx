import React, { useState } from 'react';
import {
  BookOpenText,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Volume2,
} from 'lucide-react';
import { GRAMMAR_TOPICS, READING_STORIES } from '../data/curriculum';
import { speakEnglish } from '../lib/speech';
import type { GrammarRule, ReadingStory, UserProfile } from '../types/lexora';

interface LibraryGrammarViewProps {
  profile: UserProfile;
  onCompleteStory: (storyId: string) => void;
  onMasterGrammar: (grammarId: string) => void;
}

export const LibraryGrammarView: React.FC<LibraryGrammarViewProps> = ({
  profile,
  onCompleteStory,
  onMasterGrammar,
}) => {
  const lang = profile.uiLanguage;
  const [tab, setTab] = useState<'stories' | 'grammar'>('stories');
  const [activeStory, setActiveStory] = useState<ReadingStory>(READING_STORIES[0]);
  const [showTranslations, setShowTranslations] = useState(true);
  const [storyAnswers, setStoryAnswers] = useState<Record<number, string>>({});
  const [activeGrammar, setActiveGrammar] = useState<GrammarRule>(GRAMMAR_TOPICS[0]);
  const [grammarAnswers, setGrammarAnswers] = useState<Record<number, string>>({});
  const [imgFailed, setImgFailed] = useState(false);

  const storyQuizChecked =
    activeStory.comprehension.length > 0 &&
    activeStory.comprehension.every((q, i) => storyAnswers[i] === q.correct);

  const grammarQuizChecked =
    activeGrammar.quiz.length > 0 &&
    activeGrammar.quiz.every((q, i) => grammarAnswers[i] === q.correct);

  return (
    <div className="space-y-6">
      {/* Header & Segmented Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            {lang === 'fa' ? 'کتابخانه داستان و گرامر کاربردی' : 'Stories & Grammar Studio'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'fa'
              ? 'داستان‌های سطح‌بندی شده با تلفظ هر جمله و آموزش شفاف گرامر انگلیسی.'
              : 'Graded bilingual reading with sentence audio and structured grammar drills.'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start sm:self-auto">
          <button
            onClick={() => setTab('stories')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              tab === 'stories'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <BookOpenText className="w-4 h-4" />
            <span>{lang === 'fa' ? 'داستان‌های دوزبانه' : 'Bilingual Stories'}</span>
          </button>
          <button
            onClick={() => setTab('grammar')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              tab === 'grammar'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>{lang === 'fa' ? 'گرامر کاربردی' : 'Grammar Guide'}</span>
          </button>
        </div>
      </div>

      {tab === 'stories' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Story Selector List */}
          <div className="lg:col-span-4 space-y-3">
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 h-40 bg-slate-100 dark:bg-slate-900">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/lexora_reading_library_1797245575351.jpg"
                  alt="LEXORA Reading Library"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <BookOpenText className="w-8 h-8 text-indigo-600" />
                </div>
              )}
            </div>

            {READING_STORIES.map((story) => {
              const isSelected = activeStory.id === story.id;
              const isDone = profile.completedStories.includes(story.id);
              return (
                <button
                  key={story.id}
                  onClick={() => {
                    setActiveStory(story);
                    setStoryAnswers({});
                  }}
                  className={`w-full text-start rounded-2xl border p-4 transition-colors space-y-1 ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      <span className="font-en font-semibold text-indigo-600 dark:text-indigo-400">
                        {story.level}
                      </span>{' '}
                      · {story.readMinutes} {lang === 'fa' ? 'دقیقه' : 'min'} · {story.categoryFa}
                    </span>
                    {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {lang === 'fa' ? story.titleFa : story.titleEn}
                  </h3>
                  <p className="text-xs font-en text-slate-500">{story.titleEn}</p>
                </button>
              );
            })}
          </div>

          {/* Active Story Reader */}
          <article className="lg:col-span-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeStory.level} · {activeStory.categoryFa}
                </p>
                <h2 className="text-lg sm:text-xl font-bold font-en text-slate-900 dark:text-slate-100">
                  {activeStory.titleEn}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{activeStory.titleFa}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    speakEnglish(
                      activeStory.sentences.map((s) => s.en).join(' '),
                      profile.accent,
                      0.9
                    )
                  }
                  className="min-h-[44px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{lang === 'fa' ? 'شنیدن کل داستان' : 'Listen All'}</span>
                </button>

                <button
                  onClick={() => setShowTranslations((v) => !v)}
                  className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200"
                >
                  {showTranslations ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span>{lang === 'fa' ? 'ترجمه' : 'Translation'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {activeStory.sentences.map((s, i) => (
                <div
                  key={i}
                  onClick={() => speakEnglish(s.en, profile.accent, 0.92)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') speakEnglish(s.en, profile.accent, 0.92);
                  }}
                  className="cursor-pointer rounded-2xl p-4 border border-slate-100 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm sm:text-base font-en font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                      {s.en}
                    </p>
                    <Volume2 className="w-4 h-4 text-indigo-500 shrink-0 mt-1" />
                  </div>
                  {showTranslations && (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {s.fa}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Comprehension Check */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {lang === 'fa' ? 'درک مطلب داستان' : 'Reading Comprehension'}
              </h3>
              {activeStory.comprehension.map((q, qIdx) => (
                <div key={qIdx} className="space-y-2.5">
                  <p className="text-sm font-en font-semibold text-slate-800 dark:text-slate-200">
                    {q.questionEn}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const picked = storyAnswers[qIdx] === opt;
                      const isRight = opt === q.correct;
                      let cls =
                        'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200';
                      if (storyAnswers[qIdx]) {
                        if (isRight) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300';
                        else if (picked) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300';
                      }
                      return (
                        <button
                          key={opt}
                          onClick={() => setStoryAnswers((prev) => ({ ...prev, [qIdx]: opt }))}
                          className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-en font-medium text-start ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {storyQuizChecked && (
                <button
                  onClick={() => onCompleteStory(activeStory.id)}
                  disabled={profile.completedStories.includes(activeStory.id)}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-600 disabled:bg-emerald-700/60 text-white text-xs font-semibold inline-flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {profile.completedStories.includes(activeStory.id)
                      ? lang === 'fa'
                        ? 'ثبت شده (+۲۵ XP)'
                        : 'Completed (+25 XP)'
                      : lang === 'fa'
                      ? 'ثبت تکمیل داستان و دریافت ۲۵ XP'
                      : 'Mark Story Complete (+25 XP)'}
                  </span>
                </button>
              )}
            </div>
          </article>
        </div>
      ) : (
        /* Interactive Grammar Section */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2.5">
            {GRAMMAR_TOPICS.map((rule) => {
              const isSelected = activeGrammar.id === rule.id;
              const isMastered = profile.masteredGrammar.includes(rule.id);
              return (
                <button
                  key={rule.id}
                  onClick={() => {
                    setActiveGrammar(rule);
                    setGrammarAnswers({});
                  }}
                  className={`w-full text-start rounded-2xl border p-4 transition-colors space-y-1 ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-en font-semibold text-indigo-600 dark:text-indigo-400">
                      {rule.level}
                    </span>
                    {isMastered && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {lang === 'fa' ? rule.titleFa : rule.titleEn}
                  </h3>
                  <p className="text-xs font-en text-slate-500">{rule.titleEn}</p>
                </button>
              );
            })}
          </div>

          <article className="lg:col-span-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
            <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <span className="text-xs font-en font-semibold text-indigo-600 dark:text-indigo-400">
                {activeGrammar.level} · Grammar Blueprint
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {lang === 'fa' ? activeGrammar.titleFa : activeGrammar.titleEn}
              </h2>
              <p className="text-sm font-en text-slate-500">{activeGrammar.titleEn}</p>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
              <p className="text-xs text-slate-500">{lang === 'fa' ? 'فرمول ساختار:' : 'Formula:'}</p>
              <p className="text-sm font-ipa font-medium text-indigo-700 dark:text-indigo-300">
                {activeGrammar.formula}
              </p>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeGrammar.summaryFa}
            </p>

            {/* Common Mistake vs Correct */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 p-4 space-y-1">
                <p className="text-xs font-bold text-rose-700 dark:text-rose-400">
                  {lang === 'fa' ? 'اشتباه رایج' : 'Common Mistake'}
                </p>
                <p className="text-sm font-en text-slate-800 dark:text-slate-200 line-through">
                  {activeGrammar.commonMistakeEn}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 space-y-1">
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  {lang === 'fa' ? 'شکل صحیح' : 'Correct Usage'}
                </p>
                <p className="text-sm font-en font-medium text-slate-900 dark:text-slate-100">
                  {activeGrammar.correctionEn}
                </p>
              </div>
            </div>

            {/* Examples */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {lang === 'fa' ? 'مثال‌های صوتی' : 'Spoken Examples'}
              </h3>
              {activeGrammar.examples.map((ex, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-en font-medium text-slate-900 dark:text-slate-100">
                      {ex.en}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{ex.fa}</p>
                  </div>
                  <button
                    onClick={() => speakEnglish(ex.en, profile.accent)}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Grammar Mini Quiz */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {lang === 'fa' ? 'تمرین سریع گرامر' : 'Quick Grammar Drill'}
              </h3>
              {activeGrammar.quiz.map((q, qIdx) => (
                <div key={qIdx} className="space-y-2">
                  <p className="text-sm font-en font-semibold text-slate-900 dark:text-slate-100">
                    {q.questionEn}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const picked = grammarAnswers[qIdx] === opt;
                      const isRight = opt === q.correct;
                      let cls = 'border-slate-200 dark:border-slate-700';
                      if (grammarAnswers[qIdx]) {
                        if (isRight) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300';
                        else if (picked) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300';
                      }
                      return (
                        <button
                          key={opt}
                          onClick={() => setGrammarAnswers((prev) => ({ ...prev, [qIdx]: opt }))}
                          className={`min-h-[44px] px-3 rounded-xl border text-xs font-en font-medium ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {grammarAnswers[qIdx] && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{q.tipFa}</p>
                  )}
                </div>
              ))}

              {grammarQuizChecked && (
                <button
                  onClick={() => onMasterGrammar(activeGrammar.id)}
                  disabled={profile.masteredGrammar.includes(activeGrammar.id)}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-600 disabled:bg-emerald-700/60 text-white text-xs font-semibold inline-flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {profile.masteredGrammar.includes(activeGrammar.id)
                      ? lang === 'fa'
                        ? 'تسلط ثبت شد (+۲۰ XP)'
                        : 'Mastered (+20 XP)'
                      : lang === 'fa'
                      ? 'ثبت تسلط بر این گرامر (+۲۰ XP)'
                      : 'Mark Grammar Mastered (+20 XP)'}
                  </span>
                </button>
              )}
            </div>
          </article>
        </div>
      )}
    </div>
  );
};
