import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Ear,
  Mic,
  MicOff,
  Puzzle,
  RotateCcw,
  Timer,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import { SPEAKING_PROMPTS, VOCABULARY_DECK } from '../data/curriculum';
import {
  calculatePronunciationMatch,
  isSpeechRecognitionSupported,
  speakEnglish,
} from '../lib/speech';
import type { PracticeMode, UserProfile } from '../types/lexora';

interface PracticeArenaViewProps {
  profile: UserProfile;
  onFinishPractice: (
    mode: PracticeMode,
    topic: string,
    score: number,
    xpEarned: number,
    correctCount: number,
    totalQuestions: number
  ) => void;
}

type ActiveArena = 'menu' | 'quiz' | 'listening' | 'sentence' | 'speaking' | 'speed';

const SENTENCE_TASKS = [
  {
    promptFa: 'لطفاً یک آیس لاته متوسط به من بدهید.',
    answer: 'Could I have a medium iced latte',
  },
  {
    promptFa: 'ما باید پیش از مهلت نهایی جمعه با هم همکاری کنیم.',
    answer: 'We need to collaborate before Friday',
  },
  {
    promptFa: 'تمرین پیوسته روزانه اعتمادبه‌نفس می‌سازد.',
    answer: 'Consistent daily practice builds confidence',
  },
  {
    promptFa: 'مشتاقانه منتظر شنیدن خبر از شما هستم.',
    answer: 'I look forward to hearing from you',
  },
];

export const PracticeArenaView: React.FC<PracticeArenaViewProps> = ({
  profile,
  onFinishPractice,
}) => {
  const lang = profile.uiLanguage;
  const [arena, setArena] = useState<ActiveArena>('menu');
  const [speakingImgFailed, setSpeakingImgFailed] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            {lang === 'fa' ? 'باشگاه تمرین و تقویت مهارت‌ها' : 'Skills Practice Arena'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'fa'
              ? 'مهارت شنیداری، مکالمه، جمله‌سازی و سرعت یادآوری واژگان را تمرین کنید.'
              : 'Sharpen listening, pronunciation, sentence structure, and rapid recall.'}
          </p>
        </div>

        {arena !== 'menu' && (
          <button
            onClick={() => setArena('menu')}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
          >
            {lang === 'fa' ? 'بازگشت به حالت‌ها' : 'All Modes'}
          </button>
        )}
      </div>

      {arena === 'menu' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Speaking Studio Spotlight Card */}
          <article className="md:col-span-2 lg:col-span-2 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-5 relative min-h-[180px] bg-slate-100 dark:bg-slate-800">
              {!speakingImgFailed ? (
                <img
                  src="/src/assets/images/lexora_speaking_studio_1797245576061.jpg"
                  alt="LEXORA Speaking and Pronunciation Studio"
                  referrerPolicy="no-referrer"
                  onError={() => setSpeakingImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-indigo-50 dark:bg-indigo-950/40">
                  <Mic className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
                </div>
              )}
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                  {lang === 'fa' ? 'مکالمه و تلفظ صوتی' : 'Speaking & Pronunciation'}
                </span>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {lang === 'fa' ? 'آزمایشگاه مکالمه و سنجش تلفظ' : 'Speaking & Pronunciation Lab'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {lang === 'fa'
                    ? 'جمله استاندارد را بشنوید، با میکروفون تکرار کنید و درصد تطابق تلفظ خود را ببینید.'
                    : 'Listen to native phrasing, speak into your microphone, and check your word-level accuracy.'}
                </p>
              </div>
              <button
                onClick={() => setArena('speaking')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 w-full sm:w-auto"
              >
                <Mic className="w-4 h-4" />
                <span>{lang === 'fa' ? 'شروع تمرین مکالمه' : 'Open Speaking Lab'}</span>
              </button>
            </div>
          </article>

          {/* Mode 2: Listening Lab */}
          <PracticeModeCard
            icon={<Ear className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />}
            meta={lang === 'fa' ? '۶ چالش صوتی · +۳۰ XP' : '6 audio clips · +30 XP'}
            title={lang === 'fa' ? 'تمرین شنیداری (Listening)' : 'Listening Comprehension'}
            description={
              lang === 'fa'
                ? 'به جملات با سرعت طبیعی یا آهسته گوش دهید و عبارت دقیق را تشخیص دهید.'
                : 'Train your ear with normal and 0.7x slow English audio.'
            }
            buttonLabel={lang === 'fa' ? 'شروع شنیداری' : 'Start Listening'}
            onClick={() => setArena('listening')}
          />

          {/* Mode 3: Vocabulary Quiz */}
          <PracticeModeCard
            icon={<Zap className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />}
            meta={lang === 'fa' ? '۶ سؤال چهارگزینه‌ای · +۳۰ XP' : '6 questions · +30 XP'}
            title={lang === 'fa' ? 'آزمون هوشمند واژگان' : 'Vocabulary Quiz'}
            description={
              lang === 'fa'
                ? 'دانش واژگان خود را از سطح A1 تا C1 با مثال‌های کاربردی محک بزنید.'
                : 'Test word meanings from A1 to C1 with instant feedback.'
            }
            buttonLabel={lang === 'fa' ? 'شروع آزمون' : 'Start Quiz'}
            onClick={() => setArena('quiz')}
          />

          {/* Mode 4: Sentence Builder */}
          <PracticeModeCard
            icon={<Puzzle className="w-6 h-6 text-amber-600 dark:text-amber-400" />}
            meta={lang === 'fa' ? '۴ ساختار گرامری · +۳۵ XP' : '4 sentences · +35 XP'}
            title={lang === 'fa' ? 'کارگاه جمله‌سازی' : 'Sentence Builder'}
            description={
              lang === 'fa'
                ? 'کلمات به هم ریخته را به ترتیب صحیح بچینید تا گرامر در ذهن شما تثبیت شود.'
                : 'Assemble scrambled English words into natural sentences.'
            }
            buttonLabel={lang === 'fa' ? 'شروع جمله‌سازی' : 'Build Sentences'}
            onClick={() => setArena('sentence')}
          />

          {/* Mode 5: Speed Sprint */}
          <PracticeModeCard
            icon={<Timer className="w-6 h-6 text-rose-600 dark:text-rose-400" />}
            meta={lang === 'fa' ? 'چالش ۴۵ ثانیه‌ای · رکوردگیری' : '45s timed sprint'}
            title={lang === 'fa' ? 'چالش سرعت یادآوری' : '45s Speed Recall'}
            description={
              lang === 'fa'
                ? 'در ۴۵ ثانیه بیشترین تعداد کلمه را به درستی ترجمه کنید و رکورد بزنید.'
                : 'Match as many words as possible before the 45-second timer ends.'
            }
            buttonLabel={lang === 'fa' ? 'شروع رقابت زمانی' : 'Start Sprint'}
            onClick={() => setArena('speed')}
          />
        </div>
      )}

      {arena === 'quiz' && (
        <VocabQuizRunner
          profile={profile}
          listeningOnly={false}
          onDone={(score, xp, correct, total) => {
            onFinishPractice('quiz', 'Vocabulary Quiz', score, xp, correct, total);
          }}
          onExit={() => setArena('menu')}
        />
      )}

      {arena === 'listening' && (
        <VocabQuizRunner
          profile={profile}
          listeningOnly={true}
          onDone={(score, xp, correct, total) => {
            onFinishPractice('listening', 'Listening Comprehension', score, xp, correct, total);
          }}
          onExit={() => setArena('menu')}
        />
      )}

      {arena === 'sentence' && (
        <SentenceBuilderRunner
          profile={profile}
          onDone={(score, xp, correct, total) => {
            onFinishPractice('sentence', 'Sentence Builder', score, xp, correct, total);
          }}
          onExit={() => setArena('menu')}
        />
      )}

      {arena === 'speaking' && (
        <SpeakingLabRunner
          profile={profile}
          onDone={(score, xp, correct, total) => {
            onFinishPractice('speaking', 'Speaking Studio', score, xp, correct, total);
          }}
          onExit={() => setArena('menu')}
        />
      )}

      {arena === 'speed' && (
        <SpeedSprintRunner
          profile={profile}
          onDone={(score, xp, correct, total) => {
            onFinishPractice('speed', '45s Speed Sprint', score, xp, correct, total);
          }}
          onExit={() => setArena('menu')}
        />
      )}
    </div>
  );
};

const PracticeModeCard: React.FC<{
  icon: React.ReactNode;
  meta: string;
  title: string;
  description: string;
  buttonLabel: string;
  onClick: () => void;
}> = ({ icon, meta, title, description, buttonLabel, onClick }) => (
  <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          {icon}
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">{meta}</span>
      </div>
      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{description}</p>
    </div>
    <button
      onClick={onClick}
      className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors"
    >
      {buttonLabel}
    </button>
  </article>
);

const VocabQuizRunner: React.FC<{
  profile: UserProfile;
  listeningOnly: boolean;
  onDone: (score: number, xp: number, correct: number, total: number) => void;
  onExit: () => void;
}> = ({ profile, listeningOnly, onDone, onExit }) => {
  const lang = profile.uiLanguage;
  const questions = useMemo(() => {
    const pool = [...VOCABULARY_DECK].sort(() => Math.random() - 0.5).slice(0, 6);
    return pool.map((target) => {
      const distractors = VOCABULARY_DECK.filter((w) => w.id !== target.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [target, ...distractors]
        .map((w) => (listeningOnly ? w.word : w.meaningFa))
        .sort(() => Math.random() - 0.5);
      return {
        target,
        options,
        correct: listeningOnly ? target.word : target.meaningFa,
      };
    });
  }, [listeningOnly]);

  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = questions[idx];

  const handleChoose = (opt: string) => {
    if (selected) return;
    setSelected(opt);
    if (opt === q.correct) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setSelected(null);
    } else {
      const pct = Math.round((correctCount / questions.length) * 100);
      const xp = 10 + correctCount * 5;
      onDone(pct, xp, correctCount, questions.length);
      setFinished(true);
    }
  };

  if (finished) {
    return (
      <div className="max-w-lg mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center space-y-4">
        <Trophy className="w-12 h-12 text-emerald-500 mx-auto" />
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          {lang === 'fa' ? 'تمرین با موفقیت پایان یافت!' : 'Session Complete!'}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
          {correctCount}/{questions.length} {lang === 'fa' ? 'پاسخ صحیح' : 'correct'} · +
          {10 + correctCount * 5} XP
        </p>
        <button
          onClick={onExit}
          className="w-full min-h-[48px] rounded-xl bg-indigo-600 text-white text-sm font-semibold"
        >
          {lang === 'fa' ? 'بازگشت' : 'Done'}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
        <span>
          {lang === 'fa' ? `سؤال ${idx + 1} از ${questions.length}` : `Question ${idx + 1}/${questions.length}`}
        </span>
        <span>{q.target.level}</span>
      </div>

      {listeningOnly ? (
        <div className="space-y-3 text-center py-2">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {lang === 'fa' ? 'به تلفظ جمله و کلمه گوش دهید و واژه درست را انتخاب کنید:' : 'Listen and select the word you hear:'}
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => speakEnglish(q.target.exampleEn, profile.accent, 0.92)}
              className="min-h-[48px] px-5 rounded-xl bg-indigo-600 text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <Volume2 className="w-5 h-5" />
              <span>{lang === 'fa' ? 'پخش صدا' : 'Play'}</span>
            </button>
            <button
              onClick={() => speakEnglish(q.target.exampleEn, profile.accent, 0.65)}
              className="min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium"
            >
              0.65×
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-bold font-en text-slate-900 dark:text-slate-100">
              {q.target.word}
            </h3>
            <p className="text-xs font-ipa text-slate-500">{q.target.phonetic}</p>
          </div>
          <button
            onClick={() => speakEnglish(q.target.word, profile.accent)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      )}

      <div className="space-y-2.5">
        {q.options.map((opt) => {
          const isPicked = selected === opt;
          const isCorrect = opt === q.correct;
          let cls =
            'border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-slate-800 dark:text-slate-200';
          if (selected) {
            if (isCorrect) {
              cls =
                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300';
            } else if (isPicked) {
              cls =
                'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300';
            }
          }
          return (
            <button
              key={opt}
              disabled={Boolean(selected)}
              onClick={() => handleChoose(opt)}
              className={`w-full min-h-[48px] px-4 rounded-xl border text-sm font-medium text-start transition-colors ${
                listeningOnly ? 'font-en' : ''
              } ${cls}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="space-y-3 pt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-en">
            {q.target.exampleEn} — <span className="font-sans">{q.target.exampleFa}</span>
          </p>
          <button
            onClick={handleNext}
            className="w-full min-h-[48px] rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold"
          >
            {idx + 1 < questions.length
              ? lang === 'fa'
                ? 'بعدی'
                : 'Next'
              : lang === 'fa'
              ? 'مشاهده نتیجه'
              : 'Finish'}
          </button>
        </div>
      )}
    </div>
  );
};

const SentenceBuilderRunner: React.FC<{
  profile: UserProfile;
  onDone: (score: number, xp: number, correct: number, total: number) => void;
  onExit: () => void;
}> = ({ profile, onDone, onExit }) => {
  const lang = profile.uiLanguage;
  const [idx, setIdx] = useState(0);
  const [built, setBuilt] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const task = SENTENCE_TASKS[idx];
  const scrambled = useMemo(
    () => [...task.answer.split(' ')].sort((a, b) => a.localeCompare(b)),
    [task]
  );

  const remaining = useMemo(() => {
    const pool = [...scrambled];
    for (const w of built) {
      const pos = pool.indexOf(w);
      if (pos !== -1) pool.splice(pos, 1);
    }
    return pool;
  }, [scrambled, built]);

  const handleCheck = () => {
    const isOk = built.join(' ').trim().toLowerCase() === task.answer.toLowerCase();
    if (isOk) setCorrectCount((c) => c + 1);
    setChecked(true);
    speakEnglish(task.answer, profile.accent);
  };

  const handleNext = () => {
    if (idx + 1 < SENTENCE_TASKS.length) {
      setIdx((i) => i + 1);
      setBuilt([]);
      setChecked(false);
    } else {
      const pct = Math.round((correctCount / SENTENCE_TASKS.length) * 100);
      const xp = 15 + correctCount * 5;
      onDone(pct, xp, correctCount, SENTENCE_TASKS.length);
      setFinished(true);
    }
  };

  if (finished) {
    return (
      <div className="max-w-lg mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center space-y-4">
        <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
        <h3 className="text-xl font-bold">{lang === 'fa' ? 'جمله‌سازی تکمیل شد!' : 'Completed!'}</h3>
        <p className="text-sm text-slate-500 tabular-nums">
          {correctCount}/{SENTENCE_TASKS.length} · +{15 + correctCount * 5} XP
        </p>
        <button
          onClick={onExit}
          className="w-full min-h-[48px] rounded-xl bg-indigo-600 text-white text-sm font-semibold"
        >
          {lang === 'fa' ? 'بازگشت' : 'Done'}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
      <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
        <span>
          {lang === 'fa' ? `جمله ${idx + 1} از ${SENTENCE_TASKS.length}` : `Sentence ${idx + 1}/${SENTENCE_TASKS.length}`}
        </span>
      </div>

      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{task.promptFa}</h3>

      <div
        dir="ltr"
        className="min-h-[64px] p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 flex flex-wrap gap-2 items-center"
      >
        {built.map((word, i) => (
          <button
            key={`${word}-${i}`}
            disabled={checked}
            onClick={() => setBuilt((prev) => prev.filter((_, j) => j !== i))}
            className="min-h-[40px] px-3.5 rounded-xl bg-indigo-600 text-white text-sm font-en font-medium"
          >
            {word}
          </button>
        ))}
      </div>

      <div dir="ltr" className="flex flex-wrap gap-2">
        {remaining.map((word, i) => (
          <button
            key={`${word}-${i}`}
            disabled={checked}
            onClick={() => setBuilt((prev) => [...prev, word])}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-en font-medium"
          >
            {word}
          </button>
        ))}
        {built.length > 0 && !checked && (
          <button
            onClick={() => setBuilt([])}
            className="min-h-[44px] px-3 rounded-xl text-xs text-slate-500 flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {checked && (
        <p className="text-sm font-en font-semibold text-indigo-600 dark:text-indigo-400">
          {task.answer}
        </p>
      )}

      {!checked ? (
        <button
          disabled={built.length === 0}
          onClick={handleCheck}
          className="w-full min-h-[48px] rounded-xl bg-indigo-600 disabled:bg-slate-200 dark:disabled:bg-slate-800 text-white text-sm font-semibold"
        >
          {lang === 'fa' ? 'بررسی جمله' : 'Check Sentence'}
        </button>
      ) : (
        <button
          onClick={handleNext}
          className="w-full min-h-[48px] rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold"
        >
          {lang === 'fa' ? 'جمله بعدی' : 'Next Sentence'}
        </button>
      )}
    </div>
  );
};

const SpeakingLabRunner: React.FC<{
  profile: UserProfile;
  onDone: (score: number, xp: number, correct: number, total: number) => void;
  onExit: () => void;
}> = ({ profile, onDone, onExit }) => {
  const lang = profile.uiLanguage;
  const [idx, setIdx] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [matchScore, setMatchScore] = useState<number | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [completedCount, setCompletedCount] = useState(0);

  const prompt = SPEAKING_PROMPTS[idx];
  const supported = isSpeechRecognitionSupported();

  const startRecognition = () => {
    setMicError(null);
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Recognition) {
      setMicError(
        lang === 'fa'
          ? 'مرورگر این دستگاه از تشخیص گفتار پشتیبانی نمی‌کند؛ می‌توانید پس از گوش دادن و تکرار با صدای بلند دکمه «تکرار کردم» را بزنید.'
          : 'Speech recognition is unavailable in this browser; practice aloud and tap Confirm.'
      );
      return;
    }

    try {
      const recognition = new Recognition();
      recognition.lang = profile.accent;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setIsListening(true);

      recognition.onresult = (event) => {
        const spoken = event.results[0]?.[0]?.transcript || '';
        setTranscript(spoken);
        const pct = calculatePronunciationMatch(prompt.sentenceEn, spoken);
        setMatchScore(pct);
        if (pct >= 60) {
          setCompletedCount((c) => c + 1);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        setMicError(
          lang === 'fa'
            ? 'دسترسی میکروفون برقرار نشد یا صدایی دریافت نشد. دوباره تلاش کنید.'
            : 'Microphone unavailable or no speech detected. Please try again.'
        );
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleNextPrompt = () => {
    if (idx + 1 < SPEAKING_PROMPTS.length) {
      setIdx((i) => i + 1);
      setTranscript('');
      setMatchScore(null);
      setMicError(null);
    } else {
      const score = Math.round((completedCount / SPEAKING_PROMPTS.length) * 100);
      onDone(score, 35, completedCount, SPEAKING_PROMPTS.length);
      onExit();
    }
  };

  return (
    <div className="max-w-xl mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
      <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
        <span>
          {prompt.level} · {prompt.contextFa}
        </span>
        <span>
          {idx + 1}/{SPEAKING_PROMPTS.length}
        </span>
      </div>

      <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5 text-center">
        <p className="text-xl font-bold font-en text-slate-900 dark:text-slate-100">
          {prompt.sentenceEn}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{prompt.sentenceFa}</p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => speakEnglish(prompt.sentenceEn, profile.accent, 0.92)}
            className="min-h-[44px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium inline-flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4 text-indigo-600" />
            <span>{lang === 'fa' ? 'شنیدن تلفظ' : 'Listen'}</span>
          </button>
          <button
            onClick={() => speakEnglish(prompt.sentenceEn, profile.accent, 0.68)}
            className="min-h-[44px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium"
          >
            0.7×
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <button
          onClick={startRecognition}
          disabled={isListening}
          className={`min-h-[56px] px-6 rounded-2xl text-sm font-semibold inline-flex items-center gap-2.5 transition-colors ${
            isListening
              ? 'bg-rose-600 text-white'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}
        >
          {supported ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          <span>
            {isListening
              ? lang === 'fa'
                ? 'در حال گوش دادن... صحبت کنید'
                : 'Listening... Speak now'
              : lang === 'fa'
              ? 'ضبط و بررسی تلفظ من'
              : 'Record & Check Pronunciation'}
          </span>
        </button>

        {micError && (
          <p className="text-xs text-amber-600 dark:text-amber-400 text-center leading-relaxed">
            {micError}
          </p>
        )}

        {transcript && (
          <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-1.5 text-center">
            <p className="text-xs text-slate-500">
              {lang === 'fa' ? 'متن تشخیص‌داده‌شده:' : 'Recognized speech:'}
            </p>
            <p className="text-sm font-en font-medium text-slate-900 dark:text-slate-100">
              "{transcript}"
            </p>
            {matchScore !== null && (
              <p
                className={`text-sm font-bold tabular-nums ${
                  matchScore >= 70 ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {lang === 'fa' ? `تطابق تلفظ: ${matchScore}%` : `Accuracy: ${matchScore}%`}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          onClick={() => {
            setCompletedCount((c) => c + 1);
            handleNextPrompt();
          }}
          className="flex-1 min-h-[48px] rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {idx + 1 < SPEAKING_PROMPTS.length
              ? lang === 'fa'
                ? 'تکرار کردم · جمله بعدی'
                : 'Next Sentence'
              : lang === 'fa'
              ? 'اتمام تمرین و ثبت امتیاز'
              : 'Complete Session'}
          </span>
        </button>
      </div>
    </div>
  );
};

const SpeedSprintRunner: React.FC<{
  profile: UserProfile;
  onDone: (score: number, xp: number, correct: number, total: number) => void;
  onExit: () => void;
}> = ({ profile, onDone, onExit }) => {
  const lang = profile.uiLanguage;
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [scoreCount, setScoreCount] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [roundIdx, setRoundIdx] = useState(0);
  const [finished, setFinished] = useState(false);

  const rounds = useMemo(() => {
    return [...VOCABULARY_DECK]
      .sort(() => Math.random() - 0.5)
      .map((target) => {
        const wrong = VOCABULARY_DECK.filter((w) => w.id !== target.id)
          .sort(() => Math.random() - 0.5)
          .slice(0, 2);
        const options = [target.meaningFa, ...wrong.map((w) => w.meaningFa)].sort(
          () => Math.random() - 0.5
        );
        return { target, options };
      });
  }, []);

  useEffect(() => {
    if (finished) return;
    if (secondsLeft <= 0) {
      setFinished(true);
      const pct = attempts > 0 ? Math.round((scoreCount / attempts) * 100) : 0;
      onDone(pct, 10 + scoreCount * 3, scoreCount, Math.max(1, attempts));
      return;
    }
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, finished, scoreCount, attempts, onDone]);

  if (finished) {
    return (
      <div className="max-w-lg mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center space-y-4">
        <Trophy className="w-12 h-12 text-rose-500 mx-auto" />
        <h3 className="text-xl font-bold">{lang === 'fa' ? 'پایان زمان!' : "Time's Up!"}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
          {lang === 'fa'
            ? `${scoreCount} پاسخ صحیح از ${attempts} تلاش · +${10 + scoreCount * 3} XP`
            : `${scoreCount} correct out of ${attempts} · +${10 + scoreCount * 3} XP`}
        </p>
        <button
          onClick={onExit}
          className="w-full min-h-[48px] rounded-xl bg-indigo-600 text-white text-sm font-semibold"
        >
          {lang === 'fa' ? 'بازگشت' : 'Back'}
        </button>
      </div>
    );
  }

  const current = rounds[roundIdx % rounds.length];

  const pick = (opt: string) => {
    setAttempts((a) => a + 1);
    if (opt === current.target.meaningFa) {
      setScoreCount((s) => s + 1);
    }
    setRoundIdx((i) => i + 1);
  };

  return (
    <div className="max-w-lg mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
      <div className="flex items-center justify-between text-sm font-bold tabular-nums">
        <span className="text-rose-600 dark:text-rose-400">{secondsLeft}s</span>
        <span className="text-emerald-600 dark:text-emerald-400">
          {scoreCount} {lang === 'fa' ? 'امتیاز' : 'hits'}
        </span>
      </div>

      <div className="py-4 text-center">
        <h3 className="text-2xl font-bold font-en text-slate-900 dark:text-slate-100">
          {current.target.word}
        </h3>
        <p className="text-xs font-ipa text-slate-500 mt-1">{current.target.phonetic}</p>
      </div>

      <div className="space-y-2.5">
        {current.options.map((opt) => (
          <button
            key={opt}
            onClick={() => pick(opt)}
            className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 text-sm font-medium text-start"
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
};
