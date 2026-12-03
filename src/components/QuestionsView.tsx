import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  FileCheck2,
  Lock,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { EXAM_YEARS, getOptionCode, SECTION_GROUPS } from '../lib/exetatCatalog';
import { formatCdf, formatUsd } from '../lib/formatters';
import type {
  AppSettings,
  CourseSubject,
  ExamAttemptAnswer,
  OptionSection,
  PastExamSession,
  Question,
  QuestionSourceType,
} from '../types/exetat';

interface QuestionsViewProps {
  courses: CourseSubject[];
  questions: Question[];
  pastExams: PastExamSession[];
  settings: AppSettings;
  isSubscribed: boolean;
  onSaveAttempt: (attempt: {
    type: 'quiz';
    subjectId: string;
    title: string;
    score: number;
    total: number;
    durationSeconds: number;
    answers?: ExamAttemptAnswer[];
  }) => void;
  onOpenSubscribe: () => void;
}

export const QuestionsView: React.FC<QuestionsViewProps> = ({
  courses,
  questions,
  pastExams,
  settings,
  isSubscribed,
  onSaveAttempt,
  onOpenSubscribe,
}) => {
  const [selectedOption, setSelectedOption] = useState<OptionSection>('Toutes');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedSource, setSelectedSource] = useState<'all' | QuestionSourceType>('all');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());

  const availableYears = useMemo(() => {
    const yearSet = new Set<string>([...EXAM_YEARS]);
    for (const q of questions) {
      if (q.year) yearSet.add(q.year);
    }
    for (const exam of pastExams) {
      if (exam.year) yearSet.add(exam.year);
    }
    return Array.from(yearSet).sort((a, b) => b.localeCompare(a));
  }, [questions, pastExams]);

  const visibleCourses = useMemo(() => {
    if (selectedOption === 'Toutes') return courses;
    return courses.filter((c) => c.option === selectedOption || c.option === 'Toutes');
  }, [courses, selectedOption]);

  const matchingPastExams = useMemo(() => {
    return pastExams.filter((exam) => {
      const optionOk =
        selectedOption === 'Toutes' || exam.option === selectedOption || exam.option === 'Toutes';
      const yearOk = selectedYear === 'all' || exam.year === selectedYear;
      const subjectOk =
        selectedSubject === 'all' || exam.subjectId === 'all' || exam.subjectId === selectedSubject;
      return optionOk && yearOk && subjectOk;
    });
  }, [pastExams, selectedOption, selectedYear, selectedSubject]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const optionOk =
        selectedOption === 'Toutes' || q.option === selectedOption || q.option === 'Toutes';
      const yearOk = selectedYear === 'all' || q.year === selectedYear;
      const subjectOk = selectedSubject === 'all' || q.subjectId === selectedSubject;
      const qSource = q.sourceType ?? 'entrainement';
      const sourceOk = selectedSource === 'all' || qSource === selectedSource;
      return optionOk && yearOk && subjectOk && sourceOk;
    });
  }, [questions, selectedOption, selectedYear, selectedSubject, selectedSource]);

  const answeredCount = filteredQuestions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = filteredQuestions.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  const totalCount = filteredQuestions.length;
  const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const noteSur20 =
    totalCount > 0 ? ((correctCount / totalCount) * 20).toFixed(1).replace('.', ',') : '0,0';

  const resetSessionState = () => {
    setAnswers({});
    setQuizSubmitted(false);
    setSavedNotice(null);
    setStartedAt(Date.now());
  };

  const handleSelectChoice = (questionId: string, choiceIdx: number) => {
    if (quizSubmitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: choiceIdx }));
  };

  const handleValidateQuiz = () => {
    if (filteredQuestions.length === 0 || answeredCount === 0 || quizSubmitted) return;
    setQuizSubmitted(true);

    const subjTitle =
      selectedSubject === 'all'
        ? selectedOption === 'Toutes'
          ? 'Toutes matières'
          : `${getOptionCode(selectedOption)} · ${selectedOption}`
        : courses.find((c) => c.id === selectedSubject)?.title ?? 'Matière';

    const yearSuffix = selectedYear === 'all' ? 'Toutes années' : `Session ${selectedYear}`;
    const duration = Math.max(10, Math.round((Date.now() - startedAt) / 1000));

    const answerRecords: ExamAttemptAnswer[] = filteredQuestions.map((q) => {
      const sel = answers[q.id] ?? null;
      return {
        questionId: q.id,
        selectedIndex: sel,
        correctIndex: q.correctIndex,
        isCorrect: sel === q.correctIndex,
      };
    });

    onSaveAttempt({
      type: 'quiz',
      subjectId: selectedSubject,
      title: `Quiz ${subjTitle} · ${yearSuffix}`,
      score: correctCount,
      total: filteredQuestions.length,
      durationSeconds: duration,
      answers: answerRecords,
    });
    setSavedNotice(
      `Résultat enregistré : ${correctCount}/${filteredQuestions.length} (${pct}%)`
    );
  };

  const handleApplyPastExam = (exam: PastExamSession) => {
    setSelectedOption(exam.option);
    setSelectedYear(exam.year);
    setSelectedSubject(exam.subjectId === 'all' ? 'all' : exam.subjectId);
    if (exam.isVerifiedOfficial) {
      setSelectedSource('all');
    }
    resetSessionState();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Quiz & Anciens Examens d'État
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Sélectionnez votre code d'option, l'année et la matière, répondez au QCM puis validez pour obtenir la correction détaillée.
          </p>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <span className="font-mono font-semibold tabular-nums text-slate-900">
            {quizSubmitted
              ? `Score : ${correctCount}/${totalCount} (${pct}%)`
              : `Répondu : ${answeredCount}/${totalCount}`}
          </span>
          <button
            type="button"
            onClick={resetSessionState}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Recommencer</span>
          </button>
        </div>
      </div>

      {/* 4-Column Filter Bar: Option+Code, Year, Subject, Source */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-slate-200 bg-white p-3.5">
        <div>
          <label htmlFor="q-option-select" className="block text-xs font-medium text-slate-600 mb-1">
            Option & Code EPST
          </label>
          <select
            id="q-option-select"
            value={selectedOption}
            onChange={(e) => {
              setSelectedOption(e.target.value as OptionSection);
              setSelectedSubject('all');
              resetSessionState();
            }}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            <option value="Toutes">000 · Toutes les options ({questions.length} QCM)</option>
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
          <label htmlFor="q-year-select" className="block text-xs font-medium text-slate-600 mb-1">
            Année d'examen
          </label>
          <select
            id="q-year-select"
            value={selectedYear}
            onChange={(e) => {
              setSelectedYear(e.target.value);
              resetSessionState();
            }}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none font-mono"
          >
            <option value="all">Toutes les années (2022 – 2025)</option>
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                Session {yr}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="q-subject-select" className="block text-xs font-medium text-slate-600 mb-1">
            Matière
          </label>
          <select
            id="q-subject-select"
            value={selectedSubject}
            onChange={(e) => {
              setSelectedSubject(e.target.value);
              resetSessionState();
            }}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">Toutes les matières de l'option</option>
            {visibleCourses.map((course) => {
              const count = questions.filter((q) => q.subjectId === course.id).length;
              return (
                <option key={course.id} value={course.id}>
                  {course.title} ({count})
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label htmlFor="q-source-select" className="block text-xs font-medium text-slate-600 mb-1">
            Type de série
          </label>
          <select
            id="q-source-select"
            value={selectedSource}
            onChange={(e) => {
              setSelectedSource(e.target.value as 'all' | QuestionSourceType);
              resetSessionState();
            }}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">Tous les items disponibles</option>
            <option value="officiel_verifie">Officiels vérifiés uniquement</option>
            <option value="entrainement">Séries d'entraînement</option>
          </select>
        </div>
      </div>

      {/* Matching Past Exam Archives */}
      {matchingPastExams.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              Sessions et anciens sujets répertoriés ({matchingPastExams.length})
            </h3>
            <p className="text-[11px] text-slate-500">
              Chaque sujet indique s'il s'agit d'un cahier officiel vérifié ou d'une série d'entraînement.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {matchingPastExams.slice(0, 8).map((exam) => (
              <button
                key={exam.id}
                type="button"
                onClick={() => handleApplyPastExam(exam)}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left hover:border-blue-400 hover:bg-blue-50/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-slate-600 tabular-nums">
                    <span>
                      {exam.year} · Code {exam.optionCode}
                    </span>
                    <span
                      className={
                        exam.isVerifiedOfficial
                          ? 'font-semibold text-emerald-700'
                          : 'font-medium text-slate-500'
                      }
                    >
                      {exam.isVerifiedOfficial ? 'Officiel vérifié' : 'Entraînement'}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-slate-900 line-clamp-2">
                    {exam.title}
                  </div>
                </div>
                <div className="mt-2 text-[11px] text-slate-500 line-clamp-1">
                  {exam.subjectTitle} · {exam.sessionType}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {!isSubscribed && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <div className="flex items-start gap-2.5">
            <Lock className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
            <div>
              <p className="text-xs sm:text-sm tabular-nums">
                Mode aperçu : vous voyez les questions gratuites. L'abonnement à{' '}
                <strong>
                  {formatUsd(settings.subscriptionUsd)} ou{' '}
                  {formatCdf(settings.subscriptionUsd * settings.usdToCdf)} par mois
                </strong>{' '}
                débloque toute la banque d'items Exetat.
              </p>
              <p className="mt-0.5 text-xs font-medium text-amber-800">
                Paiement mobile money bientôt disponible
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSubscribe}
            className="min-h-[40px] shrink-0 rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
          >
            Tout débloquer
          </button>
        </div>
      )}

      {/* Quiz Result Banner once submitted */}
      {quizSubmitted && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                  pct >= 50
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                <Award className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Résultat automatique du quiz</p>
                <h3 className="text-xl font-bold text-slate-900 font-mono tabular-nums">
                  {correctCount}/{totalCount} · {pct}% · Note {noteSur20}/20
                </h3>
                {savedNotice && (
                  <p className="mt-0.5 text-xs font-medium text-emerald-700">{savedNotice}</p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={resetSessionState}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Refaire ce quiz</span>
            </button>
          </div>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-4">
        {filteredQuestions.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Aucune question disponible pour ces filtres. Essayez une autre année ou sélectionnez « Toutes les années ».
          </div>
        ) : (
          filteredQuestions.map((q, idx) => {
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctIndex;
            const isVerified = q.sourceType === 'officiel_verifie';

            return (
              <article
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">
                    Question {idx + 1} · {q.subjectTitle} · {q.chapterTitle}
                  </span>
                  <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                    <span>
                      Code {q.optionCode || getOptionCode(q.option)} · {q.year}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`inline-flex items-center gap-1 font-sans font-semibold ${
                        isVerified ? 'text-emerald-700' : 'text-slate-600'
                      }`}
                    >
                      {isVerified ? (
                        <ShieldCheck className="h-3.5 w-3.5" />
                      ) : (
                        <FileCheck2 className="h-3.5 w-3.5" />
                      )}
                      {isVerified ? 'Officiel vérifié' : 'Entraînement'}
                    </span>
                  </div>
                </div>

                <h3 className="text-base font-semibold text-slate-900 leading-snug">
                  {q.prompt}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.choices.map((choice, cIdx) => {
                    const isThisChosen = chosen === cIdx;
                    const isThisCorrect = q.correctIndex === cIdx;

                    let btnClass =
                      'border-slate-200 bg-white text-slate-800 hover:bg-slate-50';

                    if (!quizSubmitted) {
                      if (isThisChosen) {
                        btnClass = 'border-blue-700 bg-blue-50 text-blue-950 font-semibold';
                      }
                    } else {
                      if (isThisCorrect) {
                        btnClass =
                          'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium';
                      } else if (isThisChosen) {
                        btnClass = 'border-red-400 bg-red-50 text-red-950';
                      } else {
                        btnClass = 'border-slate-200 bg-slate-50 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={cIdx}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() => handleSelectChoice(q.id, cIdx)}
                        className={`flex min-h-[48px] items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${btnClass}`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="font-mono text-xs font-semibold opacity-75">
                            {String.fromCharCode(65 + cIdx)}.
                          </span>
                          <span>{choice}</span>
                        </span>
                        {quizSubmitted && isThisCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        )}
                        {quizSubmitted && isThisChosen && !isThisCorrect && (
                          <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {quizSubmitted && (
                  <div
                    className={`rounded-xl border p-3.5 text-xs sm:text-sm leading-relaxed space-y-1 ${
                      isCorrect
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    <p className="font-semibold">
                      {chosen === undefined
                        ? `Aucune réponse choisie — Bonne réponse : ${String.fromCharCode(
                            65 + q.correctIndex
                          )}. ${q.choices[q.correctIndex]}`
                        : isCorrect
                          ? 'Bonne réponse !'
                          : `Bonne réponse : ${String.fromCharCode(65 + q.correctIndex)}. ${
                              q.choices[q.correctIndex]
                            }`}
                    </p>
                    <p>{q.explanation}</p>
                    {q.sourceReference && (
                      <p className="text-[11px] text-slate-500 pt-1">
                        Source : {q.sourceReference}
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      {/* Bottom Validation Bar */}
      {filteredQuestions.length > 0 && !quizSubmitted && (
        <div className="sticky bottom-20 lg:bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md p-4 shadow-sm">
          <div className="text-sm text-slate-700">
            Progression du quiz :{' '}
            <strong className="font-mono tabular-nums">
              {answeredCount}/{totalCount} question{totalCount > 1 ? 's' : ''} répondue
              {answeredCount > 1 ? 's' : ''}
            </strong>
          </div>
          <button
            type="button"
            disabled={answeredCount === 0}
            onClick={handleValidateQuiz}
            className="min-h-[46px] rounded-xl bg-blue-700 px-5 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50 transition-colors"
          >
            Valider mes réponses
          </button>
        </div>
      )}
    </div>
  );
};
