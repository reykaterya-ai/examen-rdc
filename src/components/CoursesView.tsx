import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Download,
  FileText,
  HelpCircle,
  Lock,
  PlayCircle,
  Trash2,
} from 'lucide-react';
import { getOptionCode, OPTION_CATALOG, SECTION_GROUPS } from '../lib/exetatCatalog';
import { formatCdf, formatUsd } from '../lib/formatters';
import type { AppSettings, Chapter, CourseSubject, EducationSection, OptionSection } from '../types/exetat';
import { MiniVideoLesson } from './MiniVideoLesson';

interface CoursesViewProps {
  courses: CourseSubject[];
  settings: AppSettings;
  isSubscribed: boolean;
  offlineCourseIds: string[];
  onDownloadCourse: (course: CourseSubject) => void;
  onRemoveOfflineCourse: (courseId: string) => void;
  onOpenSubscribe: () => void;
}

export const CoursesView: React.FC<CoursesViewProps> = ({
  courses,
  settings,
  isSubscribed,
  offlineCourseIds,
  onDownloadCourse,
  onRemoveOfflineCourse,
  onOpenSubscribe,
}) => {
  const [selectedSection, setSelectedSection] = useState<'Toutes' | Exclude<EducationSection, 'Tronc commun'>>('Toutes');
  const [selectedOption, setSelectedOption] = useState<OptionSection>('Toutes');
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [chapterTab, setChapterTab] = useState<'cours' | 'video' | 'resume' | 'exercices'>('cours');
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});

  const visibleOptions =
    selectedSection === 'Toutes'
      ? OPTION_CATALOG
      : OPTION_CATALOG.filter((o) => o.section === selectedSection);

  const visibleOptionValues = new Set<OptionSection>(visibleOptions.map((o) => o.value));

  const filteredCourses = courses.filter((c) => {
    if (selectedOption !== 'Toutes') {
      return c.option === selectedOption || c.option === 'Toutes';
    }
    if (selectedSection !== 'Toutes') {
      return visibleOptionValues.has(c.option) || c.option === 'Toutes';
    }
    return true;
  });

  const activeCourse = courses.find((c) => c.id === activeCourseId) ?? null;
  const activeChapter: Chapter | null =
    activeCourse?.chapters.find((ch) => ch.id === activeChapterId) ??
    activeCourse?.chapters[0] ??
    null;

  if (activeCourse && activeChapter) {
    const isLocked = !isSubscribed && !activeChapter.isFreePreview;
    const isOfflineReady = offlineCourseIds.includes(activeCourse.id);

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveCourseId(null);
              setActiveChapterId(null);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Toutes les matières</span>
          </button>

          <button
            type="button"
            onClick={() =>
              isOfflineReady
                ? onRemoveOfflineCourse(activeCourse.id)
                : onDownloadCourse(activeCourse)
            }
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-medium transition-colors ${
              isOfflineReady
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {isOfflineReady ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Disponible hors ligne</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4 text-blue-700" />
                <span>Télécharger ({activeCourse.estimatedSizeKb} Ko)</span>
              </>
            )}
          </button>
        </div>

        {/* Desktop 2-column chapter selector + reader */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="pb-3 border-b border-slate-100">
              <p className="text-xs text-slate-500 font-mono tabular-nums">
                Code {activeCourse.optionCode || getOptionCode(activeCourse.option)} · {activeCourse.option} · {activeCourse.chapters.length} chapitres
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">{activeCourse.title}</h2>
            </div>

            <div className="mt-3 space-y-1.5">
              {activeCourse.chapters.map((ch) => {
                const locked = !isSubscribed && !ch.isFreePreview;
                const selected = ch.id === activeChapter.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setActiveChapterId(ch.id);
                      setChapterTab('cours');
                    }}
                    className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      selected
                        ? 'bg-blue-50 text-blue-950 font-medium'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500 font-mono tabular-nums">
                        Chapitre {ch.number} · {ch.durationMinutes} min
                      </div>
                      <div className="truncate text-sm font-medium">{ch.title}</div>
                    </div>
                    {locked ? (
                      <Lock className="h-4 w-4 shrink-0 text-amber-600" />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          <section className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="border-b border-slate-100 pb-4">
              <div className="text-xs text-slate-500">
                Chapitre {activeChapter.number} · {activeChapter.durationMinutes} min · Vidéo{' '}
                {activeChapter.videoDurationLabel}
                {activeChapter.isFreePreview ? ' · Aperçu gratuit' : ''}
              </div>
              <h3 className="mt-1 text-xl sm:text-2xl font-bold text-slate-900">
                {activeChapter.title}
              </h3>

              {/* Chapter mode tabs */}
              <div className="mt-4 flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
                {(
                  [
                    { id: 'cours', label: 'Cours', icon: BookOpen },
                    { id: 'video', label: 'Vidéo courte', icon: PlayCircle },
                    { id: 'resume', label: 'Résumé', icon: FileText },
                    { id: 'exercices', label: 'Exercices', icon: HelpCircle },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setChapterTab(tab.id)}
                      className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        chapterTab === tab.id
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {isLocked ? (
              <div className="py-10 text-center max-w-md mx-auto space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                  <Lock className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900">Chapitre complet verrouillé</h4>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed tabular-nums">
                    Activez votre abonnement de <strong>{formatUsd(settings.subscriptionUsd)} ou {formatCdf(settings.subscriptionUsd * settings.usdToCdf)} par mois</strong> pour débloquer tous les chapitres, vidéos courtes et le téléchargement hors ligne.
                  </p>
                  <p className="mt-1 text-xs font-medium text-amber-700">
                    Paiement mobile money bientôt disponible
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenSubscribe}
                  className="min-h-[48px] rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors tabular-nums"
                >
                  Débloquer ({formatUsd(settings.subscriptionUsd)} / {formatCdf(settings.subscriptionUsd * settings.usdToCdf)})
                </button>
              </div>
            ) : (
              <div className="mt-5">
                {chapterTab === 'cours' && (
                  <div className="space-y-4 text-[15px] leading-relaxed text-slate-700 max-w-prose">
                    {activeChapter.lessonText.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                )}

                {chapterTab === 'video' && (
                  <MiniVideoLesson
                    chapterTitle={activeChapter.title}
                    durationLabel={activeChapter.videoDurationLabel}
                    slides={activeChapter.videoSlides}
                  />
                )}

                {chapterTab === 'resume' && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-slate-900">
                      Points essentiels à mémoriser pour l'Exetat
                    </h4>
                    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50">
                      {activeChapter.summaryPoints.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 px-4 py-3 text-sm text-slate-800 leading-relaxed"
                        >
                          <span className="font-mono text-xs font-semibold text-blue-700 mt-0.5 tabular-nums">
                            0{idx + 1}.
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {chapterTab === 'exercices' && (
                  <div className="space-y-4">
                    {activeChapter.exercises.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        Aucun exercice supplémentaire dans ce chapitre. Passez à l'onglet Questions pour vous entraîner.
                      </p>
                    ) : (
                      activeChapter.exercises.map((ex, idx) => (
                        <div
                          key={ex.id}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
                        >
                          <div className="text-xs font-mono text-slate-500">
                            Exercice {idx + 1}
                          </div>
                          <p className="text-sm font-medium text-slate-900 leading-relaxed">
                            {ex.question}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedHints((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                              }
                              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            >
                              {revealedHints[ex.id] ? 'Masquer l’indice' : 'Voir un indice'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedSolutions((prev) => ({
                                  ...prev,
                                  [ex.id]: !prev[ex.id],
                                }))
                              }
                              className="min-h-[40px] rounded-lg bg-blue-700 px-3 text-xs font-medium text-white hover:bg-blue-800"
                            >
                              {revealedSolutions[ex.id] ? 'Masquer la solution' : 'Voir le corrigé'}
                            </button>
                          </div>

                          {revealedHints[ex.id] && (
                            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                              <strong>Indice :</strong> {ex.hint}
                            </div>
                          )}

                          {revealedSolutions[ex.id] && (
                            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-950 leading-relaxed">
                              <strong>Corrigé :</strong> {ex.solution}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Cours et Chapitres</h2>
          <p className="mt-1 text-sm text-slate-600">
            Programme officiel de 6e des Humanités · Texte léger, vidéos courtes et résumés hors ligne.
          </p>
        </div>
      </div>

      {/* Interactive Section & Option Filter */}
      <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3">
        <div className="flex flex-wrap gap-1.5">
          {(['Toutes', ...SECTION_GROUPS.map((g) => g.section)] as const).map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => {
                setSelectedSection(sec);
                setSelectedOption('Toutes');
              }}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedSection === sec
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {sec === 'Toutes' ? `Toutes les sections (${OPTION_CATALOG.length})` : sec}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-slate-100">
          <label htmlFor="courses-option-select" className="text-xs font-medium text-slate-600 shrink-0">
            Filtrer par option :
          </label>
          <select
            id="courses-option-select"
            value={selectedOption}
            onChange={(e) => setSelectedOption(e.target.value as OptionSection)}
            className="min-h-[42px] w-full sm:max-w-sm rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            <option value="Toutes">
              Toutes les options ({filteredCourses.length} matières)
            </option>
            {(selectedSection === 'Toutes' ? SECTION_GROUPS : SECTION_GROUPS.filter((g) => g.section === selectedSection)).map(
              (grp) => (
                <optgroup key={grp.section} label={grp.section}>
                  {grp.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.code} · {opt.label}
                    </option>
                  ))}
                </optgroup>
              )
            )}
          </select>
        </div>
      </div>

      {/* Subject Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCourses.map((course) => {
          const isOffline = offlineCourseIds.includes(course.id);
          const freeCount = course.chapters.filter((ch) => ch.isFreePreview).length;
          return (
            <article
              key={course.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
            >
              <div>
                <div className="text-xs text-slate-500 font-mono tabular-nums">
                  Code {course.optionCode || getOptionCode(course.option)} · {course.option} · {course.chapters.length} chapitres · {course.estimatedSizeKb} Ko
                </div>
                <h3 className="mt-1.5 text-lg font-bold text-slate-900">{course.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {course.shortDescription}
                </p>
                {!isSubscribed && (
                  <p className="mt-3 text-xs font-medium text-blue-700">
                    {freeCount} chapitre{freeCount > 1 ? 's' : ''} en accès libre
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setActiveCourseId(course.id);
                    setActiveChapterId(course.chapters[0]?.id ?? null);
                    setChapterTab('cours');
                  }}
                  className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-blue-700 px-3 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Ouvrir le cours</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    isOffline ? onRemoveOfflineCourse(course.id) : onDownloadCourse(course)
                  }
                  aria-label={
                    isOffline
                      ? `Retirer ${course.title} du mode hors ligne`
                      : `Télécharger ${course.title} pour le mode hors ligne`
                  }
                  title={isOffline ? 'Retirer du hors-ligne' : 'Télécharger hors-ligne'}
                  className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-colors ${
                    isOffline
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {isOffline ? <Trash2 className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
