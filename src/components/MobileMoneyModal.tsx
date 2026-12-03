import React, { useState } from 'react';
import { CheckCircle2, Lock, ShieldCheck, Smartphone, X } from 'lucide-react';
import { formatCdf, formatMoney, formatUsd } from '../lib/formatters';
import type {
  AppSettings,
  CourseSubject,
  CurrencyCode,
  MobileMoneyProvider,
  PaymentRecord,
  Question,
  StudentUser,
} from '../types/exetat';

interface MobileMoneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: StudentUser | null;
  authToken: string | null;
  settings: AppSettings;
  onRequireLogin: () => void;
  onPaymentSuccess: (data: {
    payment: PaymentRecord;
    user: StudentUser;
    courses: CourseSubject[];
    questions: Question[];
  }) => void;
}

const PROVIDERS: { name: MobileMoneyProvider; prefixes: string; colorClass: string }[] = [
  { name: 'Airtel Money', prefixes: '097 · 099', colorClass: 'border-red-300 bg-red-50 text-red-900' },
  { name: 'Orange Money', prefixes: '084 · 085 · 089', colorClass: 'border-amber-300 bg-amber-50 text-amber-900' },
  { name: 'M-Pesa', prefixes: '081 · 082 · 083', colorClass: 'border-emerald-300 bg-emerald-50 text-emerald-900' },
];

export const MobileMoneyModal: React.FC<MobileMoneyModalProps> = ({
  isOpen,
  onClose,
  user,
  authToken,
  settings,
  onRequireLogin,
  onPaymentSuccess,
}) => {
  const [provider, setProvider] = useState<MobileMoneyProvider>('M-Pesa');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [payPhone, setPayPhone] = useState(user?.phone || '+243 ');
  const [pendingPayment, setPendingPayment] = useState<PaymentRecord | null>(null);
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  if (!isOpen) return null;

  const usdPrice = settings.subscriptionUsd;
  const cdfPrice = Math.round(usdPrice * settings.usdToCdf);

  const handleInitiate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !user) {
      onRequireLogin();
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/payments/initiate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          provider,
          currency,
          phone: payPhone || user.phone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Échec d’initiation Mobile Money.');
        return;
      }
      setPendingPayment(data.payment);
      setPin('');
    } catch {
      setError('Erreur de connexion au service Mobile Money.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !pendingPayment) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/payments/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          paymentId: pendingPayment.id,
          pin,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Code PIN invalide.');
        return;
      }
      setConfirmed(true);
      onPaymentSuccess(data);
    } catch {
      setError('Erreur lors de la validation du paiement.');
    } finally {
      setLoading(false);
    }
  };

  const resetAndClose = () => {
    setPendingPayment(null);
    setConfirmed(false);
    setPin('');
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="momo-modal-title"
    >
      <div className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl border border-slate-200 bg-white p-6 shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="momo-modal-title" className="text-lg font-bold text-slate-900">
              Abonnement Examen d'État RDC
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {formatUsd(usdPrice)} ou {formatCdf(cdfPrice)} par mois · 1 USD = {formatCdf(settings.usdToCdf)}
            </p>
            <p className="text-[11px] font-medium text-amber-700 mt-0.5">
              Paiement mobile money bientôt disponible
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Fermer"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!user && (
          <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
            <p className="font-medium">Connectez-vous d'abord par e-mail</p>
            <p className="mt-1 text-xs text-blue-800">
              Votre abonnement est lié à votre adresse e-mail pour rester actif même en changeant d'appareil.
            </p>
            <button
              type="button"
              onClick={onRequireLogin}
              className="mt-3 min-h-[44px] rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              M'inscrire / Me connecter
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
            {error}
          </div>
        )}

        {confirmed && pendingPayment ? (
          <div className="mt-5 text-center space-y-4 py-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Abonnement activé automatiquement</h3>
              <p className="mt-1 text-sm text-slate-600 tabular-nums">
                Paiement de{' '}
                <strong>{formatMoney(pendingPayment.amount, pendingPayment.currency)}</strong> confirmé via{' '}
                {pendingPayment.provider}.
              </p>
              <p className="mt-1 font-mono text-xs text-slate-500">
                Réf : {pendingPayment.reference}
              </p>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="min-h-[48px] w-full rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Commencer mes révisions
            </button>
          </div>
        ) : pendingPayment ? (
          <form onSubmit={handleConfirm} className="mt-5 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Opérateur</span>
                <span className="font-semibold text-slate-900">{pendingPayment.provider}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Numéro débité</span>
                <span className="font-mono text-slate-900">{pendingPayment.phone}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Référence transaction</span>
                <span className="font-mono text-slate-900">{pendingPayment.reference}</span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex items-center justify-between">
                <span className="font-medium text-slate-700">Montant à confirmer</span>
                <span className="font-mono text-base font-bold text-blue-700 tabular-nums">
                  {formatMoney(pendingPayment.amount, pendingPayment.currency)}
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="momo-pin" className="block text-xs font-medium text-slate-700 mb-1.5">
                Confirmez la demande USSD {pendingPayment.provider} (PIN 4 chiffres)
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="momo-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="••••"
                  className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-center font-mono text-lg tracking-[0.4em] text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Votre compte est débloqué instantanément après validation.
              </p>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setPendingPayment(null)}
                className="min-h-[48px] rounded-xl border border-slate-300 px-4 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Modifier
              </button>
              <button
                type="submit"
                disabled={loading || pin.length !== 4}
                className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{loading ? 'Activation...' : 'Confirmer le paiement'}</span>
              </button>
            </div>
          </form>
        ) : (
          user && (
            <form onSubmit={handleInitiate} className="mt-5 space-y-4">
              {/* Currency selector (USD or CDF only) */}
              <div>
                <span className="block text-xs font-medium text-slate-700 mb-1.5">
                  Choisir la devise de paiement
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setCurrency('USD')}
                    className={`min-h-[56px] rounded-xl border p-3 text-left transition-colors ${
                      currency === 'USD'
                        ? 'border-blue-700 bg-blue-50 text-blue-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs text-slate-500">Dollars américains</div>
                    <div className="font-mono text-base font-bold tabular-nums">{formatUsd(usdPrice)}</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency('CDF')}
                    className={`min-h-[56px] rounded-xl border p-3 text-left transition-colors ${
                      currency === 'CDF'
                        ? 'border-blue-700 bg-blue-50 text-blue-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs text-slate-500">Francs congolais</div>
                    <div className="font-mono text-base font-bold tabular-nums">{formatCdf(cdfPrice)}</div>
                  </button>
                </div>
                <p className="mt-2 text-xs font-medium text-amber-700">
                  Paiement mobile money bientôt disponible
                </p>
              </div>

              {/* Mobile Money provider */}
              <div>
                <span className="block text-xs font-medium text-slate-700 mb-1.5">
                  Opérateur Mobile Money
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {PROVIDERS.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setProvider(item.name)}
                      className={`min-h-[52px] rounded-xl border p-2.5 text-left transition-colors ${
                        provider === item.name
                          ? `${item.colorClass} font-semibold`
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs font-semibold">{item.name}</div>
                      <div className="text-[11px] opacity-75 font-mono">{item.prefixes}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="momo-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Numéro {provider} à débiter
                </label>
                <div className="relative">
                  <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="momo-phone"
                    type="tel"
                    required
                    value={payPhone}
                    onChange={(e) => setPayPhone(e.target.value)}
                    placeholder="+243 81 234 5678"
                    className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 transition-colors"
              >
                <span>
                  {loading
                    ? 'Envoi de la demande...'
                    : `Payer ${formatMoney(currency === 'USD' ? usdPrice : cdfPrice, currency)} via ${provider}`}
                </span>
              </button>
            </form>
          )
        )}
      </div>
    </div>
  );
};
