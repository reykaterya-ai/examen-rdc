import type { CurrencyCode, OptionSection } from '../types/exetat';
import { ALL_VALID_OPTIONS } from './exetatCatalog';

export const DRC_PROVINCES = [
  'Kinshasa',
  'Bas-Uele',
  'Équateur',
  'Haut-Katanga',
  'Haut-Lomami',
  'Haut-Uele',
  'Ituri',
  'Kasaï',
  'Kasaï-Central',
  'Kasaï-Oriental',
  'Kongo-Central',
  'Kwango',
  'Kwilu',
  'Lomami',
  'Lualaba',
  'Mai-Ndombe',
  'Maniema',
  'Mongala',
  'Nord-Kivu',
  'Nord-Ubangi',
  'Sankuru',
  'Sud-Kivu',
  'Sud-Ubangi',
  'Tanganyika',
  'Tshopo',
  'Tshuapa',
] as const;

export const OPTION_SECTIONS: OptionSection[] = ALL_VALID_OPTIONS;

export function formatUsd(amount: number): string {
  return `${amount.toFixed(2).replace('.', ',')} USD`;
}

export function formatCdf(amount: number): string {
  return `${Math.round(amount).toLocaleString('fr-FR')} CDF`;
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  return currency === 'USD' ? formatUsd(amount) : formatCdf(amount);
}

export function formatDurationClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fr-CD', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return monthKey;
  try {
    const date = new Date(Date.UTC(year, month - 1, 1));
    const formatted = new Intl.DateTimeFormat('fr-CD', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  } catch {
    return monthKey;
  }
}
