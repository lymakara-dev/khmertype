/**
 * Premium feature keys. The free tier is everything NOT gated by a key;
 * only premium capabilities appear here. Keys are stable API identifiers —
 * never rename one that has shipped.
 */
export const FEATURES = {
  AI_COACH: "ai-coach",
  AI_LESSON_GENERATOR: "ai-lesson-generator",
  UNLIMITED_HISTORY: "unlimited-history",
  ADVANCED_ANALYTICS: "advanced-analytics",
  KEYBOARD_HEATMAP: "keyboard-heatmap",
  TYPING_REPLAY: "typing-replay",
  DOCUMENT_IMPORT: "document-import",
  PREMIUM_THEMES: "premium-themes",
  CLOUD_SYNC: "cloud-sync",
  PRIORITY_SUPPORT: "priority-support",
} as const;

export type FeatureKey = (typeof FEATURES)[keyof typeof FEATURES];

export const FREE_PLAN_CODE = "free";

export interface FeatureDefinition {
  key: FeatureKey;
  name: string;
  description: string;
}

export const FEATURE_CATALOG: FeatureDefinition[] = [
  {
    key: FEATURES.AI_COACH,
    name: "AI Coach",
    description: "Personalized coaching from your typing habits",
  },
  {
    key: FEATURES.AI_LESSON_GENERATOR,
    name: "AI Lesson Generator",
    description: "Generate lessons from your own documents and topics",
  },
  {
    key: FEATURES.UNLIMITED_HISTORY,
    name: "Unlimited History",
    description: "Keep your full typing history forever",
  },
  {
    key: FEATURES.ADVANCED_ANALYTICS,
    name: "Advanced Analytics",
    description: "Trends, daily breakdowns and deep statistics",
  },
  {
    key: FEATURES.KEYBOARD_HEATMAP,
    name: "Keyboard Heatmap",
    description: "Per-key speed and error heatmaps",
  },
  {
    key: FEATURES.TYPING_REPLAY,
    name: "Typing Replay",
    description: "Replay past sessions keystroke by keystroke",
  },
  {
    key: FEATURES.DOCUMENT_IMPORT,
    name: "Document Import",
    description: "Practice from PDF, DOCX, TXT and Markdown uploads",
  },
  {
    key: FEATURES.PREMIUM_THEMES,
    name: "Premium Themes",
    description: "Exclusive keyboard and app themes",
  },
  {
    key: FEATURES.CLOUD_SYNC,
    name: "Cloud Sync",
    description: "Synchronize settings and progress across devices",
  },
  {
    key: FEATURES.PRIORITY_SUPPORT,
    name: "Priority Support",
    description: "Fast-track help from the KhmerType team",
  },
];
