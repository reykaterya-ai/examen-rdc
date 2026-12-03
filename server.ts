import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { ALL_VALID_OPTIONS, getOptionCode, normalizeOptionSection } from './src/lib/exetatCatalog.ts';
import { formatMonthLabel } from './src/lib/formatters.ts';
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
} from './src/types/exetat.ts';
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
} from './src/server/store.ts';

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

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: "Examen d'État RDC",
      timestamp: new Date().toISOString(),
    });
  });

  // Bootstrap data for client (works for guests & authenticated students)
  app.get('/api/bootstrap', attachOptionalStudent, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser ?? null;
    const unlocked = isSubscriptionActive(user);
    const attempts = user ? db.attempts.filter((a) => a.userId === user.id) : [];
    const payments = user ? db.payments.filter((p) => p.userId === user.id) : [];

    res.json({
      settings: db.settings,
      user: user ? sanitizeStudentUser(user) : null,
      courses: sanitizeCoursesForUser(db.courses, unlocked),
      questions: sanitizeQuestionsForUser(db.questions, unlocked),
      pastExams: db.pastExams,
      attempts,
      payments,
    });
  });

  // Email + Password Student Registration
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const province = typeof req.body?.province === 'string' ? req.body.province.trim() : 'Kinshasa';
    const optionInput = typeof req.body?.option === 'string' ? req.body.option : 'Scientifique';
    const option: OptionSection = normalizeOptionSection(optionInput);

    const email = normalizeEmail(rawEmail);
    if (!email) {
      res.status(400).json({ error: 'Veuillez entrer une adresse e-mail valide.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères.' });
      return;
    }
    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'Veuillez entrer votre nom complet (2 à 80 caractères).' });
      return;
    }

    const existing = db.users.find((u) => u.email.toLowerCase() === email);
    if (existing) {
      res.status(409).json({
        error: 'Un compte existe déjà avec cette adresse e-mail. Connectez-vous plutôt.',
      });
      return;
    }

    const now = new Date().toISOString();
    const user: StoredStudentUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      email,
      passwordHash: hashSecret(password),
      fullName,
      province: province || 'Kinshasa',
      option,
      subscriptionStatus: 'free',
      subscriptionExpiresAt: null,
      createdAt: now,
      lastActiveAt: now,
    };

    db.users.push(user);
    saveDb(db);

    const token = signToken({ sub: user.id, role: 'student' });
    const unlocked = isSubscriptionActive(user);

    res.status(201).json({
      token,
      settings: db.settings,
      user: sanitizeStudentUser(user),
      courses: sanitizeCoursesForUser(db.courses, unlocked),
      questions: sanitizeQuestionsForUser(db.questions, unlocked),
      pastExams: db.pastExams,
      attempts: [],
      payments: [],
    });
  });

  // Email + Password Student Login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const email = normalizeEmail(rawEmail);
    const rateKey = `${ip}:${email ?? 'invalid'}`;

    if (isRateLimited(studentLoginFailures, rateKey)) {
      res.status(429).json({ error: 'Trop de tentatives. Réessayez dans 10 minutes.' });
      return;
    }

    if (!email || password.length === 0) {
      res.status(400).json({ error: 'Adresse e-mail et mot de passe requis.' });
      return;
    }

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
      token,
      settings: db.settings,
      user: sanitizeStudentUser(user),
      courses: sanitizeCoursesForUser(db.courses, unlocked),
      questions: sanitizeQuestionsForUser(db.questions, unlocked),
      pastExams: db.pastExams,
      attempts: db.attempts.filter((a) => a.userId === user.id),
      payments: db.payments.filter((p) => p.userId === user.id),
    });
  });

  app.get('/api/me', requireStudent, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    user.lastActiveAt = new Date().toISOString();
    saveDb(db);
    const unlocked = isSubscriptionActive(user);
    res.json({
      settings: db.settings,
      user: sanitizeStudentUser(user),
      courses: sanitizeCoursesForUser(db.courses, unlocked),
      questions: sanitizeQuestionsForUser(db.questions, unlocked),
      pastExams: db.pastExams,
      attempts: db.attempts.filter((a) => a.userId === user.id),
      payments: db.payments.filter((p) => p.userId === user.id),
    });
  });

  // Save quiz or mock exam attempts (syncs online & offline results)
  app.post('/api/attempts', requireStudent, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const type = req.body?.type === 'mock_exam' ? 'mock_exam' : 'quiz';
    const subjectId = typeof req.body?.subjectId === 'string' ? req.body.subjectId.slice(0, 60) : 'all';
    const title =
      typeof req.body?.title === 'string' && req.body.title.trim().length > 0
        ? req.body.title.trim().slice(0, 120)
        : "Session d'entraînement";
    const score = Number(req.body?.score);
    const total = Number(req.body?.total);
    const durationSeconds = Math.max(1, Math.min(36000, Math.round(Number(req.body?.durationSeconds) || 60)));

    if (!Number.isFinite(score) || !Number.isFinite(total) || total <= 0 || score < 0 || score > total) {
      res.status(400).json({ error: 'Résultat d’évaluation invalide.' });
      return;
    }

    const attempt: ExamAttempt = {
      id: `att-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      type,
      subjectId,
      title,
      score: Math.round(score),
      total: Math.round(total),
      percentage: Math.round((score / total) * 100),
      durationSeconds,
      completedAt: new Date().toISOString(),
      answers: Array.isArray(req.body?.answers) ? req.body.answers.slice(0, 100) : undefined,
    };

    db.attempts.unshift(attempt);
    user.lastActiveAt = new Date().toISOString();
    saveDb(db);

    res.status(201).json({ attempt });
  });

  // Mobile Money Payments (USD or CDF, automatic activation)
  app.post('/api/payments/initiate', requireStudent, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const provider = req.body?.provider as MobileMoneyProvider;
    const currency = req.body?.currency as CurrencyCode;
    const rawPayPhone = typeof req.body?.phone === 'string' ? req.body.phone : user.phone ?? '';
    const payPhone = normalizeRdcPhone(rawPayPhone);

    if (!VALID_PROVIDERS.includes(provider)) {
      res.status(400).json({ error: 'Opérateur Mobile Money non pris en charge.' });
      return;
    }
    if (!VALID_CURRENCIES.includes(currency)) {
      res.status(400).json({ error: 'Devise invalide. Utilisez uniquement USD ou CDF.' });
      return;
    }
    if (!payPhone) {
      res.status(400).json({ error: 'Numéro Mobile Money RDC invalide.' });
      return;
    }

    const usdAmount = db.settings.subscriptionUsd;
    const amount = currency === 'USD' ? usdAmount : Math.round(usdAmount * db.settings.usdToCdf);
    const prefix = provider === 'Airtel Money' ? 'AM' : provider === 'Orange Money' ? 'OM' : 'MP';
    const reference = `${prefix}${Date.now().toString().slice(-6)}-${crypto.randomInt(1000, 9999)}`;

    const payment: PaymentRecord = {
      id: `pay-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      userName: user.fullName,
      phone: payPhone,
      provider,
      currency,
      amount,
      amountUsdEquivalent: usdAmount,
      exchangeRateUsed: db.settings.usdToCdf,
      reference,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    db.payments.unshift(payment);
    saveDb(db);

    res.status(201).json({ payment });
  });

  app.post('/api/payments/confirm', requireStudent, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const paymentId = typeof req.body?.paymentId === 'string' ? req.body.paymentId : '';
    const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';

    if (!/^\d{4}$/.test(pin)) {
      res.status(400).json({ error: 'Entrez votre code secret Mobile Money à 4 chiffres pour valider.' });
      return;
    }

    const payment = db.payments.find((p) => p.id === paymentId && p.userId === user.id);
    if (!payment) {
      res.status(404).json({ error: 'Transaction Mobile Money introuvable.' });
      return;
    }

    if (payment.status !== 'completed') {
      payment.status = 'completed';
      const now = new Date();
      const currentExpiry = user.subscriptionExpiresAt ? new Date(user.subscriptionExpiresAt).getTime() : 0;
      const baseTime = Math.max(now.getTime(), currentExpiry);
      const nextExpiry = new Date(
        baseTime + db.settings.subscriptionDurationDays * 24 * 60 * 60 * 1000
      );
      user.subscriptionStatus = 'active';
      user.subscriptionExpiresAt = nextExpiry.toISOString();
      user.lastActiveAt = now.toISOString();
      saveDb(db);
    }

    res.json({
      payment,
      user: sanitizeStudentUser(user),
      courses: db.courses,
      questions: db.questions,
    });
  });

  // Admin Authentication & First-Run Bootstrap (never exposes env secrets or hashes)
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const hasAdminCredential = Boolean(getEnvAdminPasscode()) || Boolean(db.adminCredentialHash);
    res.json({ hasAdminCredential });
  });

  app.post('/api/admin/claim', (req: Request, res: Response) => {
    if (getEnvAdminPasscode() || db.adminCredentialHash) {
      res.status(409).json({
        error: 'Un accès administrateur est déjà configuré. Utilisez le formulaire de connexion.',
      });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: 'Le mot de passe administrateur doit contenir au moins 8 caractères.',
      });
      return;
    }
    const weakPasswords = ['12345678', 'password', 'admin123', 'admin1234', '00000000'];
    if (weakPasswords.includes(password.toLowerCase())) {
      res.status(400).json({
        error: 'Choisissez un mot de passe administrateur plus robuste.',
      });
      return;
    }

    db.adminCredentialHash = hashSecret(password);
    saveDb(db);
    const token = signToken({ sub: 'admin', role: 'admin' }, 60 * 60 * 12);
    res.json({ token });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (isAdminRateLimited(ip)) {
      res.status(429).json({
        error: 'Trop de tentatives échouées. Réessayez dans 10 minutes.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const envPasscode = getEnvAdminPasscode();

    if (envPasscode) {
      if (!verifyEnvPasscode(password, envPasscode)) {
        recordAdminFailure(ip);
        res.status(401).json({ error: 'Mot de passe administrateur incorrect.' });
        return;
      }
    } else if (db.adminCredentialHash) {
      if (!verifySecret(password, db.adminCredentialHash)) {
        recordAdminFailure(ip);
        res.status(401).json({ error: 'Mot de passe administrateur incorrect.' });
        return;
      }
    } else {
      res.status(400).json({ error: "Veuillez d'abord initialiser le mot de passe administrateur." });
      return;
    }

    clearAdminFailures(ip);
    const token = signToken({ sub: 'admin', role: 'admin' }, 60 * 60 * 12);
    res.json({ token });
  });

  // Protected Admin Dashboard Endpoints
  app.get('/api/admin/overview', requireAdmin, (_req: Request, res: Response) => {
    const completedPayments = db.payments.filter((p) => p.status === 'completed');
    const totalRevenueUsd = completedPayments.reduce((sum, p) => sum + p.amountUsdEquivalent, 0);
    const totalRevenueCdf = completedPayments.reduce(
      (sum, p) =>
        sum +
        (p.currency === 'CDF'
          ? p.amount
          : Math.round(p.amountUsdEquivalent * (p.exchangeRateUsed || db.settings.usdToCdf))),
      0
    );
    const activeSubscribers = db.users.filter((u) => isSubscriptionActive(u)).length;
    const totalChapters = db.courses.reduce((sum, c) => sum + c.chapters.length, 0);

    const currentMonthKey = new Date().toISOString().slice(0, 7);
    const monthBuckets = new Map<string, MonthlyRevenueStat>();
    monthBuckets.set(currentMonthKey, {
      monthKey: currentMonthKey,
      monthLabel: formatMonthLabel(currentMonthKey),
      subscriptionCount: 0,
      totalUsd: 0,
      totalCdf: 0,
    });

    for (const p of completedPayments) {
      const monthKey = p.createdAt.slice(0, 7);
      const existing = monthBuckets.get(monthKey) ?? {
        monthKey,
        monthLabel: formatMonthLabel(monthKey),
        subscriptionCount: 0,
        totalUsd: 0,
        totalCdf: 0,
      };
      existing.subscriptionCount += 1;
      existing.totalUsd += p.amountUsdEquivalent;
      existing.totalCdf +=
        p.currency === 'CDF'
          ? p.amount
          : Math.round(p.amountUsdEquivalent * (p.exchangeRateUsed || db.settings.usdToCdf));
      monthBuckets.set(monthKey, existing);
    }

    const monthlyRevenue = Array.from(monthBuckets.values()).sort((a, b) =>
      b.monthKey.localeCompare(a.monthKey)
    );
    const currentMonthStat = monthBuckets.get(currentMonthKey)!;

    res.json({
      settings: db.settings,
      courses: db.courses,
      questions: db.questions,
      pastExams: db.pastExams,
      subscribers: db.users.map(sanitizeStudentUser),
      payments: db.payments,
      monthlyRevenue,
      stats: {
        totalSubscribers: db.users.length,
        activeSubscribers,
        currentMonthSubscriptions: currentMonthStat.subscriptionCount,
        currentMonthRevenueUsd: currentMonthStat.totalUsd,
        currentMonthRevenueCdf: currentMonthStat.totalCdf,
        totalRevenueUsd,
        totalRevenueCdf,
        totalQuestions: db.questions.length,
        totalChapters,
        totalPastExams: db.pastExams.length,
      },
    });
  });

  app.put('/api/admin/exchange-rate', requireAdmin, (req: Request, res: Response) => {
    const rate = Number(req.body?.usdToCdf);
    const subUsd = req.body?.subscriptionUsd !== undefined ? Number(req.body.subscriptionUsd) : db.settings.subscriptionUsd;

    if (!Number.isFinite(rate) || rate < 500 || rate > 50000) {
      res.status(400).json({ error: 'Le taux de change USD/CDF doit être compris entre 500 et 50 000 CDF.' });
      return;
    }
    if (!Number.isFinite(subUsd) || subUsd < 0.5 || subUsd > 100) {
      res.status(400).json({ error: 'Le tarif d’abonnement en USD est invalide.' });
      return;
    }

    db.settings = {
      ...db.settings,
      usdToCdf: Math.round(rate),
      subscriptionUsd: Number(subUsd.toFixed(2)),
      updatedAt: new Date().toISOString(),
    };
    saveDb(db);
    res.json({ settings: db.settings });
  });

  app.post('/api/admin/courses', requireAdmin, (req: Request, res: Response) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const shortDescription =
      typeof req.body?.shortDescription === 'string' ? req.body.shortDescription.trim() : '';
    const optionInput = typeof req.body?.option === 'string' ? req.body.option : 'Toutes';
    const option: OptionSection = VALID_OPTIONS.includes(optionInput as OptionSection)
      ? (optionInput as OptionSection)
      : 'Toutes';

    if (title.length < 3 || title.length > 80) {
      res.status(400).json({ error: 'Le titre du cours doit contenir entre 3 et 80 caractères.' });
      return;
    }

    const newCourse: CourseSubject = {
      id: `subj-${crypto.randomUUID().slice(0, 6)}`,
      title,
      option,
      optionCode: getOptionCode(option),
      shortDescription:
        shortDescription || `Cours officiel de préparation à l'Examen d'État pour ${title}.`,
      estimatedSizeKb: 24,
      chapters: [],
    };

    db.courses.push(newCourse);
    saveDb(db);
    res.status(201).json({ course: newCourse });
  });

  app.post('/api/admin/courses/:courseId/chapters', requireAdmin, (req: Request, res: Response) => {
    const course = db.courses.find((c) => c.id === req.params.courseId);
    if (!course) {
      res.status(404).json({ error: 'Matière introuvable.' });
      return;
    }

    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const lessonParagraph =
      typeof req.body?.lessonText === 'string' ? req.body.lessonText.trim() : '';
    const summaryText =
      typeof req.body?.summary === 'string' ? req.body.summary.trim() : '';
    const exerciseQuestion =
      typeof req.body?.exerciseQuestion === 'string' ? req.body.exerciseQuestion.trim() : '';
    const exerciseSolution =
      typeof req.body?.exerciseSolution === 'string' ? req.body.exerciseSolution.trim() : '';
    const isFreePreview = Boolean(req.body?.isFreePreview);

    if (title.length < 3 || lessonParagraph.length < 10) {
      res.status(400).json({ error: 'Titre et contenu du chapitre requis.' });
      return;
    }

    const nextNum = course.chapters.length + 1;
    const chapter = {
      id: `${course.id}-ch${nextNum}-${crypto.randomUUID().slice(0, 4)}`,
      number: nextNum,
      title,
      durationMinutes: 15,
      isFreePreview,
      videoDurationLabel: '2 min 30 s',
      videoSlides: [
        {
          title,
          durationSec: 45,
          visualFormula: title,
          bulletPoints: summaryText
            ? summaryText.split('\n').filter(Boolean).slice(0, 4)
            : [lessonParagraph.slice(0, 110)],
          narration: summaryText || lessonParagraph.slice(0, 160),
        },
      ],
      lessonText: lessonParagraph.split('\n').filter((p: string) => p.trim().length > 0),
      summaryPoints: summaryText
        ? summaryText.split('\n').filter((p: string) => p.trim().length > 0)
        : ['Point clé à retenir pour l’Examen d’État.'],
      exercises:
        exerciseQuestion.length > 3
          ? [
              {
                id: `ex-${crypto.randomUUID().slice(0, 6)}`,
                question: exerciseQuestion,
                hint: 'Relisez le résumé du chapitre avant de répondre.',
                solution: exerciseSolution || 'Voir le corrigé détaillé dans la leçon.',
              },
            ]
          : [],
    };

    course.chapters.push(chapter);
    course.estimatedSizeKb += 12;
    saveDb(db);
    res.status(201).json({ chapter, course });
  });

  app.delete(
    '/api/admin/courses/:courseId/chapters/:chapterId',
    requireAdmin,
    (req: Request, res: Response) => {
      const course = db.courses.find((c) => c.id === req.params.courseId);
      if (!course) {
        res.status(404).json({ error: 'Matière introuvable.' });
        return;
      }
      const before = course.chapters.length;
      course.chapters = course.chapters
        .filter((ch) => ch.id !== req.params.chapterId)
        .map((ch, idx) => ({ ...ch, number: idx + 1 }));
      if (course.chapters.length === before) {
        res.status(404).json({ error: 'Chapitre introuvable.' });
        return;
      }
      saveDb(db);
      res.json({ ok: true });
    }
  );

  // Admin Past Exam Sessions (Anciens examens par année, code d'option et matière)
  app.post('/api/admin/past-exams', requireAdmin, (req: Request, res: Response) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const year = typeof req.body?.year === 'string' ? req.body.year.trim() : '';
    const subjectId = typeof req.body?.subjectId === 'string' ? req.body.subjectId.trim() : '';
    const course = db.courses.find((c) => c.id === subjectId);
    const rawOption = typeof req.body?.option === 'string' ? req.body.option.trim() : '';
    const option: OptionSection = course
      ? course.option
      : VALID_OPTIONS.includes(rawOption as OptionSection)
        ? (rawOption as OptionSection)
        : normalizeOptionSection(rawOption);
    const optionCode =
      typeof req.body?.optionCode === 'string' && /^\d{3}$/.test(req.body.optionCode.trim())
        ? req.body.optionCode.trim()
        : getOptionCode(option);

    const sessionType =
      req.body?.sessionType === 'Session ordinaire' || req.body?.sessionType === 'Hors-session'
        ? req.body.sessionType
        : 'Série d’entraînement';
    const isVerifiedOfficial = Boolean(req.body?.isVerifiedOfficial);
    const sourceNote =
      typeof req.body?.sourceNote === 'string' ? req.body.sourceNote.trim().slice(0, 220) : '';

    if (!/^\d{4}$/.test(year)) {
      res.status(400).json({ error: 'Année invalide (ex. 2025, 2024, 2023, 2022).' });
      return;
    }
    if (title.length < 4 || title.length > 140) {
      res.status(400).json({ error: 'Le titre de la session doit contenir entre 4 et 140 caractères.' });
      return;
    }
    if (isVerifiedOfficial && sourceNote.length < 4) {
      res.status(400).json({
        error: 'Indiquez la référence officielle vérifiée (ex. Cahier EPST / Inspection Générale) pour un sujet officiel.',
      });
      return;
    }

    const pastExam: PastExamSession = {
      id: `exam-${year}-${optionCode}-${crypto.randomUUID().slice(0, 6)}`,
      title,
      year,
      option,
      optionCode,
      subjectId: course ? course.id : subjectId || 'all',
      subjectTitle: course ? course.title : typeof req.body?.subjectTitle === 'string' && req.body.subjectTitle.trim() ? req.body.subjectTitle.trim() : 'Toutes matières',
      sessionType,
      isVerifiedOfficial,
      sourceNote:
        sourceNote ||
        (isVerifiedOfficial
          ? `Session officielle ${year} (Code ${optionCode})`
          : `Série d'entraînement ${year} — Programme national E.32`),
      createdAt: new Date().toISOString(),
    };

    db.pastExams.unshift(pastExam);
    saveDb(db);
    res.status(201).json({ pastExam });
  });

  app.delete('/api/admin/past-exams/:id', requireAdmin, (req: Request, res: Response) => {
    const before = db.pastExams.length;
    db.pastExams = db.pastExams.filter((e) => e.id !== req.params.id);
    if (db.pastExams.length === before) {
      res.status(404).json({ error: 'Ancien examen introuvable.' });
      return;
    }
    // Detach deleted pastExamId from linked questions cleanly
    db.questions = db.questions.map((q) =>
      q.pastExamId === req.params.id ? { ...q, pastExamId: undefined } : q
    );
    saveDb(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/questions', requireAdmin, (req: Request, res: Response) => {
    const subjectId = typeof req.body?.subjectId === 'string' ? req.body.subjectId : '';
    const course = db.courses.find((c) => c.id === subjectId);
    if (!course) {
      res.status(400).json({ error: 'Matière sélectionnée introuvable.' });
      return;
    }

    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const choices = Array.isArray(req.body?.choices)
      ? req.body.choices.map((c: unknown) => String(c).trim()).filter(Boolean)
      : [];
    const correctIndex = Number(req.body?.correctIndex);
    const explanation = typeof req.body?.explanation === 'string' ? req.body.explanation.trim() : '';
    const year = typeof req.body?.year === 'string' && /^\d{4}$/.test(req.body.year.trim())
      ? req.body.year.trim()
      : '2025';
    const difficulty =
      req.body?.difficulty === 'Facile' || req.body?.difficulty === 'Moyen'
        ? req.body.difficulty
        : 'Exetat';
    const sourceType: QuestionSourceType =
      req.body?.sourceType === 'officiel_verifie' ? 'officiel_verifie' : 'entrainement';
    const sourceReference =
      typeof req.body?.sourceReference === 'string' && req.body.sourceReference.trim().length > 0
        ? req.body.sourceReference.trim().slice(0, 200)
        : sourceType === 'officiel_verifie'
          ? `Item officiel vérifié Exetat ${year} (Code ${course.optionCode || getOptionCode(course.option)})`
          : 'Série d’entraînement conforme au programme national E.32';
    const rawPastExamId = typeof req.body?.pastExamId === 'string' ? req.body.pastExamId.trim() : '';
    const pastExamId =
      rawPastExamId && db.pastExams.some((e) => e.id === rawPastExamId) ? rawPastExamId : undefined;

    if (prompt.length < 5 || choices.length < 2 || choices.length > 5) {
      res.status(400).json({ error: 'Énoncé et 2 à 5 choix de réponse requis.' });
      return;
    }
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= choices.length) {
      res.status(400).json({ error: 'Indice de bonne réponse invalide.' });
      return;
    }

    const question: Question = {
      id: `q-${crypto.randomUUID().slice(0, 8)}`,
      subjectId: course.id,
      subjectTitle: course.title,
      option: course.option,
      optionCode: course.optionCode || getOptionCode(course.option),
      pastExamId,
      chapterTitle:
        typeof req.body?.chapterTitle === 'string' && req.body.chapterTitle.trim()
          ? req.body.chapterTitle.trim()
          : course.chapters[0]?.title || 'Général',
      year,
      difficulty,
      sourceType,
      sourceReference,
      prompt,
      choices,
      correctIndex,
      explanation: explanation || 'Bonne réponse conforme au corrigé officiel.',
      isFreePreview: Boolean(req.body?.isFreePreview),
    };

    db.questions.unshift(question);
    saveDb(db);
    res.status(201).json({ question });
  });

  app.put('/api/admin/questions/:id', requireAdmin, (req: Request, res: Response) => {
    const existingIdx = db.questions.findIndex((q) => q.id === req.params.id);
    if (existingIdx === -1) {
      res.status(404).json({ error: 'Question introuvable.' });
      return;
    }
    const existing = db.questions[existingIdx];

    const subjectId =
      typeof req.body?.subjectId === 'string' ? req.body.subjectId : existing.subjectId;
    const course = db.courses.find((c) => c.id === subjectId);
    if (!course) {
      res.status(400).json({ error: 'Matière sélectionnée introuvable.' });
      return;
    }

    const prompt =
      typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : existing.prompt;
    const choices = Array.isArray(req.body?.choices)
      ? req.body.choices.map((c: unknown) => String(c).trim()).filter(Boolean)
      : existing.choices;
    const correctIndex =
      req.body?.correctIndex !== undefined ? Number(req.body.correctIndex) : existing.correctIndex;
    const explanation =
      typeof req.body?.explanation === 'string'
        ? req.body.explanation.trim()
        : existing.explanation;
    const year =
      typeof req.body?.year === 'string' && /^\d{4}$/.test(req.body.year.trim())
        ? req.body.year.trim()
        : existing.year;
    const difficulty =
      req.body?.difficulty === 'Facile' ||
      req.body?.difficulty === 'Moyen' ||
      req.body?.difficulty === 'Exetat'
        ? req.body.difficulty
        : existing.difficulty;
    const sourceType: QuestionSourceType =
      req.body?.sourceType === 'officiel_verifie'
        ? 'officiel_verifie'
        : req.body?.sourceType === 'entrainement'
          ? 'entrainement'
          : existing.sourceType ?? 'entrainement';
    const sourceReference =
      typeof req.body?.sourceReference === 'string' && req.body.sourceReference.trim().length > 0
        ? req.body.sourceReference.trim().slice(0, 200)
        : existing.sourceReference ??
          (sourceType === 'officiel_verifie'
            ? `Item officiel vérifié Exetat ${year}`
            : 'Série d’entraînement conforme au programme national E.32');
    const rawPastExamId =
      typeof req.body?.pastExamId === 'string' ? req.body.pastExamId.trim() : '';
    const pastExamId =
      req.body?.pastExamId === ''
        ? undefined
        : rawPastExamId && db.pastExams.some((e) => e.id === rawPastExamId)
          ? rawPastExamId
          : existing.pastExamId;

    if (prompt.length < 5 || choices.length < 2 || choices.length > 5) {
      res.status(400).json({ error: 'Énoncé et 2 à 5 choix de réponse requis.' });
      return;
    }
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= choices.length) {
      res.status(400).json({ error: 'Indice de bonne réponse invalide.' });
      return;
    }

    const updated: Question = {
      ...existing,
      subjectId: course.id,
      subjectTitle: course.title,
      option: course.option,
      optionCode: course.optionCode || getOptionCode(course.option),
      pastExamId,
      chapterTitle:
        typeof req.body?.chapterTitle === 'string' && req.body.chapterTitle.trim()
          ? req.body.chapterTitle.trim()
          : existing.chapterTitle,
      year,
      difficulty,
      sourceType,
      sourceReference,
      prompt,
      choices,
      correctIndex,
      explanation: explanation || existing.explanation,
      isFreePreview:
        req.body?.isFreePreview !== undefined
          ? Boolean(req.body.isFreePreview)
          : existing.isFreePreview,
    };

    db.questions[existingIdx] = updated;
    saveDb(db);
    res.json({ question: updated });
  });

  app.delete('/api/admin/questions/:id', requireAdmin, (req: Request, res: Response) => {
    const before = db.questions.length;
    db.questions = db.questions.filter((q) => q.id !== req.params.id);
    if (db.questions.length === before) {
      res.status(404).json({ error: 'Question introuvable.' });
      return;
    }
    saveDb(db);
    res.json({ ok: true });
  });

  app.patch('/api/admin/subscribers/:id', requireAdmin, (req: Request, res: Response) => {
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) {
      res.status(404).json({ error: 'Élève introuvable.' });
      return;
    }
    const status = req.body?.subscriptionStatus === 'active' ? 'active' : 'free';
    user.subscriptionStatus = status;
    user.subscriptionExpiresAt =
      status === 'active'
        ? new Date(Date.now() + db.settings.subscriptionDurationDays * 86400000).toISOString()
        : null;
    saveDb(db);
    res.json({ user: sanitizeStudentUser(user) });
  });

  // Vite dev middleware vs static production build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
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

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Examen d'État RDC server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
