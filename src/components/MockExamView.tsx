import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, Play, RotateCcw, XCircle } from 'lucide-react';
import { getOptionCode, SECTION_GROUPS } from '../lib/exetatCatalog';
import { formatDurationClock } from '../lib/formatters';
import type { CourseSubject, ExamAttemptAnswer, OptionSection, Question } from '../types/exetat';

interface MockExamViewProps {
  courses: CourseSubject[];
  questions: Question[];
  isSubscribed: boolean;
  onSaveAttempt: (attempt: {
    type: 'mock_exam';
    subjectId: string;
    title: string;
    score: number;
    total: number;
    durationSeconds: number;
    answers: ExamAttemptAnswer[];
  }) => void;
  onOpenSubscribe: () => void;
}

export const MockExamView: React.FC<MockExamViewProps> = ({
  courses,
  questions,
  isSubscribed,
  onSaveAttempt,
  onOpenSubscribe,
}) => {
  const [selectedOption, setSelectedOption] = useState<OptionSection>('Toutes');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [questionCount, setQuestionCount] = useState<number>(isSubscribed ? 10 : 5);
  const [phase, setPhase] = useState<'setup' | 'running' | 'results'>('setup');
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedMap, setSelectedMap] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [totalDurationSec, setTotalDurationSec] = useState(0);

  const visibleCourses = useMemo(() => {
    if (selectedOption === 'Toutes') return courses;
    return courses.filter((c) => c.option === selectedOption || c.option === 'Toutes');
  }, [courses, selectedOption]);

  const availablePool = useMemo(() => {
    return questions.filter((q) => {
      const optionOk =
        selectedOption === 'Toutes' || q.option === selectedOption || q.option === 'Toutes';
      const subjectOk = selectedSubject === 'all' || q.subjectId === selectedSubject;
      return optionOk && subjectOk;
    });
  }, [questions, selectedOption, selectedSubject]);

  const startExam = () => {
    const pool = [...availablePool];
    if (pool.length === 0) return;
    // Shuffle deterministically/randomly
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const chosen = pool.slice(0, Math.min(questionCount, pool.length));
    const duration = chosen.length * 75; // 1m15s per Exetat question
    setExamQuestions(chosen);
    setSelectedMap({});
    setCurrentIdx(0);
    setTotalDurationSec(duration);
    setSecondsLeft(duration);
    setPhase('running');
  };

  const finishExam = () => {
    if (phase !== 'running') return;
    const elapsed = Math.max(5, totalDurationSec - secondsLeft);
    const answerRecords: ExamAttemptAnswer[] = examQuestions.map((q) => {
      const sel = selectedMap[q.id] ?? null;
      return {
        questionId: q.id,
        selectedIndex: sel,
        correctIndex: q.correctIndex,
        isCorrect: sel === q.correctIndex,
      };
    });
    const score = answerRecords.filter((a) => a.isCorrect).length;
    const subjTitle =
      selectedSubject === 'all'
        ? 'Examen Blanc Complet'
        : `Examen Blanc · ${
            courses.find((c) => c.id === selectedSubject)?.title ?? 'Matière'
          }`;

    onSaveAttempt({
      type: 'mock_exam',
      subjectId: selectedSubject,
      title: subjTitle,
      score,
      total: examQuestions.length,
      durationSeconds: elapsed,
      answers: answerRecords,
    });
    setPhase('results');
  };

  useEffect(() => {
    if (phase !== 'running') return;
    if (secondsLeft <= 0) {
      finishExam();
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, secondsLeft]);

  if (phase === 'running' && examQuestions[currentIdx]) {
    const q = examQuestions[currentIdx];
    const isLowTime = secondsLeft <= 60;

    return (
      <div className="space-y-5">
        {/* Sticky Exam Timer Header */}
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
          <div>
            <div className="text-xs text-slate-500">
              Question {currentIdx + 1} sur {examQuestions.length} · {q.subjectTitle}
            </div>
            <div className="mt-1 h-1.5 w-36 sm:w-52 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-blue-700 transition-all"
                style={{
                  width: `${Math.round(((currentIdx + 1) / examQuestions.length) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 font-mono text-sm font-bold tabular-nums ${
              isLowTime
                ? 'border-red-300 bg-red-50 text-red-700'
                : 'border-slate-200 bg-slate-50 text-slate-900'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>{formatDurationClock(secondsLeft)}</span>
          </div>
        </div>

        {/* Question Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div className="text-xs text-slate-500 font-mono tabular-nums">
            Code {q.optionCode || getOptionCode(q.option)} · {q.chapterTitle} · {q.year} ·{' '}
            {q.sourceType === 'officiel_verifie' ? 'Officiel vérifié' : 'Entraînement'}
          </div>
          <h3 className="text-lg font-bold text-slate-900 leading-snug">{q.prompt}</h3>

          <div className="space-y-2.5">
            {q.choices.map((choice, idx) => {
              const selected = selectedMap[q.id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedMap((prev) => ({ ...prev, [q.id]: idx }))}
                  className={`flex min-h-[52px] w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                    selected
                      ? 'border-blue-700 bg-blue-50 text-blue-950 font-semibold'
                      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-mono text-xs font-bold">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span>{choice}</span>
                </button>
              );
            })}
          </div>

          {/* Question Navigator Pills (Interactive Buttons) */}
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
            {examQuestions.map((item, idx) => {
              const answered = selectedMap[item.id] !== undefined;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-9 min-w-[36px] rounded-lg px-2 font-mono text-xs font-medium tabular-nums ${
                    idx === currentIdx
                      ? 'bg-blue-700 text-white'
                      : answered
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="min-h-[44px] rounded-xl border border-slate-200 px-4 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Précédente
            </button>

            {currentIdx + 1 < examQuestions.length ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => i + 1)}
                className="min-h-[44px] rounded-xl bg-blue-700 px-5 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Question suivante
              </button>
            ) : (
              <button
                type="button"
                onClick={finishExam}
                className="min-h-[44px] rounded-xl bg-emerald-600 px-5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Terminer et corriger
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'results') {
    const score = examQuestions.filter((q) => selectedMap[q.id] === q.correctIndex).length;
    const total = examQuestions.length;
    const pct = Math.round((score / Math.max(1, total)) * 100);
    const noteSur20 = ((score / Math.max(1, total)) * 20).toFixed(1).replace('.', ',');
    const passed = pct >= 50;

    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
                  passed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}
              >
                <Award className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Correction automatique terminée</p>
                <h2 className="text-2xl font-bold text-slate-900 tabular-nums">
                  {pct}% · Note {noteSur20}/20
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  {passed
                    ? 'Félicitations ! Vous dépassez le seuil de réussite de 50%.'
                    : 'Continuez vos révisions sur les chapitres ci-dessous pour atteindre 50% et plus.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Nouvel examen blanc</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-bold text-slate-900">Corrigé détaillé</h3>
          {examQuestions.map((q, idx) => {
            const sel = selectedMap[q.id];
            const ok = sel === q.correctIndex;
            return (
              <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500">
                    Question {idx + 1} · {q.subjectTitle}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      ok ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    <span>{ok ? 'Correct' : 'À revoir'}</span>
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900">{q.prompt}</p>
                <p className="text-xs text-slate-600">
                  Votre réponse :{' '}
                  <strong>
                    {sel !== undefined ? q.choices[sel] : 'Aucune réponse'}
                  </strong>{' '}
                  · Bonne réponse :{' '}
                  <strong className="text-emerald-800">{q.choices[q.correctIndex]}</strong>
                </p>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {q.explanation}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Examens blancs chronométrés</h2>
        <p className="mt-1 text-sm text-slate-600">
          Simulez les conditions réelles de l'Examen d'État avec chronomètre et correction automatique instantanée.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div>
            <label htmlFor="exam-option" className="block text-xs font-medium text-slate-700 mb-1.5">
              Section / Option Exetat
            </label>
            <select
              id="exam-option"
              value={selectedOption}
              onChange={(e) => {
                setSelectedOption(e.target.value as OptionSection);
                setSelectedSubject('all');
              }}
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="Toutes">Toutes les options ({questions.length} items)</option>
              {SECTION_GROUPS.map((grp) => (
                <optgroup key={grp.section} label={grp.section}>
                  {grp.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.code} · {opt.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="exam-subject" className="block text-xs font-medium text-slate-700 mb-1.5">
              Choisir la matière de l'épreuve
            </label>
            <select
              id="exam-subject"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="all">
                Examen complet de l'option ({availablePool.length} items disponibles)
              </option>
              {visibleCourses.map((c) => {
                const count = questions.filter((q) => q.subjectId === c.id).length;
                return (
                  <option key={c.id} value={c.id}>
                    {c.title} ({count} items disponibles)
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              Format de l'épreuve chronométrée
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[5, 10, 15].map((num) => {
                const locked = !isSubscribed && num > 5;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => (locked ? onOpenSubscribe() : setQuestionCount(num))}
                    className={`min-h-[52px] rounded-xl border p-2.5 text-center transition-colors ${
                      questionCount === num && !locked
                        ? 'border-blue-700 bg-blue-50 text-blue-950 font-semibold'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-mono text-sm font-bold tabular-nums">
                      {num} QCM
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {locked ? 'Abonnés' : `${Math.round((num * 75) / 60)} min`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={availablePool.length === 0}
            onClick={startExam}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50 transition-colors"
          >
            <Play className="h-4 w-4" />
            <span>Démarrer l'examen blanc</span>
          </button>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900">Comment fonctionne la notation ?</h3>
          <ul className="space-y-3 text-sm text-slate-600">
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-xs font-bold text-blue-700 mt-0.5">01.</span>
              <span>Le chronomètre démarre dès le premier item (1 min 15 s par question).</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-xs font-bold text-blue-700 mt-0.5">02.</span>
              <span>À la fin du temps ou après soumission, le corrigé affiche la note en % et sur 20.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-xs font-bold text-blue-700 mt-0.5">03.</span>
              <span>Les résultats restent enregistrés même en mode hors ligne et se synchronisent ensuite.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
