export type EducationSection =
  | 'Tronc commun'
  | 'Enseignement général'
  | 'Enseignement normal'
  | 'Enseignement technique';

export type OptionSection =
  | 'Toutes'
  | 'Scientifique'
  | 'Littéraire'
  | 'Pédagogie'
  | 'Éducation physique'
  | 'Construction'
  | 'Électricité'
  | 'Électronique'
  | 'Mécanique'
  | 'Pétrochimie'
  | 'Commerciale et gestion'
  | 'Secrétariat'
  | 'Informatique de gestion'
  | 'Agricole'
  | 'Vétérinaire'
  | 'Sociale'
  | 'Tourisme'
  | 'Pêche et navigation';

export type MobileMoneyProvider = 'Airtel Money' | 'Orange Money' | 'M-Pesa';

export type CurrencyCode = 'USD' | 'CDF';

export type QuestionSourceType = 'officiel_verifie' | 'entrainement';

export interface VideoSlide {
  title: string;
  durationSec: number;
  visualFormula?: string;
  bulletPoints: string[];
  narration: string;
}

export interface ChapterExercise {
  id: string;
  question: string;
  hint: string;
  solution: string;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  durationMinutes: number;
  isFreePreview: boolean;
  videoDurationLabel: string;
  videoSlides: VideoSlide[];
  lessonText: string[];
  summaryPoints: string[];
  exercises: ChapterExercise[];
}

export interface CourseSubject {
  id: string;
  title: string;
  option: OptionSection;
  optionCode?: string;
  shortDescription: string;
  estimatedSizeKb: number;
  chapters: Chapter[];
}

export interface PastExamSession {
  id: string;
  title: string;
  year: string;
  option: OptionSection;
  optionCode: string;
  subjectId: string;
  subjectTitle: string;
  sessionType: 'Session ordinaire' | 'Hors-session' | 'Série d’entraînement';
  isVerifiedOfficial: boolean;
  sourceNote: string;
  createdAt: string;
}

export interface Question {
  id: string;
  subjectId: string;
  subjectTitle: string;
  option: OptionSection;
  optionCode?: string;
  pastExamId?: string;
  chapterTitle: string;
  year: string;
  difficulty: 'Facile' | 'Moyen' | 'Exetat';
  sourceType?: QuestionSourceType;
  sourceReference?: string;
  prompt: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  isFreePreview?: boolean;
}

export interface StudentUser {
  id: string;
  email: string;
  phone?: string;
  fullName: string;
  province: string;
  option: OptionSection;
  subscriptionStatus: 'free' | 'active';
  subscriptionExpiresAt: string | null;
  createdAt: string;
  lastActiveAt: string;
}

export interface StoredStudentUser extends StudentUser {
  passwordHash?: string;
}

export interface PaymentRecord {
  id: string;
  userId: string;
  userName: string;
  phone: string;
  provider: MobileMoneyProvider;
  currency: CurrencyCode;
  amount: number;
  amountUsdEquivalent: number;
  exchangeRateUsed: number;
  reference: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

export interface ExamAttemptAnswer {
  questionId: string;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
}

export interface ExamAttempt {
  id: string;
  userId: string;
  type: 'quiz' | 'mock_exam';
  subjectId: string;
  title: string;
  score: number;
  total: number;
  percentage: number;
  durationSeconds: number;
  completedAt: string;
  answers?: ExamAttemptAnswer[];
}

export interface AppSettings {
  usdToCdf: number;
  subscriptionUsd: number;
  subscriptionDurationDays: number;
  updatedAt: string;
}

export interface BootstrapPayload {
  settings: AppSettings;
  user: StudentUser | null;
  courses: CourseSubject[];
  questions: Question[];
  pastExams: PastExamSession[];
  attempts: ExamAttempt[];
  payments: PaymentRecord[];
}

export interface MonthlyRevenueStat {
  monthKey: string;
  monthLabel: string;
  subscriptionCount: number;
  totalUsd: number;
  totalCdf: number;
}

export interface AdminOverviewPayload {
  settings: AppSettings;
  courses: CourseSubject[];
  questions: Question[];
  pastExams: PastExamSession[];
  subscribers: StudentUser[];
  payments: PaymentRecord[];
  monthlyRevenue: MonthlyRevenueStat[];
  stats: {
    totalSubscribers: number;
    activeSubscribers: number;
    currentMonthSubscriptions: number;
    currentMonthRevenueUsd: number;
    currentMonthRevenueCdf: number;
    totalRevenueUsd: number;
    totalRevenueCdf: number;
    totalQuestions: number;
    totalChapters: number;
    totalPastExams: number;
  };
}
