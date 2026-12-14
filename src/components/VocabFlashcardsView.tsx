import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Layers,
  Plus,
  RotateCw,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import { speakEnglish } from '../lib/speech';
import type { CEFRLevel, UserProfile, VocabProgressRecord } from '../types/lexora';

interface VocabFlashcardsViewProps {
  profile: UserProfile;
  vocabMap: Record<string, VocabProgressRecord>;
  onReviewCard: (wordId: string, quality: 'again' | 'hard' | 'good' | 'easy') => void;
  onToggleBookmark: (wordId: string) => void;
  onAddCustomWord: (word: Omit<VocabProgressRecord, 'id' | 'mastery' | 'nextReviewAt' | 'reviewsCount' | 'isBookmarked' | 'isCustom'>) => void;
}

const CATEGORIES = ['ALL', 'DUE', 'SAVED', 'Daily Life', 'Travel', 'Business', 'Academic', 'Idioms', 'Phrasal Verbs'] as const;

export const VocabFlashcardsView: React.FC<VocabFlashcardsViewProps> = ({
  profile,
  vocabMap,
  onReviewCard,
  onToggleBookmark,
  onAddCustomWord,
}) => {
  const lang = profile.uiLanguage;
  const [filter, setFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFlashcardMode, setIsFlashcardMode] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Custom word form state
  const [newWord, setNewWord] = useState('');
  const [newPhonetic, setNewPhonetic] = useState('');
  const [newMeaningFa, setNewMeaningFa] = useState('');
  const [newExampleEn, setNewExampleEn] = useState('');
  const [newExampleFa, setNewExampleFa] = useState('');
  const [newLevel, setNewLevel] = useState<CEFRLevel>('B1');

  const allWords = useMemo(() => Object.values(vocabMap), [vocabMap]);
  const now = Date.now();

  const dueCount = useMemo(
    () => allWords.filter((w) => w.nextReviewAt <= now).length,
    [allWords, now]
  );
  const masteredCount = useMemo(
    () => allWords.filter((w) => w.mastery >= 4).length,
    [allWords]
  );

  const filteredWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allWords.filter((item) => {
      if (filter === 'DUE' && item.nextReviewAt > now) return false;
      if (filter === 'SAVED' && !item.isBookmarked) return false;
      if (!['ALL', 'DUE', 'SAVED'].includes(filter) && item.category !== filter) return false;
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.meaningFa.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [allWords, filter, searchQuery, now]);

  const deckForReview = useMemo(() => {
    return filteredWords.length > 0 ? filteredWords : allWords;
  }, [filteredWords, allWords]);

  const activeCard = deckForReview[cardIndex % Math.max(1, deckForReview.length)];

  const handleRateCard = (quality: 'again' | 'hard' | 'good' | 'easy') => {
    if (!activeCard) return;
    onReviewCard(activeCard.id, quality);
    setFlipped(false);
    setCardIndex((prev) => (prev + 1) % deckForReview.length);
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newMeaningFa.trim()) return;
    onAddCustomWord({
      word: newWord.trim(),
      phonetic: newPhonetic.trim() || '/.../',
      meaningFa: newMeaningFa.trim(),
      exampleEn: newExampleEn.trim() || `I learned "${newWord.trim()}" today.`,
      exampleFa: newExampleFa.trim() || `امروز واژه «${newWord.trim()}» را یاد گرفتم.`,
      category: 'Daily Life',
      level: newLevel,
    });
    setNewWord('');
    setNewPhonetic('');
    setNewMeaningFa('');
    setNewExampleEn('');
    setNewExampleFa('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Summary & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            {lang === 'fa' ? 'واژگان و فلش‌کارت هوشمند (SRS)' : 'Smart Vocabulary & Flashcards'}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            <span>{allWords.length} {lang === 'fa' ? 'واژه کل' : 'total words'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-600 dark:text-amber-400 font-medium">
              {dueCount} {lang === 'fa' ? 'آماده مرور' : 'due for review'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
              {masteredCount} {lang === 'fa' ? 'تسلط کامل' : 'mastered'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              setIsFlashcardMode((v) => !v);
              setFlipped(false);
              setCardIndex(0);
            }}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Layers className="w-4 h-4" />
            <span>
              {isFlashcardMode
                ? lang === 'fa'
                  ? 'نمایش فهرست واژگان'
                  : 'List View'
                : lang === 'fa'
                ? 'شروع مرور فلش‌کارت'
                : 'Study Flashcards'}
            </span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'fa' ? 'افزودن واژه' : 'Add Word'}</span>
          </button>
        </div>
      </div>

      {/* Search & Category Tabs */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              lang === 'fa'
                ? 'جستجو در کلمات انگلیسی یا معنی فارسی...'
                : 'Search English words or Persian meanings...'
            }
            className="w-full min-h-[44px] ps-10 pe-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const label =
              cat === 'ALL'
                ? lang === 'fa'
                  ? 'همه'
                  : 'All'
                : cat === 'DUE'
                ? lang === 'fa'
                  ? 'نیازمند مرور'
                  : 'Due'
                : cat === 'SAVED'
                ? lang === 'fa'
                  ? 'نشان‌شده‌ها'
                  : 'Saved'
                : cat;

            return (
              <button
                key={cat}
                onClick={() => {
                  setFilter(cat);
                  setCardIndex(0);
                  setFlipped(false);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filter === cat
                    ? 'bg-slate-900 dark:bg-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Flashcard Trainer Mode */}
      {isFlashcardMode && activeCard ? (
        <section className="max-w-xl mx-auto space-y-5 pt-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              {lang === 'fa'
                ? `کارت ${(cardIndex % deckForReview.length) + 1} از ${deckForReview.length}`
                : `Card ${(cardIndex % deckForReview.length) + 1} of ${deckForReview.length}`}
            </span>
            <span className="font-en">
              {activeCard.level} · {activeCard.category}
            </span>
          </div>

          <div
            onClick={() => setFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setFlipped((f) => !f);
            }}
            className="cursor-pointer rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 min-h-[280px] flex flex-col justify-between transition-transform active:scale-[0.99]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                {lang === 'fa' ? `سطح تسلط: ${activeCard.mastery}/5` : `Mastery: ${activeCard.mastery}/5`}
              </span>
              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => speakEnglish(activeCard.word, profile.accent, 0.92)}
                  aria-label="Play word audio"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => speakEnglish(activeCard.word, profile.accent, 0.65)}
                  className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  0.65×
                </button>
              </div>
            </div>

            <div className="py-6 text-center space-y-3">
              <h2 className="text-3xl sm:text-4xl font-bold font-en text-slate-900 dark:text-slate-100">
                {activeCard.word}
              </h2>
              <p className="text-sm font-ipa text-slate-500 dark:text-slate-400">
                {activeCard.phonetic}
              </p>

              {flipped ? (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-center">
                  <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                    {activeCard.meaningFa}
                  </p>
                  <p className="text-sm font-en text-slate-800 dark:text-slate-200">
                    {activeCard.exampleEn}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeCard.exampleFa}
                  </p>
                </div>
              ) : (
                <p className="pt-4 text-xs text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1.5">
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{lang === 'fa' ? 'برای مشاهده معنی و مثال ضربه بزنید' : 'Tap card to reveal meaning'}</span>
                </p>
              )}
            </div>

            <div className="flex justify-center">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleBookmark(activeCard.id);
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Bookmark
                  className={`w-4 h-4 ${
                    activeCard.isBookmarked ? 'fill-amber-500 text-amber-500' : ''
                  }`}
                />
                <span>
                  {activeCard.isBookmarked
                    ? lang === 'fa'
                      ? 'نشان شده'
                      : 'Bookmarked'
                    : lang === 'fa'
                    ? 'افزودن به نشان‌شده‌ها'
                    : 'Bookmark'}
                </span>
              </button>
            </div>
          </div>

          {flipped ? (
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={() => handleRateCard('again')}
                className="min-h-[48px] rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-semibold"
              >
                {lang === 'fa' ? 'دوباره' : 'Again'}
              </button>
              <button
                onClick={() => handleRateCard('hard')}
                className="min-h-[48px] rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-xs font-semibold"
              >
                {lang === 'fa' ? 'سخت' : 'Hard'}
              </button>
              <button
                onClick={() => handleRateCard('good')}
                className="min-h-[48px] rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold"
              >
                {lang === 'fa' ? 'خوب' : 'Good'}
              </button>
              <button
                onClick={() => handleRateCard('easy')}
                className="min-h-[48px] rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold"
              >
                {lang === 'fa' ? 'آسان' : 'Easy'}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setFlipped(true)}
              className="w-full min-h-[48px] rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold"
            >
              {lang === 'fa' ? 'نمایش پاسخ' : 'Show Answer'}
            </button>
          )}
        </section>
      ) : (
        /* Vocabulary List Grid */
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWords.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {lang === 'fa' ? 'واژه‌ای با این فیلتر پیدا نشد.' : 'No vocabulary items match your filter.'}
            </div>
          ) : (
            filteredWords.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500 font-en">
                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                          {item.level}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                      </div>
                      <h3 className="text-lg font-bold font-en text-slate-900 dark:text-slate-100 truncate">
                        {item.word}
                      </h3>
                      <p className="text-xs font-ipa text-slate-500 dark:text-slate-400">
                        {item.phonetic}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => speakEnglish(`${item.word}. ${item.exampleEn}`, profile.accent)}
                        aria-label={`Speak ${item.word}`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60"
                      >
                        <Volume2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => onToggleBookmark(item.id)}
                        aria-label={`Bookmark ${item.word}`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Bookmark
                          className={`w-4 h-4 ${
                            item.isBookmarked ? 'fill-amber-500 text-amber-500' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {item.meaningFa}
                  </p>
                  <p className="text-xs font-en text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.exampleEn}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {item.exampleFa}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    {item.mastery >= 4 && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                    {lang === 'fa' ? `تسلط ${item.mastery}/5` : `Mastery ${item.mastery}/5`}
                  </span>
                  <span>
                    {item.reviewsCount} {lang === 'fa' ? 'مرور' : 'reviews'}
                  </span>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {/* Add Custom Word Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleSaveCustom}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {lang === 'fa' ? 'افزودن واژه به دفترچه شخصی' : 'Add Custom Word'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {lang === 'fa' ? 'کلمه یا عبارت انگلیسی *' : 'English word or phrase *'}
                </label>
                <input
                  required
                  dir="ltr"
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                  placeholder="e.g. Resilience"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-en"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {lang === 'fa' ? 'تلفظ (اختیاری)' : 'Phonetic (optional)'}
                  </label>
                  <input
                    dir="ltr"
                    value={newPhonetic}
                    onChange={(e) => setNewPhonetic(e.target.value)}
                    placeholder="/rɪˈzɪl.jəns/"
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-ipa"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {lang === 'fa' ? 'سطح' : 'Level'}
                  </label>
                  <select
                    value={newLevel}
                    onChange={(e) => setNewLevel(e.target.value as CEFRLevel)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-en"
                  >
                    <option value="A1">A1</option>
                    <option value="A2">A2</option>
                    <option value="B1">B1</option>
                    <option value="B2">B2</option>
                    <option value="C1">C1</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {lang === 'fa' ? 'معنی فارسی *' : 'Persian meaning *'}
                </label>
                <input
                  required
                  value={newMeaningFa}
                  onChange={(e) => setNewMeaningFa(e.target.value)}
                  placeholder="تاب‌آوری، انعطاف‌پذیری"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {lang === 'fa' ? 'جمله مثال انگلیسی (اختیاری)' : 'Example sentence (optional)'}
                </label>
                <input
                  dir="ltr"
                  value={newExampleEn}
                  onChange={(e) => setNewExampleEn(e.target.value)}
                  placeholder="Resilience helps us grow through challenges."
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-en"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
            >
              {lang === 'fa' ? 'ذخیره در واژگان من' : 'Save Word'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
