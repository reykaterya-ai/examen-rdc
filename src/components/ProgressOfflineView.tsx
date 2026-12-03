import React from 'react';
import {
  CheckCircle2,
  Download,
  LogOut,
  Mail,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { getOptionCode } from '../lib/exetatCatalog';
import { formatCdf, formatDurationClock, formatMoney, formatShortDate, formatUsd } from '../lib/formatters';
import type {
  AppSettings,
  CourseSubject,
  ExamAttempt,
  PaymentRecord,
  StudentUser,
} from '../types/exetat';

interface ProgressOfflineViewProps {
  user: StudentUser | null;
  settings: AppSettings;
  courses: CourseSubject[];
  attempts: ExamAttempt[];
  payments: PaymentRecord[];
  isSubscribed: boolean;
  offlineCourseIds: string[];
  offlineSizeKb: number;
  offlineDownloadedAt: string | null;
  simulatedOffline: boolean;
  onToggleSimulatedOffline: () => void;
  onDownloadAllOffline: () => void;
  onDownloadCourse: (course: CourseSubject) => void;
  onRemoveOfflineCourse: (courseId: string) => void;
  onClearOffline: () => void;
  onOpenAuth: () => void;
  onOpenSubscribe: () => void;
  onLogout: () => void;
  onNavigateAdmin: () => void;
}

export const ProgressOfflineView: React.FC<ProgressOfflineViewProps> = ({
  user,
  settings,
  courses,
  attempts,
  payments,
  isSubscribed,
  offlineCourseIds,
  offlineSizeKb,
  offlineDownloadedAt,
  simulatedOffline,
  onToggleSimulatedOffline,
  onDownloadAllOffline,
  onDownloadCourse,
  onRemoveOfflineCourse,
  onClearOffline,
  onOpenAuth,
  onOpenSubscribe,
  onLogout,
  onNavigateAdmin,
}) => {
  const avgPercent =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length)
      : 0;
  const bestPercent =
    attempts.length > 0 ? Math.max(...attempts.map((a) => a.percentage)) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Mes notes, Progression & Hors ligne</h2>
        <p className="mt-1 text-sm text-slate-600">
          Suivez vos résultats aux examens blancs et gérez vos cours téléchargés pour réviser sans internet.
        </p>
      </div>

      {/* Student Account & Subscription Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">Compte élève (E-mail)</p>
              {user ? (
                <>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">{user.fullName}</h3>
                  <p className="text-xs text-slate-600 font-mono mt-0.5">
                    {user.email} · Code {getOptionCode(user.option)} ({user.option}) · {user.province}
                  </p>
                </>
              ) : (
                <>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">Mode visiteur</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Inscrivez-vous par e-mail et mot de passe pour sauvegarder vos notes et activer l'abonnement.
                  </p>
                </>
              )}
            </div>

            {user ? (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Déconnexion</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
              >
                <Mail className="h-4 w-4" />
                <span>Connexion</span>
              </button>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs text-slate-500">Statut de l'abonnement</div>
              {isSubscribed ? (
                <div className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    Actif jusqu'au{' '}
                    {user?.subscriptionExpiresAt ? formatShortDate(user.subscriptionExpiresAt) : '30 jours'}
                  </span>
                </div>
              ) : (
                <div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                    Accès libre · Abonnement {formatUsd(settings.subscriptionUsd)} ou{' '}
                    {formatCdf(settings.subscriptionUsd * settings.usdToCdf)} / mois
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-amber-700">
                    Paiement mobile money bientôt disponible
                  </div>
                </div>
              )}
            </div>

            {!isSubscribed && (
              <button
                type="button"
                onClick={onOpenSubscribe}
                className="min-h-[44px] rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
              >
                Payer via Mobile Money
              </button>
            )}
          </div>
        </div>

        {/* Grades KPIs */}
        <div className="lg:col-span-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between">
            <span className="text-xs text-slate-500">Moyenne</span>
            <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {avgPercent}%
            </div>
            <span className="text-[11px] text-slate-500 font-mono tabular-nums">
              {((avgPercent / 100) * 20).toFixed(1).replace('.', ',')}/20
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between">
            <span className="text-xs text-slate-500">Meilleure note</span>
            <div className="mt-2 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
              {bestPercent}%
            </div>
            <span className="text-[11px] text-slate-500 font-mono tabular-nums">
              {((bestPercent / 100) * 20).toFixed(1).replace('.', ',')}/20
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between">
            <span className="text-xs text-slate-500">Épreuves</span>
            <div className="mt-2 font-mono text-2xl font-bold text-blue-700 tabular-nums">
              {attempts.length}
            </div>
            <span className="text-[11px] text-slate-500">Complétées</span>
          </div>
        </div>
      </div>

      {/* Offline Downloads Manager */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Mode hors ligne après téléchargement
            </h3>
            <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
              {offlineCourseIds.length}/{courses.length} matières enregistrées sur l'appareil ({offlineSizeKb} Ko utilisés)
              {offlineDownloadedAt ? ` · Mis à jour le ${formatShortDate(offlineDownloadedAt)}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleSimulatedOffline}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                simulatedOffline
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {simulatedOffline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
              <span>{simulatedOffline ? 'Quitter simulation hors ligne' : 'Tester hors ligne'}</span>
            </button>

            <button
              type="button"
              onClick={onDownloadAllOffline}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Tout télécharger</span>
            </button>

            {offlineCourseIds.length > 0 && (
              <button
                type="button"
                onClick={onClearOffline}
                aria-label="Vider le cache hors ligne"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Vider</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {courses.map((c) => {
            const downloaded = offlineCourseIds.includes(c.id);
            return (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-slate-900">{c.title}</div>
                  <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                    {c.chapters.length} chap. · {c.estimatedSizeKb} Ko
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => (downloaded ? onRemoveOfflineCourse(c.id) : onDownloadCourse(c))}
                  className={`min-h-[36px] shrink-0 rounded-lg px-2.5 text-[11px] font-medium ${
                    downloaded
                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {downloaded ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Prêt
                    </span>
                  ) : (
                    'Télécharger'
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Attempt History */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-blue-700" />
          <h3 className="text-base font-bold text-slate-900">Historique de mes notes</h3>
        </div>

        {attempts.length === 0 ? (
          <p className="py-4 text-sm text-slate-500">
            Aucune note enregistrée pour l'instant. Lancez un examen blanc ou une série de questions.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {attempts.map((att) => (
              <div
                key={att.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <div className="font-medium text-slate-900">{att.title}</div>
                  <div className="text-xs text-slate-500">
                    {formatShortDate(att.completedAt)} · Durée {formatDurationClock(att.durationSeconds)}
                  </div>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <div
                    className={`font-bold ${
                      att.percentage >= 50 ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {att.percentage}% ({att.score}/{att.total})
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Payments History & Admin Link */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="text-base font-bold text-slate-900">Mes paiements Mobile Money</h3>
          {payments.length === 0 ? (
            <p className="text-sm text-slate-500">Aucun paiement enregistré sur ce compte.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {payments.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-sm">
                  <div>
                    <div className="font-medium text-slate-900">
                      {p.provider} · {p.reference}
                    </div>
                    <div className="text-xs text-slate-500">{formatShortDate(p.createdAt)}</div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className="font-semibold text-slate-900">
                      {formatMoney(p.amount, p.currency)}
                    </div>
                    <div className="text-[11px] text-emerald-700">
                      {p.status === 'completed' ? 'Activé' : 'En attente'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="text-base font-bold text-slate-900">Espace Administration</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Gérez les cours, questions, abonnés, paiements Mobile Money et le taux de change USD/CDF.
          </p>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            Ouvrir le tableau administrateur
          </button>
        </section>
      </div>
    </div>
  );
};
