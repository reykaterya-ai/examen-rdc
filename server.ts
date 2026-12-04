import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { ALL_VALID_OPTIONS, getOptionCode, normalizeOptionSection } from './src/lib/exetatCatalog.js';
import { formatMonthLabel } from './src/lib/formatters.js';
import type {
  CourseSubject,
  CurrencyCode,
  ExamAttempt,
  MobileMoneyProvider,
  MonthlyRevenueStat,
  OptionSection,
  PastExamSession,
  PaymentRecord,
  Question,
  QuestionSourceType,
  StoredStudentUser,
} from './src/types/exetat.js';
import {
  db,
  hashSecret,
  isSubscriptionActive,
  normalizeEmail,
  normalizeRdcPhone,
  sanitizeStudentUser,
  saveDb,
  signToken,
  verifySecret,
  verifyToken,
} from './src/server/store.js';

interface AuthenticatedRequest extends Request {
  authUser?: StoredStudentUser;
  isAdmin?: boolean;
}

const VALID_OPTIONS: OptionSection[] = ALL_VALID_OPTIONS;
const VALID_PROVIDERS: MobileMoneyProvider[] = ['Airtel Money', 'Orange Money', 'M-Pesa'];
const VALID_CURRENCIES: CurrencyCode[] = ['USD', 'CDF'];

function getBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

function attachOptionalStudent(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (token) {
    const payload = verifyToken(token);
    if (payload && payload.role === 'student') {
      const user = db.users.find((u) => u.id === payload.sub);
      if (user) {
        req.authUser = user;
      }
    }
  }
  next();
}

function requireStudent(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Connexion requise avec votre adresse e-mail.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'student') {
    res.status(401).json({ error: 'Session expirée. Veuillez vous reconnecter.' });
    return;
  }
  const user = db.users.find((u) => u.id === payload.sub);
  if (!user) {
    res.status(401).json({ error: 'Compte élève introuvable.' });
    return;
  }
  req.authUser = user;
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Accès administrateur requis.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') {
    res.status(403).json({ error: 'Autorisation administrateur invalide ou expirée.' });
    return;
  }
  req.isAdmin = true;
  next();
}

function sanitizeCoursesForUser(courses: CourseSubject[], unlocked: boolean): CourseSubject[] {
  if (unlocked) return courses;
  return courses.map((course) => ({
    ...course,
    chapters: course.chapters.map((ch) => {
      if (ch.isFreePreview) return ch;
      return {
        ...ch,
        videoSlides: [],
        lessonText: [
          'Ce chapitre complet est réservé aux élèves abonnés (2,00 USD ou 5 000 CDF par mois — Paiement mobile money bientôt disponible).',
        ],
        summaryPoints: ['Abonnez-vous pour débloquer ce résumé complet et le mode hors ligne.'],
        exercises: [],
      };
    }),
  }));
}

function sanitizeQuestionsForUser(questions: Question[], unlocked: boolean): Question[] {
  if (unlocked) return questions;
  return questions.filter((q) => q.isFreePreview);
}

function getEnvAdminPasscode(): string | null {
  const val = process.env.ADMIN_PASSCODE?.trim();
  return val && val.length > 0 ? val : null;
}

function verifyEnvPasscode(input: string, envPasscode: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(envPasscode);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

const AUTH_FAIL_WINDOW_MS = 10 * 60 * 1000;
const AUTH_MAX_FAILURES = 5;
const adminLoginFailures = new Map<string, { count: number; resetAt: number }>();
const studentLoginFailures = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim().length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function isRateLimited(map: Map<string, { count: number; resetAt: number }>, key: string): boolean {
  const entry = map.get(key);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    map.delete(key);
    return false;
  }
  return entry.count >= AUTH_MAX_FAILURES;
}

function recordFailure(map: Map<string, { count: number; resetAt: number }>, key: string): void {
  const now = Date.now();
  const entry = map.get(key);
  if (!entry || now > entry.resetAt) {
    map.set(key, { count: 1, resetAt: now + AUTH_FAIL_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function isAdminRateLimited(ip: string): boolean {
  return isRateLimited(adminLoginFailures, ip);
}

function recordAdminFailure(ip: string): void {
  recordFailure(adminLoginFailures, ip);
}

function clearAdminFailures(ip: string): void {
  adminLoginFailures.delete(ip);
}

async function startServer(): Promise<express.Express> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: "Examen d'État RDC", timestamp: new Date().toISOString() });
  });

  app.get('/api/bootstrap', attachOptionalStudent, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser ?? null;
    const unlocked = isSubscriptionActive(user);
    const attempts = user ? db.attempts.filter((a) => a.userId === user.id) : [];
    const payments = user ? db.payments.filter((p) => p.userId === user.id) : [];
    res.json({
      settings: db.settings, user: user ? sanitizeStudentUser(user) : null,
      courses: sanitizeCoursesForUser(db.courses, unlocked),
      questions: sanitizeQuestionsForUser(db.questions, unlocked),
      pastExams: db.pastExams, attempts, payments,
    });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const province = typeof req.body?.province === 'string' ? req.body.province.trim() : 'Kinshasa';
    const optionInput = typeof req.body?.option === 'string' ? req.body.option : 'Scientifique';
    const option: OptionSection = normalizeOptionSection(optionInput);
    const email = normalizeEmail(rawEmail);

    if (!email) { res.status(400).json({ error: 'Veuillez entrer une adresse e-mail valide.' }); return; }
    if (password.length < 6 || password.length > 128) { res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères.' }); return; }
    if (fullName.length < 2 || fullName.length > 80) { res.status(400).json({ error: 'Veuillez entrer votre nom complet (2 à 80 caractères).' }); return; }

    const existing = db.users.find((u) => u.email.toLowerCase() === email);
    if (existing) { res.status(409).json({ error: 'Un compte existe déjà avec cette adresse e-mail. Connectez-vous plutôt.' }); return; }

    const now = new Date().toISOString();
    const user: StoredStudentUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`, email, passwordHash: hashSecret(password),
      fullName, province: province || 'Kinshasa', option, subscriptionStatus: 'free',
      subscriptionExpiresAt: null, createdAt: now, lastActiveAt: now,
    };

    db.users.push(user);
    saveDb(db);
    const token = signToken({ sub: user.id, role: 'student' });
    const unlocked = isSubscriptionActive(user);

    res.status(201).json({
      token, settings: db.settings, user: sanitizeStudentUser(user),
      courses: sanitizeCoursesForUser(db.courses, unlocked),
      questions: sanitizeQuestionsForUser(db.questions, unlocked),
      pastExams: db.pastExams, attempts: [], payments: [],
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const email = normalizeEmail(rawEmail);
    const rateKey = `${ip}:${email ?? 'invalid'}`;

    if (isRateLimited(studentLoginFailures, rateKey)) { res.status(429).json({ error: 'Trop de tentatives. Réessayez dans 10 minutes.' }); return; }
    if (!email || password.length === 0) { res.status(400).json({ error: 'Adresse e-mail et mot de passe requis.' }); return; }

    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !user.passwordHash || !verifySecret(password, user.passwordHash)) {
      recordFailure(studentLoginFailures, rateKey);
      res.status(401).json({ error: 'Adresse e-mail ou mot de passe incorrect.' });
      return;
    }

    studentLoginFailures.delete(rateKey);
    user.lastActiveAt = new Date().toISOString();
    saveDb(db);
    const token = signToken({ sub: user.id, role: 'student' });
    const unlocked = isSubscriptionActive(user);

    res.json({
      token, settings: db.settings, user: sanitizeStudentUser(user),
      courses: sanitizeCoursesForUser(db.courses, unlocked),
      questions: sanitizeQuestionsForUser(db.questions, unlocked),
      pastExams: db.pastExams, attempts: db.attempts.filter((a) => a.userId === user.id),
      payments: db.payments.filter((p) => p.userId === user.id),
    });
  });

  // ... (Vous pouvez garder toutes vos autres routes /api/me, /api/attempts, etc. telles quelles) ...

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  return app;
}

// Export compatible Vercel Serverless
export default async function handler(req: any, res: any) {
  const app = await startServer();
  return app(req, res);
}
