export type Role = "STUDENT" | "TEACHER" | "PARENT" | "ADMIN";

export interface SafeUser {
  id: string;
  email: string;
  displayName: string;
  role: Role;
  xp: number;
  level: number;
  createdAt: string;
}

export interface AuthResult {
  user: SafeUser;
  accessToken: string;
  refreshToken: string;
}

export type LessonCategory =
  | "HOME_ROW"
  | "TOP_ROW"
  | "BOTTOM_ROW"
  | "NUMBERS"
  | "SYMBOLS"
  | "VOWELS"
  | "SUBSCRIPTS"
  | "WORDS"
  | "SENTENCES"
  | "PARAGRAPHS"
  | "DOCUMENTS"
  | "NEWS"
  | "LITERATURE"
  | "MIXED"
  | "PROFESSIONAL";

export interface Exercise {
  id: string;
  type: "typing";
  text: string;
  targetWpm?: number;
  targetAccuracy?: number;
}

export interface LessonSummary {
  id: string;
  slug: string;
  title: string;
  titleKm: string;
  description: string;
  category: LessonCategory;
  order: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Lesson extends LessonSummary {
  content: { exercises: Exercise[] };
}

export type SessionMode = "LESSON" | "PRACTICE" | "TEST";

export interface CreateSessionInput {
  lessonId?: string;
  mode: SessionMode;
  targetText: string;
  grossWpm: number;
  netWpm: number;
  cpm: number;
  accuracy: number;
  consistency: number;
  durationMs: number;
  keystrokes: number;
  backspaces: number;
  errorsCommitted: number;
}

export interface TypingSessionRecord extends CreateSessionInput {
  id: string;
  userId: string;
  completedAt: string;
  createdAt: string;
  xpAwarded?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export type PlanTier = "FREE" | "PREMIUM";

export interface UserEntitlements {
  plan: { code: string; name: string; tier: PlanTier };
  features: string[];
}
