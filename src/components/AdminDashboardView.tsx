import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  BookOpen,
  DollarSign,
  Edit3,
  HelpCircle,
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { EXAM_YEARS, getOptionCode, SECTION_GROUPS } from '../lib/exetatCatalog';
import { formatCdf, formatMoney, formatShortDate, formatUsd } from '../lib/formatters';
import type {
  AdminOverviewPayload,
  AppSettings,
  OptionSection,
  PastExamSession,
  Question,
  QuestionSourceType,
} from '../types/exetat';

interface AdminDashboardViewProps {
  onSettingsUpdated: (settings: AppSettings) => void;
  onCatalogUpdated: () => void;
}

type AdminTab = 'exchange' | 'exams' | 'courses' | 'questions' | 'subscribers' | 'payments';

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onSettingsUpdated,
  onCatalogUpdated,
}) => {
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [hasAdminCredential, setHasAdminCredential] = useState<boolean>(true);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('payments');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Exchange rate form
  const [rateInput, setRateInput] = useState('2500');
  const [subUsdInput, setSubUsdInput] = useState('2');

  // Past exam archive form
  const [examTitle, setExamTitle] = useState('');
  const [examYear, setExamYear] = useState('2025');
  const [examSubjectId, setExamSubjectId] = useState('all');
  const [examOption, setExamOption] = useState<OptionSection>('Commerciale et gestion');
  const [examSessionType, setExamSessionType] = useState<PastExamSession['sessionType']>('Session ordinaire');
  const [examVerified, setExamVerified] = useState(false);
  const [examSourceNote, setExamSourceNote] = useState('');

  // New Course / Chapter forms
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseOption, setNewCourseOption] = useState<OptionSection>('Toutes');
  const [newCourseDesc, setNewCourseDesc] = useState('');

  const [targetCourseId, setTargetCourseId] = useState('maths');
  const [newChapTitle, setNewChapTitle] = useState('');
  const [newChapText, setNewChapText] = useState('');
  const [newChapSummary, setNewChapSummary] = useState('');
  const [newChapFree, setNewChapFree] = useState(false);

  // Question create / edit form
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [qSubjectId, setQSubjectId] = useState('maths');
  const [qPastExamId, setQPastExamId] = useState('');
  const [qPrompt, setQPrompt] = useState('');
  const [qChoiceA, setQChoiceA] = useState('');
  const [qChoiceB, setQChoiceB] = useState('');
  const [qChoiceC, setQChoiceC] = useState('');
  const [qChoiceD, setQChoiceD] = useState('');
  const [qCorrectIdx, setQCorrectIdx] = useState(0);
  const [qExplanation, setQExplanation] = useState('');
  const [qYear, setQYear] = useState('2025');
  const [qSourceType, setQSourceType] = useState<QuestionSourceType>('entrainement');
  const [qSourceRef, setQSourceRef] = useState('');
  const [qFreePreview, setQFreePreview] = useState(false);

  // Question list classification filters
  const [qFilterYear, setQFilterYear] = useState('all');
  const [qFilterOption, setQFilterOption] = useState<'all' | OptionSection>('all');
  const [qFilterSubject, setQFilterSubject] = useState('all');

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((d) => {
        setHasAdminCredential(Boolean(d.hasAdminCredential));
      })
      .catch(() => {});
  }, []);

  const loadOverview = async (token: string) => {
    const res = await fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        setAdminToken(null);
      }
      return;
    }
    const data: AdminOverviewPayload = await res.json();
    setOverview(data);
    setRateInput(String(data.settings.usdToCdf));
    setSubUsdInput(String(data.settings.subscriptionUsd));
    if (data.courses.length > 0 && !data.courses.some((c) => c.id === targetCourseId)) {
      setTargetCourseId(data.courses[0].id);
      setQSubjectId(data.courses[0].id);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = hasAdminCredential ? '/api/admin/login' : '/api/admin/claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Échec d’authentification.');
        return;
      }
      setAdminToken(data.token);
      setHasAdminCredential(true);
      setPassword('');
      await loadOverview(data.token);
    } catch {
      setAuthError('Erreur réseau.');
    } finally {
      setAuthLoading(false);
    }
  };

  const showFlash = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 3500);
  };

  const resetQuestionForm = () => {
    setEditingQuestionId(null);
    setQPrompt('');
    setQChoiceA('');
    setQChoiceB('');
    setQChoiceC('');
    setQChoiceD('');
    setQCorrectIdx(0);
    setQExplanation('');
    setQPastExamId('');
    setQSourceType('entrainement');
    setQSourceRef('');
    setQFreePreview(false);
  };

  const handleStartEditQuestion = (q: Question) => {
    setEditingQuestionId(q.id);
    setQSubjectId(q.subjectId);
    setQPastExamId(q.pastExamId ?? '');
    setQPrompt(q.prompt);
    setQChoiceA(q.choices[0] ?? '');
    setQChoiceB(q.choices[1] ?? '');
    setQChoiceC(q.choices[2] ?? '');
    setQChoiceD(q.choices[3] ?? '');
    setQCorrectIdx(q.correctIndex);
    setQExplanation(q.explanation);
    setQYear(q.year);
    setQSourceType(q.sourceType ?? 'entrainement');
    setQSourceRef(q.sourceReference ?? '');
    setQFreePreview(Boolean(q.isFreePreview));
  };

  const handleUpdateRate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/exchange-rate', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        usdToCdf: Number(rateInput),
        subscriptionUsd: Number(subUsdInput),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showFlash(data.error || 'Erreur de mise à jour');
      return;
    }
    onSettingsUpdated(data.settings);
    await loadOverview(adminToken);
    showFlash('Taux de change USD/CDF mis à jour.');
  };

  const handleCreatePastExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/past-exams', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: examTitle,
        year: examYear,
        option: examOption,
        optionCode: getOptionCode(examOption),
        subjectId: examSubjectId,
        sessionType: examSessionType,
        isVerifiedOfficial: examVerified,
        sourceNote: examSourceNote,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showFlash(data.error || 'Impossible de créer cet ancien examen.');
      return;
    }
    setExamTitle('');
    setExamSourceNote('');
    setExamVerified(false);
    await loadOverview(adminToken);
    onCatalogUpdated();
    showFlash('Ancien examen enregistré dans la base de données.');
  };

  const handleDeletePastExam = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/past-exams/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      await loadOverview(adminToken);
      onCatalogUpdated();
      showFlash('Ancien examen supprimé.');
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/courses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: newCourseTitle,
        option: newCourseOption,
        shortDescription: newCourseDesc,
      }),
    });
    if (res.ok) {
      setNewCourseTitle('');
      setNewCourseDesc('');
      await loadOverview(adminToken);
      onCatalogUpdated();
      showFlash('Nouvelle matière ajoutée.');
    }
  };

  const handleAddChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch(`/api/admin/courses/${targetCourseId}/chapters`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: newChapTitle,
        lessonText: newChapText,
        summary: newChapSummary,
        isFreePreview: newChapFree,
      }),
    });
    if (res.ok) {
      setNewChapTitle('');
      setNewChapText('');
      setNewChapSummary('');
      setNewChapFree(false);
      await loadOverview(adminToken);
      onCatalogUpdated();
      showFlash('Chapitre ajouté au cours.');
    }
  };

  const handleDeleteChapter = async (courseId: string, chapterId: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/courses/${courseId}/chapters/${chapterId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      await loadOverview(adminToken);
      onCatalogUpdated();
      showFlash('Chapitre supprimé.');
    }
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const choices = [qChoiceA, qChoiceB, qChoiceC, qChoiceD].map((s) => s.trim()).filter(Boolean);
    const payload = {
      subjectId: qSubjectId,
      pastExamId: qPastExamId,
      prompt: qPrompt,
      choices,
      correctIndex: qCorrectIdx,
      explanation: qExplanation,
      year: qYear,
      difficulty: 'Exetat',
      sourceType: qSourceType,
      sourceReference: qSourceRef,
      isFreePreview: qFreePreview,
    };

    const isEditing = Boolean(editingQuestionId);
    const url = isEditing ? `/api/admin/questions/${editingQuestionId}` : '/api/admin/questions';
    const res = await fetch(url, {
      method: isEditing ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      showFlash(data.error || 'Erreur lors de la sauvegarde de la question.');
      return;
    }

    resetQuestionForm();
    await loadOverview(adminToken);
    onCatalogUpdated();
    showFlash(isEditing ? 'Question et corrigé modifiés.' : 'Question ajoutée à la banque Exetat.');
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/questions/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      if (editingQuestionId === id) resetQuestionForm();
      await loadOverview(adminToken);
      onCatalogUpdated();
      showFlash('Question supprimée.');
    }
  };

  const handleToggleSubscriber = async (userId: string, currentStatus: 'free' | 'active') => {
    if (!adminToken) return;
    const nextStatus = currentStatus === 'active' ? 'free' : 'active';
    const res = await fetch(`/api/admin/subscribers/${userId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ subscriptionStatus: nextStatus }),
    });
    if (res.ok) {
      await loadOverview(adminToken);
      showFlash(`Abonnement mis à jour (${nextStatus === 'active' ? 'Actif' : 'Gratuit'}).`);
    }
  };

  const filteredAdminQuestions = useMemo(() => {
    if (!overview) return [];
    return overview.questions.filter((q) => {
      const yearOk = qFilterYear === 'all' || q.year === qFilterYear;
      const optOk = qFilterOption === 'all' || q.option === qFilterOption;
      const subjOk = qFilterSubject === 'all' || q.subjectId === qFilterSubject;
      return yearOk && optOk && subjOk;
    });
  }, [overview, qFilterYear, qFilterOption, qFilterSubject]);

  if (!adminToken || !overview) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {hasAdminCredential
                ? 'Connexion Administrateur'
                : 'Initialiser le mot de passe Administrateur'}
            </h2>
            <p className="text-xs text-slate-500">
              {hasAdminCredential
                ? 'Gérez les anciens examens, questions, corrigés, cours, abonnés et taux USD/CDF.'
                : 'Première ouverture : définissez votre mot de passe administrateur sécurisé.'}
            </p>
          </div>
        </div>

        {authError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
            {authError}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-pass" className="block text-xs font-medium text-slate-700 mb-1.5">
              {hasAdminCredential
                ? 'Mot de passe administrateur'
                : 'Nouveau mot de passe (min. 8 caractères)'}
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              minLength={hasAdminCredential ? 1 : 8}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="min-h-[48px] w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <p className="mt-1.5 text-[11px] text-slate-500">
              Vérifié exclusivement côté serveur par hachage sécurisé et protégé contre les tentatives répétées.
            </p>
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="min-h-[48px] w-full rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {authLoading
              ? 'Vérification...'
              : hasAdminCredential
                ? 'Accéder au tableau de bord'
                : 'Créer et accéder'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Tableau de bord Administrateur</h2>
          <p className="mt-1 text-sm text-slate-600">
            Gestion des anciens examens par code d'option, questions, corrigés, abonnés et recettes USD / CDF.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadOverview(adminToken)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Actualiser</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAdminToken(null);
              setOverview(null);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Quitter</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
          {statusMessage}
        </div>
      )}

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Nombre d'abonnés</div>
          <div className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums">
            {overview.stats.activeSubscribers} actifs
          </div>
          <div className="text-xs text-slate-500 tabular-nums">
            sur {overview.stats.totalSubscribers} élèves inscrits
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Abonnements du mois</div>
          <div className="mt-1 font-mono text-xl font-bold text-blue-700 tabular-nums">
            {overview.stats.currentMonthSubscriptions}
          </div>
          <div className="text-xs text-slate-500 tabular-nums">
            {overview.stats.totalPastExams} sessions · {overview.stats.totalQuestions} QCM
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Reçu ce mois-ci</div>
          <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
            {formatUsd(overview.stats.currentMonthRevenueUsd)}
          </div>
          <div className="font-mono text-xs text-slate-600 tabular-nums">
            {formatCdf(overview.stats.currentMonthRevenueCdf)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Total cumulé reçu</div>
          <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
            {formatUsd(overview.stats.totalRevenueUsd)}
          </div>
          <div className="font-mono text-xs text-slate-600 tabular-nums">
            {formatCdf(overview.stats.totalRevenueCdf)}
          </div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5">
        {(
          [
            { id: 'exams', label: 'Anciens examens', icon: Archive },
            { id: 'questions', label: 'Questions & Corrigés', icon: HelpCircle },
            { id: 'courses', label: 'Cours', icon: BookOpen },
            { id: 'subscribers', label: 'Abonnés', icon: Users },
            { id: 'payments', label: 'Paiements', icon: Wallet },
            { id: 'exchange', label: 'Taux de change', icon: DollarSign },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab: Anciens examens */}
      {activeTab === 'exams' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleCreatePastExam}
            className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
          >
            <h3 className="text-base font-bold text-slate-900">
              Ajouter un ancien examen d'État
            </h3>
            <p className="text-xs text-slate-500">
              Associez l'année, le code d'option EPST, la matière et indiquez s'il s'agit d'un cahier officiel vérifié.
            </p>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Titre de la session
              </label>
              <input
                type="text"
                required
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder="Ex : Examen d'État 2024 — Comptabilité Générale"
                className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3 text-xs sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Année</label>
                <select
                  value={examYear}
                  onChange={(e) => setExamYear(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-mono"
                >
                  {EXAM_YEARS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Type de session
                </label>
                <select
                  value={examSessionType}
                  onChange={(e) =>
                    setExamSessionType(e.target.value as PastExamSession['sessionType'])
                  }
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
                >
                  <option value="Session ordinaire">Session ordinaire</option>
                  <option value="Hors-session">Hors-session</option>
                  <option value="Série d’entraînement">Série d'entraînement</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Option & Code EPST
              </label>
              <select
                value={examOption}
                onChange={(e) => setExamOption(e.target.value as OptionSection)}
                className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
              >
                <option value="Toutes">000 · Tronc commun (Toutes options)</option>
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
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Matière concernée
              </label>
              <select
                value={examSubjectId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setExamSubjectId(nextId);
                  const found = overview.courses.find((c) => c.id === nextId);
                  if (found) setExamOption(found.option);
                }}
                className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
              >
                <option value="all">Épreuve complète de l'option</option>
                {overview.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.optionCode || getOptionCode(c.option)} · {c.title}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-start gap-2 text-xs text-slate-700 pt-1">
              <input
                type="checkbox"
                checked={examVerified}
                onChange={(e) => setExamVerified(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                <strong>Sujet officiel vérifié (EPST)</strong> — Cochez uniquement si les items proviennent d'un cahier officiel authentifié.
              </span>
            </label>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Source / Référence documentaire
              </label>
              <input
                type="text"
                required={examVerified}
                value={examSourceNote}
                onChange={(e) => setExamSourceNote(e.target.value)}
                placeholder={
                  examVerified
                    ? 'Ex : Cahier EPST Kinshasa 2024 — Série A'
                    : 'Ex : Série de révision conforme au programme E.32'
                }
                className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3 text-xs"
              />
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <Plus className="h-4 w-4" />
              <span>Enregistrer l'ancien examen</span>
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-base font-bold text-slate-900">
              Anciens examens enregistrés ({overview.pastExams.length})
            </h3>
            {overview.pastExams.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">
                Aucun ancien examen enregistré pour l'instant.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {overview.pastExams.map((exam) => (
                  <div
                    key={exam.id}
                    className="flex items-start justify-between gap-3 py-3 text-xs"
                  >
                    <div>
                      <div className="font-mono text-slate-500 tabular-nums">
                        {exam.year} · Code {exam.optionCode} ({exam.option}) · {exam.sessionType}
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-slate-900">
                        {exam.title}
                      </div>
                      <div className="mt-0.5 text-slate-600">
                        {exam.subjectTitle} ·{' '}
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
                      <div className="mt-0.5 text-[11px] text-slate-400">{exam.sourceNote}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeletePastExam(exam.id)}
                      aria-label={`Supprimer ${exam.title}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Questions & Corrigés (Add, Edit, Delete, Classify by year/code/subject) */}
      {activeTab === 'questions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleSaveQuestion}
            className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">
                {editingQuestionId ? 'Modifier la question QCM' : 'Nouvelle question QCM'}
              </h3>
              {editingQuestionId && (
                <button
                  type="button"
                  onClick={resetQuestionForm}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Annuler</span>
                </button>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Code Option & Matière
              </label>
              <select
                value={qSubjectId}
                onChange={(e) => setQSubjectId(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3 text-xs bg-white"
              >
                {overview.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.optionCode || getOptionCode(c.option)} · {c.title} ({c.option})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Année d'examen
                </label>
                <input
                  type="text"
                  pattern="\d{4}"
                  required
                  value={qYear}
                  onChange={(e) => setQYear(e.target.value)}
                  className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Statut de source
                </label>
                <select
                  value={qSourceType}
                  onChange={(e) => setQSourceType(e.target.value as QuestionSourceType)}
                  className="min-h-[40px] w-full rounded-xl border border-slate-300 px-2.5 text-xs bg-white"
                >
                  <option value="entrainement">Série d'entraînement</option>
                  <option value="officiel_verifie">Officiel vérifié (EPST)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Ancien examen associé (optionnel)
              </label>
              <select
                value={qPastExamId}
                onChange={(e) => setQPastExamId(e.target.value)}
                className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3 text-xs bg-white"
              >
                <option value="">Aucun dossier spécifique</option>
                {overview.pastExams.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.year} · Code {ex.optionCode} · {ex.title}
                  </option>
                ))}
              </select>
            </div>

            <input
              type="text"
              value={qSourceRef}
              onChange={(e) => setQSourceRef(e.target.value)}
              placeholder={
                qSourceType === 'officiel_verifie'
                  ? 'Référence officielle (ex. Cahier EPST 2024 Item n°3)'
                  : 'Source (optionnel)'
              }
              className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3 text-xs"
            />

            <textarea
              required
              rows={2}
              value={qPrompt}
              onChange={(e) => setQPrompt(e.target.value)}
              placeholder="Énoncé complet de la question..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm"
            />

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={qChoiceA}
                onChange={(e) => setQChoiceA(e.target.value)}
                placeholder="Choix A"
                className="min-h-[40px] rounded-xl border border-slate-300 px-3 text-xs"
              />
              <input
                type="text"
                required
                value={qChoiceB}
                onChange={(e) => setQChoiceB(e.target.value)}
                placeholder="Choix B"
                className="min-h-[40px] rounded-xl border border-slate-300 px-3 text-xs"
              />
              <input
                type="text"
                required
                value={qChoiceC}
                onChange={(e) => setQChoiceC(e.target.value)}
                placeholder="Choix C"
                className="min-h-[40px] rounded-xl border border-slate-300 px-3 text-xs"
              />
              <input
                type="text"
                required
                value={qChoiceD}
                onChange={(e) => setQChoiceD(e.target.value)}
                placeholder="Choix D"
                className="min-h-[40px] rounded-xl border border-slate-300 px-3 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 items-center">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Bonne réponse</label>
                <select
                  value={qCorrectIdx}
                  onChange={(e) => setQCorrectIdx(Number(e.target.value))}
                  className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3 text-xs bg-white"
                >
                  <option value={0}>Choix A</option>
                  <option value={1}>Choix B</option>
                  <option value={2}>Choix C</option>
                  <option value={3}>Choix D</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700 pt-4">
                <input
                  type="checkbox"
                  checked={qFreePreview}
                  onChange={(e) => setQFreePreview(e.target.checked)}
                />
                <span>Aperçu gratuit</span>
              </label>
            </div>

            <textarea
              rows={2}
              value={qExplanation}
              onChange={(e) => setQExplanation(e.target.value)}
              placeholder="Corrigé et explication détaillée..."
              className="w-full rounded-xl border border-slate-300 p-3 text-xs"
            />

            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
            >
              {editingQuestionId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>
                {editingQuestionId ? 'Enregistrer les modifications' : 'Ajouter la question'}
              </span>
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">
                Banque de questions ({filteredAdminQuestions.length}/{overview.questions.length})
              </h3>
            </div>

            {/* Classification filters by Year, Option Code, and Subject */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <select
                value={qFilterYear}
                onChange={(e) => setQFilterYear(e.target.value)}
                aria-label="Filtrer par année"
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-mono"
              >
                <option value="all">Toutes années</option>
                {EXAM_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    Session {yr}
                  </option>
                ))}
              </select>

              <select
                value={qFilterOption}
                onChange={(e) => {
                  setQFilterOption(e.target.value as 'all' | OptionSection);
                  setQFilterSubject('all');
                }}
                aria-label="Filtrer par code d'option"
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
              >
                <option value="all">Tous codes d'option</option>
                {SECTION_GROUPS.map((grp) => (
                  <optgroup key={grp.section} label={grp.section}>
                    {grp.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.code} · {opt.value}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              <select
                value={qFilterSubject}
                onChange={(e) => setQFilterSubject(e.target.value)}
                aria-label="Filtrer par matière"
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
              >
                <option value="all">Toutes matières</option>
                {overview.courses
                  .filter((c) => qFilterOption === 'all' || c.option === qFilterOption || c.option === 'Toutes')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
              </select>
            </div>

            <div className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto pr-1">
              {filteredAdminQuestions.map((q) => (
                <div key={q.id} className="flex items-start justify-between gap-3 py-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-mono text-slate-500 tabular-nums">
                      Code {q.optionCode || getOptionCode(q.option)} · {q.year} · {q.subjectTitle} ·{' '}
                      <span
                        className={
                          q.sourceType === 'officiel_verifie'
                            ? 'font-semibold text-emerald-700'
                            : 'text-slate-500'
                        }
                      >
                        {q.sourceType === 'officiel_verifie' ? 'Officiel vérifié' : 'Entraînement'}
                      </span>
                    </div>
                    <div className="mt-0.5 font-medium text-slate-900">{q.prompt}</div>
                    <div className="mt-0.5 text-emerald-700">
                      Réponse ({String.fromCharCode(65 + q.correctIndex)}) : {q.choices[q.correctIndex]}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStartEditQuestion(q)}
                      aria-label="Modifier la question"
                      title="Modifier"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuestion(q.id)}
                      aria-label="Supprimer la question"
                      title="Supprimer"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Cours */}
      {activeTab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-5">
            <form
              onSubmit={handleCreateCourse}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <h3 className="text-base font-bold text-slate-900">Ajouter une matière</h3>
              <input
                type="text"
                required
                value={newCourseTitle}
                onChange={(e) => setNewCourseTitle(e.target.value)}
                placeholder="Ex : Histoire Contemporaine"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
              <select
                value={newCourseOption}
                onChange={(e) => setNewCourseOption(e.target.value as OptionSection)}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm bg-white"
              >
                <option value="Toutes">000 · Toutes les options (Tronc commun)</option>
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
              <input
                type="text"
                value={newCourseDesc}
                onChange={(e) => setNewCourseDesc(e.target.value)}
                placeholder="Description courte du programme"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <Plus className="h-4 w-4" />
                <span>Créer la matière</span>
              </button>
            </form>

            <form
              onSubmit={handleAddChapter}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <h3 className="text-base font-bold text-slate-900">Ajouter un chapitre</h3>
              <select
                value={targetCourseId}
                onChange={(e) => setTargetCourseId(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm bg-white"
              >
                {overview.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.optionCode || getOptionCode(c.option)} · {c.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={newChapTitle}
                onChange={(e) => setNewChapTitle(e.target.value)}
                placeholder="Titre du chapitre"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
              <textarea
                required
                rows={3}
                value={newChapText}
                onChange={(e) => setNewChapText(e.target.value)}
                placeholder="Contenu du cours (paragraphes)..."
                className="w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
              <textarea
                rows={2}
                value={newChapSummary}
                onChange={(e) => setNewChapSummary(e.target.value)}
                placeholder="Résumé (1 point par ligne)"
                className="w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={newChapFree}
                  onChange={(e) => setNewChapFree(e.target.checked)}
                />
                <span>Chapitre en aperçu gratuit</span>
              </label>
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <Plus className="h-4 w-4" />
                <span>Publier le chapitre</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3 max-h-[640px] overflow-y-auto pr-1">
            {overview.courses.map((c) => (
              <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900">{c.title}</h4>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      Code {c.optionCode || getOptionCode(c.option)} · {c.option} · {c.chapters.length} chapitres
                    </p>
                  </div>
                </div>
                <div className="divide-y divide-slate-100">
                  {c.chapters.map((ch) => (
                    <div
                      key={ch.id}
                      className="flex items-center justify-between gap-2 py-2 text-xs"
                    >
                      <span className="text-slate-700">
                        Ch. {ch.number} : <strong>{ch.title}</strong>{' '}
                        {ch.isFreePreview ? '(Gratuit)' : '(Abonnés)'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteChapter(c.id, ch.id)}
                        aria-label={`Supprimer ${ch.title}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Abonnés */}
      {activeTab === 'subscribers' && (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Élève</th>
                  <th className="px-4 py-3 font-semibold">E-mail</th>
                  <th className="px-4 py-3 font-semibold">Option & Code · Province</th>
                  <th className="px-4 py-3 font-semibold">Statut</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overview.subscribers.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{sub.fullName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      <div>{sub.email}</div>
                      {sub.phone && <div className="text-[11px] text-slate-400">{sub.phone}</div>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <span className="font-mono">{getOptionCode(sub.option)}</span> · {sub.option} · {sub.province}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">
                      {sub.subscriptionStatus === 'active' ? (
                        <span className="text-emerald-700">
                          Actif ({sub.subscriptionExpiresAt ? formatShortDate(sub.subscriptionExpiresAt) : ''})
                        </span>
                      ) : (
                        <span className="text-slate-500">Gratuit</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleSubscriber(sub.id, sub.subscriptionStatus)}
                        className="min-h-[36px] rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        {sub.subscriptionStatus === 'active' ? 'Suspendre' : 'Activer'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Paiements & Bilan mensuel */}
      {activeTab === 'payments' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 px-4 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Total d'argent reçu chaque mois (en USD et en CDF)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Suivi mensuel des abonnements activés et du chiffre d'affaires encaissé.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Mois</th>
                    <th className="px-4 py-3 font-semibold">Abonnements du mois</th>
                    <th className="px-4 py-3 font-semibold">Total reçu (USD)</th>
                    <th className="px-4 py-3 font-semibold">Total reçu (CDF)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {overview.monthlyRevenue.map((row) => (
                    <tr key={row.monthKey} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{row.monthLabel}</td>
                      <td className="px-4 py-3 font-mono text-xs text-blue-700 font-semibold tabular-nums">
                        {row.subscriptionCount} abonnement{row.subscriptionCount > 1 ? 's' : ''}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900 tabular-nums">
                        {formatUsd(row.totalUsd)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-emerald-700 tabular-nums">
                        {formatCdf(row.totalCdf)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 px-4 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">Historique des transactions</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Référence</th>
                    <th className="px-4 py-3 font-semibold">Élève & Numéro</th>
                    <th className="px-4 py-3 font-semibold">Opérateur</th>
                    <th className="px-4 py-3 font-semibold">Montant (USD / CDF)</th>
                    <th className="px-4 py-3 font-semibold">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {overview.payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        <div>{p.reference}</div>
                        <div className="text-[11px] text-slate-400">{formatShortDate(p.createdAt)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">{p.userName}</div>
                        <div className="font-mono text-xs text-slate-500">{p.phone}</div>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-800">{p.provider}</td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold tabular-nums text-slate-900">
                        {formatMoney(p.amount, p.currency)}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium">
                        <span
                          className={
                            p.status === 'completed' ? 'text-emerald-700' : 'text-amber-700'
                          }
                        >
                          {p.status === 'completed' ? 'Confirmé' : 'En attente'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Taux de change */}
      {activeTab === 'exchange' && (
        <form
          onSubmit={handleUpdateRate}
          className="max-w-xl rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
        >
          <h3 className="text-base font-bold text-slate-900">Taux de change USD → CDF</h3>
          <p className="text-xs text-slate-600">
            Ce taux ajuste automatiquement le prix affiché en Francs Congolais (CDF) pour l'abonnement Mobile Money.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rate-cdf" className="block text-xs font-medium text-slate-700 mb-1.5">
                1 USD en CDF
              </label>
              <input
                id="rate-cdf"
                type="number"
                min={500}
                max={50000}
                required
                value={rateInput}
                onChange={(e) => setRateInput(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 font-mono text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="sub-usd" className="block text-xs font-medium text-slate-700 mb-1.5">
                Tarif abonnement (USD)
              </label>
              <input
                id="sub-usd"
                type="number"
                step="0.5"
                min={0.5}
                max={100}
                required
                value={subUsdInput}
                onChange={(e) => setSubUsdInput(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 font-mono text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm font-mono tabular-nums text-slate-800">
            Aperçu élève : {formatUsd(Number(subUsdInput) || 2)} ={' '}
            <strong>{formatCdf((Number(subUsdInput) || 2) * (Number(rateInput) || 2500))}</strong>
          </div>

          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-blue-700 px-5 text-xs font-semibold text-white hover:bg-blue-800"
          >
            Enregistrer le taux de change
          </button>
        </form>
      )}
    </div>
  );
};
