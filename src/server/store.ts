import crypto from 'node:crypto';
import type {
  AppSettings,
  CourseSubject,
  ExamAttempt,
  PastExamSession,
  PaymentRecord,
  Question,
  StoredStudentUser,
  StudentUser,
} from '../types/exetat.ts';
import {
  SEED_ATTEMPTS,
  SEED_COURSES,
  SEED_PAST_EXAMS,
  SEED_PAYMENTS,
  SEED_QUESTIONS,
  SEED_SETTINGS,
  SEED_USERS,
} from './seedData.ts';

import { getOptionCode, normalizeOptionSection } from '../lib/exetatCatalog.ts';

export interface DatabaseState {
  catalogVersion?: number;
  settings: AppSettings;
  courses: CourseSubject[];
  questions: Question[];
  pastExams: PastExamSession[];
  users: StoredStudentUser[];
  payments: PaymentRecord[];
  attempts: ExamAttempt[];
  adminCredentialHash: string | null;
}

const CURRENT_CATALOG_VERSION = 3;

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

function normalizeCoursesWithCodes(courses: CourseSubject[]): CourseSubject[] {
  return courses.map((c) => {
    const opt = normalizeOptionSection(c.option);
    return { ...c, option: opt, optionCode: c.optionCode || getOptionCode(opt) };
  });
}

function normalizeQuestionsWithCodes(questions: Question[]): Question[] {
  return questions.map((q) => {
    const opt = normalizeOptionSection(q.option);
    return {
      ...q,
      option: opt,
      optionCode: q.optionCode || getOptionCode(opt),
      sourceType: q.sourceType ?? 'entrainement',
      sourceReference: q.sourceReference ?? 'Sujet d’entraînement conforme au programme national E.32',
    };
  });
}

function createInitialDb(): DatabaseState {
  return {
    catalogVersion: CURRENT_CATALOG_VERSION,
    settings: { ...SEED_SETTINGS },
    courses: normalizeCoursesWithCodes(structuredClone(SEED_COURSES)),
    questions: normalizeQuestionsWithCodes(structuredClone(SEED_QUESTIONS)),
    pastExams: structuredClone(SEED_PAST_EXAMS),
    users: structuredClone(SEED_USERS),
    payments: structuredClone(SEED_PAYMENTS),
    attempts: structuredClone(SEED_ATTEMPTS),
    adminCredentialHash: null,
  };
}

// Stockage en mémoire (RAM) pour Vercel
export const db: DatabaseState = createInitialDb();

export function saveDb(_db: DatabaseState): void {
  // Sur Vercel, on ne sauvegarde pas sur le disque. 
  // La base de données reste en mémoire pendant que le serveur tourne.
  // Cette fonction est vide pour éviter les erreurs de fichier.
}

export function sanitizeStudentUser(user: StoredStudentUser): StudentUser {
  const { passwordHash: _removed, ...safeUser } = user;
  return safeUser;
}

export function normalizeEmail(input: string): string | null {
  const trimmed = input.trim().toLowerCase();
  if (trimmed.length < 5 || trimmed.length > 160) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return null;
  return trimmed;
}

export function normalizeRdcPhone(input: string): string | null {
  const cleaned = input.replace(/[\s\-().]/g, '');
  if (/^\+243[89]\d{8}$/.test(cleaned)) return cleaned;
  if (/^243[89]\d{8}$/.test(cleaned)) return `+${cleaned}`;
  if (/^0[89]\d{8}$/.test(cleaned)) return `+243${cleaned.slice(1)}`;
  if (/^[89]\d{8}$/.test(cleaned)) return `+243${cleaned}`;
  return null;
}

export function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifySecret(secret: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexKey] = parts;
  const expected = Buffer.from(hexKey, 'hex');
  const actual = crypto.scryptSync(secret, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export interface TokenPayload {
  sub: string;
  role: 'student' | 'admin';
  exp: number;
}

export function signToken(payload: Omit<TokenPayload, 'exp'>, ttlSeconds = 60 * 60 * 24 * 7): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!decoded || typeof decoded.sub !== 'string' || typeof decoded.exp !== 'number') {
      return null;
    }
    if (decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function isSubscriptionActive(user: StudentUser | null): boolean {
  if (!user || user.subscriptionStatus !== 'active') return false;
  if (!user.subscriptionExpiresAt) return true;
  return new Date(user.subscriptionExpiresAt).getTime() > Date.now();
}
