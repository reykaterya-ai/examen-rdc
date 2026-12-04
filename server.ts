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

// ... (le reste de votre code reste exactement le même)
