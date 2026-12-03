import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  HelpCircle,
  Home,
  Mail,
  ShieldCheck,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { CoursesView } from './components/CoursesView';
import { EmailAuthModal } from './components/EmailAuthModal';
import { MobileMoneyModal } from './components/MobileMoneyModal';
import { MockExamView } from './components/MockExamView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProgressOfflineView } from './components/ProgressOfflineView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { QuestionsView } from './components/QuestionsView';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { OPTION_CATALOG } from './lib/exetatCatalog';
import { formatCdf, formatUsd } from './lib/formatters';
import {
  clearOfflinePack,
  clearPendingAttempts,
  estimateOfflineSizeKb,
  loadOfflineState,
  queueLocalAttempt,
  removeCourseOffline,
  saveAllOffline,
  saveCourseOffline,
  type OfflinePackState,
} from './lib/offlineDb';
import type {
  AppSettings,
  BootstrapPayload,
  CourseSubject,
  ExamAttempt,
  ExamAttemptAnswer,
  PastExamSession,
  PaymentRecord,
  Question,
  StudentUser,
} from './types/exetat';

type NavSection = 'home' | 'courses' | 'questions' | 'exam' | 'progress' | 'admin';

const DEFAULT_SETTINGS: AppSettings = {
  usdToCdf: 2500,
  subscriptionUsd: 2,
  subscriptionDurationDays: 30,
  updatedAt: new Date().toISOString(),
};

export default function App() {
  const browserOnline = useOnlineStatus();
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const isOffline = !browserOnline || simulatedOffline;

  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<StudentUser | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [courses, setCourses] = useState<CourseSubject[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [pastExams, setPastExams] = useState<PastExamSession[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroImgError, setHeroImgError] = useState(false);
  const [bannerImgError, setBannerImgError] = useState(false);

  const [offlinePack, setOfflinePack] = useState<OfflinePackState>({
    courses: {},
    questions: [],
    settings: null,
    pendingAttempts: [],
    localAttempts: [],
    downloadedAt: null,
  });

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3500);
  }, []);

  const refreshBootstrap = useCallback(
    async (tokenOverride?: string | null) => {
      const tokenToUse = tokenOverride !== undefined ? tokenOverride : authToken;
      try {
        const res = await fetch('/api/bootstrap', {
          headers: tokenToUse ? { Authorization: `Bearer ${tokenToUse}` } : {},
        });
        if (!res.ok) throw new Error('Bootstrap failed');
        const data: BootstrapPayload = await res.json();
        setSettings(data.settings);
        setUser(data.user);
        setCourses(data.courses);
        setQuestions(data.questions);
        setPastExams(data.pastExams ?? []);
        setAttempts(data.attempts);
        setPayments(data.payments);
      } catch {
        // Fallback to IndexedDB offline pack when network is unreachable
        const cached = await loadOfflineState();
        const cachedCourses = Object.values(cached.courses);
        if (cachedCourses.length > 0) {
          setCourses(cachedCourses);
          setQuestions(cached.questions);
          if (cached.settings) setSettings(cached.settings);
        }
      } finally {
        setLoading(false);
      }
    },
    [authToken]
  );

  useEffect(() => {
    loadOfflineState().then(setOfflinePack);
    refreshBootstrap(null);
  }, []);

  // Flush pending offline attempts when online and signed in
  useEffect(() => {
    if (isOffline || !authToken || offlinePack.pendingAttempts.length === 0) return;

    const syncPending = async () => {
      for (const item of offlinePack.pendingAttempts) {
        try {
          const res = await fetch('/api/attempts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${authToken}`,
            },
            body: JSON.stringify(item),
          });
          if (res.ok) {
            const { attempt } = await res.json();
            setAttempts((prev) => [attempt, ...prev]);
          }
        } catch {
          return;
        }
      }
      const updated = await clearPendingAttempts();
      setOfflinePack(updated);
      notify('Notes hors ligne synchronisées avec votre compte.');
    };

    syncPending();
  }, [isOffline, authToken, offlinePack.pendingAttempts.length]);

  const isSubscribed = useMemo(() => {
    if (!user || user.subscriptionStatus !== 'active') return false;
    if (!user.subscriptionExpiresAt) return true;
    return new Date(user.subscriptionExpiresAt).getTime() > Date.now();
  }, [user]);

  const effectiveCourses = useMemo(() => {
    if (isOffline && Object.keys(offlinePack.courses).length > 0) {
      return Object.values(offlinePack.courses);
    }
    return courses;
  }, [isOffline, offlinePack.courses, courses]);

  const effectiveQuestions = useMemo(() => {
    if (isOffline && offlinePack.questions.length > 0) {
      return offlinePack.questions;
    }
    return questions;
  }, [isOffline, offlinePack.questions, questions]);

  const combinedAttempts = useMemo(() => {
    const serverIds = new Set(attempts.map((a) => a.id));
    const localOnly = offlinePack.localAttempts.filter((a) => !serverIds.has(a.id));
    return [...attempts, ...localOnly].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
  }, [attempts, offlinePack.localAttempts]);

  const offlineCourseIds = Object.keys(offlinePack.courses);
  const offlineSizeKb = estimateOfflineSizeKb(offlinePack);

  const handleDownloadCourse = async (course: CourseSubject) => {
    const relatedQ = questions.filter((q) => q.subjectId === course.id);
    const updated = await saveCourseOffline(course, relatedQ, settings);
    setOfflinePack(updated);
    notify(`${course.title} téléchargé pour le mode hors ligne.`);
  };

  const handleRemoveOfflineCourse = async (courseId: string) => {
    const updated = await removeCourseOffline(courseId);
    setOfflinePack(updated);
    notify('Cours retiré du stockage hors ligne.');
  };

  const handleDownloadAllOffline = async () => {
    const updated = await saveAllOffline(courses, questions, settings);
    setOfflinePack(updated);
    notify('Tous les cours et QCM sont prêts pour le mode hors ligne.');
  };

  const handleClearOffline = async () => {
    const updated = await clearOfflinePack();
    setOfflinePack(updated);
    notify('Cache hors ligne vidé.');
  };

  const handleSaveAttempt = async (attemptInput: {
    type: 'quiz' | 'mock_exam';
    subjectId: string;
    title: string;
    score: number;
    total: number;
    durationSeconds: number;
    answers?: ExamAttemptAnswer[];
  }) => {
    if (!isOffline && authToken) {
      try {
        const res = await fetch('/api/attempts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(attemptInput),
        });
        if (res.ok) {
          const data = await res.json();
          setAttempts((prev) => [data.attempt, ...prev]);
          return;
        }
      } catch {
        // Fallback to local queue below
      }
    }
    const updated = await queueLocalAttempt(
      {
        ...attemptInput,
        percentage: Math.round(
          (attemptInput.score / Math.max(1, attemptInput.total)) * 100
        ),
      },
      Boolean(authToken)
    );
    setOfflinePack(updated);
  };

  const handleAuthenticated = (token: string, payload: BootstrapPayload) => {
    setAuthToken(token);
    setUser(payload.user);
    if (payload.courses) setCourses(payload.courses);
    if (payload.questions) setQuestions(payload.questions);
    if (payload.pastExams) setPastExams(payload.pastExams);
    if (payload.attempts) setAttempts(payload.attempts);
    if (payload.payments) setPayments(payload.payments);
    notify(`Bienvenue ${payload.user?.fullName ?? ''} !`);
  };

  const handlePaymentSuccess = (data: {
    payment: PaymentRecord;
    user: StudentUser;
    courses: CourseSubject[];
    questions: Question[];
  }) => {
    setUser(data.user);
    setCourses(data.courses);
    setQuestions(data.questions);
    setPayments((prev) => [data.payment, ...prev]);
    // Also refresh offline pack automatically if they had cached courses
    if (offlineCourseIds.length > 0) {
      saveAllOffline(data.courses, data.questions, settings).then(setOfflinePack);
    }
    notify('Abonnement activé automatiquement ! Tous les cours sont débloqués.');
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setAttempts([]);
    setPayments([]);
    refreshBootstrap(null);
    notify('Vous êtes déconnecté.');
  };

  const cdfEquivalent = Math.round(settings.subscriptionUsd * settings.usdToCdf);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 lg:pb-10">
      {/* Offline Banner */}
      <OfflineIndicator isOffline={isOffline} cachedCount={offlineCourseIds.length} />

      {/* Top Navigation Bar — 3-Zone Contract on Desktop, Compact 52px on Mobile */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[52px] lg:h-16 max-w-7xl items-center justify-between gap-4 lg:gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => setActiveNav('home')}
            className="text-left font-bold tracking-tight text-slate-900 text-base sm:text-lg whitespace-nowrap shrink-0"
          >
            Examen d'État RDC
          </button>

          {/* Zone 2: 5 concise single-line nav links on Desktop */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
            {(
              [
                { id: 'courses', label: 'Cours' },
                { id: 'questions', label: 'Questions' },
                { id: 'exam', label: 'Examens blancs' },
                { id: 'progress', label: 'Mes notes' },
                { id: 'admin', label: 'Administration' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeNav === item.id
                    ? 'border-blue-700 text-blue-700 font-semibold'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action on Desktop + compact mobile action */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="lg:hidden">
              <PWAInstallButton compact />
            </div>

            {isSubscribed && user ? (
              <button
                type="button"
                onClick={() => setActiveNav('progress')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                <span className="max-w-[110px] truncate">{user.fullName}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => (user ? setShowPayModal(true) : setShowAuthModal(true))}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 tabular-nums"
              >
                <span>{user ? `S'abonner · ${formatUsd(settings.subscriptionUsd)}` : 'Connexion'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Toast confirmation */}
      {toastMsg && (
        <div
          role="status"
          className="fixed top-16 right-4 z-40 rounded-xl border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toastMsg}
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
        {loading && courses.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Chargement du programme Examen d'État RDC...
          </div>
        ) : activeNav === 'home' ? (
          <div className="space-y-8">
            {/* Hero 2-Column Split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
                <div>
                  <p className="text-xs font-medium text-blue-700">
                    6e des Humanités · Programme National RD Congo
                  </p>
                  <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 text-balance">
                    Réussissez votre Examen d'État, même sans connexion internet
                  </h1>
                  <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-2xl">
                    Cours complets par chapitre, vidéos courtes légères, résumés, QCM corrigés et examens blancs chronométrés pour toutes les options en RDC.
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 tabular-nums">
                    <span>
                      {OPTION_CATALOG.length} options · {effectiveCourses.length} matières officielles
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Abonnement {formatUsd(settings.subscriptionUsd)} ou {formatCdf(cdfEquivalent)} / mois
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Paiement mobile money bientôt disponible</span>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveNav('courses')}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>Commencer les cours</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveNav('exam')}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                  >
                    <Clock className="h-4 w-4 text-blue-700" />
                    <span>Examen blanc</span>
                  </button>

                  <PWAInstallButton />
                </div>
              </div>

              <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 min-h-[240px]">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_exetat_study_1795897395477.jpg"
                    alt="Élèves congolais en uniforme préparant l'Examen d'État avec leurs cahiers et un téléphone"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[240px] flex-col items-center justify-center bg-blue-50 p-6 text-center">
                    <BookOpen className="h-10 w-10 text-blue-700" />
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      Préparation Examen d'État RDC
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* 4-Column Full-Width KPI Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="text-xs text-slate-500">Options & Matières</div>
                <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {OPTION_CATALOG.length} options
                </div>
                <div className="mt-0.5 text-xs text-slate-600 tabular-nums">
                  {effectiveCourses.length} matières officielles avec exercices
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="text-xs text-slate-500">Tarif unique par mois</div>
                <div className="mt-1 font-mono text-2xl font-bold text-blue-700 tabular-nums">
                  {formatUsd(settings.subscriptionUsd)}
                </div>
                <div className="mt-0.5 font-mono text-xs text-slate-600 tabular-nums">
                  ou {formatCdf(cdfEquivalent)} / mois
                </div>
                <div className="mt-1 text-[11px] font-medium text-amber-700">
                  Paiement mobile money bientôt disponible
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="text-xs text-slate-500">Mode hors ligne</div>
                <div className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                  {offlineCourseIds.length}/{effectiveCourses.length}
                </div>
                <div className="mt-0.5 text-xs text-slate-600">
                  Matières prêtes sans internet
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="text-xs text-slate-500">Votre moyenne</div>
                <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {combinedAttempts.length > 0
                    ? `${Math.round(
                        combinedAttempts.reduce((s, a) => s + a.percentage, 0) /
                          combinedAttempts.length
                      )}%`
                    : '—'}
                </div>
                <div className="mt-0.5 text-xs text-slate-600 tabular-nums">
                  {combinedAttempts.length} épreuve{combinedAttempts.length > 1 ? 's' : ''} passée
                  {combinedAttempts.length > 1 ? 's' : ''}
                </div>
              </div>
            </section>

            {/* Mobile Money + Offline Feature Split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 min-h-[220px]">
                {!bannerImgError ? (
                  <img
                    src="/src/assets/images/banner_mobile_money_1795897395566.jpg"
                    alt="Téléphone d'entrée de gamme et cahier scolaire pour réviser hors ligne"
                    referrerPolicy="no-referrer"
                    onError={() => setBannerImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[220px] items-center justify-center bg-slate-100 p-6">
                    <Smartphone className="h-10 w-10 text-blue-700" />
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <h2 className="text-xl font-bold text-slate-900">
                    Conçu pour les téléphones Android et iPhone en RD Congo
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600">
                    <div className="rounded-xl border border-slate-200 p-3.5">
                      <div className="font-semibold text-slate-900 flex items-center gap-2">
                        <Mail className="h-4 w-4 text-blue-700" />
                        <span>Inscription par e-mail</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed">
                        Créez votre compte avec votre adresse e-mail et un mot de passe pour sauvegarder vos notes.
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-3.5">
                      <div className="font-semibold text-slate-900 flex items-center gap-2">
                        <WifiOff className="h-4 w-4 text-emerald-700" />
                        <span>Léger & Hors ligne</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed">
                        Téléchargez les cours en moins de 300 Ko et révisez sans consommer vos mégas.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {!user ? (
                    <button
                      type="button"
                      onClick={() => setShowAuthModal(true)}
                      className="min-h-[44px] rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Créer un compte
                    </button>
                  ) : !isSubscribed ? (
                    <button
                      type="button"
                      onClick={() => setShowPayModal(true)}
                      className="min-h-[44px] rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800 tabular-nums"
                    >
                      Activer l'abonnement · {formatUsd(settings.subscriptionUsd)} / {formatCdf(cdfEquivalent)}
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Abonnement actif — Accès illimité débloqué</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleDownloadAllOffline}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <Download className="h-4 w-4 text-blue-700" />
                    <span>Télécharger pour hors-ligne</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        ) : activeNav === 'courses' ? (
          <CoursesView
            courses={effectiveCourses}
            settings={settings}
            isSubscribed={isSubscribed}
            offlineCourseIds={offlineCourseIds}
            onDownloadCourse={handleDownloadCourse}
            onRemoveOfflineCourse={handleRemoveOfflineCourse}
            onOpenSubscribe={() => (user ? setShowPayModal(true) : setShowAuthModal(true))}
          />
        ) : activeNav === 'questions' ? (
          <QuestionsView
            courses={effectiveCourses}
            questions={effectiveQuestions}
            pastExams={pastExams}
            settings={settings}
            isSubscribed={isSubscribed}
            onSaveAttempt={handleSaveAttempt}
            onOpenSubscribe={() => (user ? setShowPayModal(true) : setShowAuthModal(true))}
          />
        ) : activeNav === 'exam' ? (
          <MockExamView
            courses={effectiveCourses}
            questions={effectiveQuestions}
            isSubscribed={isSubscribed}
            onSaveAttempt={handleSaveAttempt}
            onOpenSubscribe={() => (user ? setShowPayModal(true) : setShowAuthModal(true))}
          />
        ) : activeNav === 'progress' ? (
          <ProgressOfflineView
            user={user}
            settings={settings}
            courses={effectiveCourses}
            attempts={combinedAttempts}
            payments={payments}
            isSubscribed={isSubscribed}
            offlineCourseIds={offlineCourseIds}
            offlineSizeKb={offlineSizeKb}
            offlineDownloadedAt={offlinePack.downloadedAt}
            simulatedOffline={simulatedOffline}
            onToggleSimulatedOffline={() => setSimulatedOffline((v) => !v)}
            onDownloadAllOffline={handleDownloadAllOffline}
            onDownloadCourse={handleDownloadCourse}
            onRemoveOfflineCourse={handleRemoveOfflineCourse}
            onClearOffline={handleClearOffline}
            onOpenAuth={() => setShowAuthModal(true)}
            onOpenSubscribe={() => (user ? setShowPayModal(true) : setShowAuthModal(true))}
            onLogout={handleLogout}
            onNavigateAdmin={() => setActiveNav('admin')}
          />
        ) : (
          <AdminDashboardView
            onSettingsUpdated={(nextSettings) => setSettings(nextSettings)}
            onCatalogUpdated={() => refreshBootstrap()}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone, 58px height) */}
      <nav
        aria-label="Navigation principale mobile"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-[58px]">
          {(
            [
              { id: 'home', label: 'Accueil', icon: Home },
              { id: 'courses', label: 'Cours', icon: BookOpen },
              { id: 'questions', label: 'Questions', icon: HelpCircle },
              { id: 'exam', label: 'Examens', icon: Award },
              { id: 'progress', label: 'Progrès', icon: BarChart3 },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeNav === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveNav(tab.id)}
                className={`flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium tracking-tight transition-colors ${
                  active ? 'text-blue-700 font-semibold' : 'text-slate-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <EmailAuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthenticated={handleAuthenticated}
      />

      <MobileMoneyModal
        isOpen={showPayModal}
        onClose={() => setShowPayModal(false)}
        user={user}
        authToken={authToken}
        settings={settings}
        onRequireLogin={() => {
          setShowPayModal(false);
          setShowAuthModal(true);
        }}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
}
