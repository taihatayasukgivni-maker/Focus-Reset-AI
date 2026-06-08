// Activity types allowed by the AI
export type ActivityType =
  | 'breathwork'
  | 'mindful movement'
  | 'journaling'
  | 'cold water exposure'
  | 'brief walk'
  | 'silent rest'
  | 'stretching';

// A single activity in a detox plan
export interface Activity {
  type: ActivityType;
  name: string;            // ≤ 60 characters
  description: string;     // ≤ 200 characters, no technical jargon
  durationMinutes: number; // integer 1–15
}

// The full detox plan returned by the AI
export interface DetoxPlan {
  activities: Activity[];  // length 2–5
  totalMinutes: number;    // sum of all activity durationMinutes
}

// User check-in data
export interface CheckInData {
  mood: string;   // 1–500 characters (trimmed)
  score: number;  // integer 1–10
}

// Timer handle interface
export interface TimerHandle {
  start(): void;
  pause(): void;
  resume(): void;
  destroy(): void;
  readonly remainingSeconds: number;
}

// Active session state
export interface SessionState {
  plan: DetoxPlan;
  currentActivityIndex: number;  // 0-based
  timerHandle: TimerHandle;
  startedAt: number;             // Date.now() when session started
  elapsedSeconds: number;        // updated on pause/foreground return
}

// Session summary from AI (or fallback)
export interface SummaryData {
  text: string;         // 2–4 sentences
  totalSeconds: number; // actual session elapsed time
  isFallback: boolean;  // true when static fallback was used
}

// Error response from API endpoints
export interface ErrorResponse {
  error: string;
  code: 'timeout' | 'invalid_response' | 'api_error';
}

// All possible app screens
export type AppScreen =
  | 'check-in'
  | 'plan-loading'
  | 'plan-review'
  | 'session'
  | 'summary-loading'
  | 'summary';

// Full application state
export interface AppState {
  screen: AppScreen;
  checkIn: CheckInData | null;
  plan: DetoxPlan | null;
  sessionState: SessionState | null;
  summary: SummaryData | null;
  error: string | null;
}

// Validation result types
export interface ValidationSuccess {
  valid: true;
}

export interface FieldErrors {
  mood?: string;
  score?: string;
}

export interface ValidationFailure {
  valid: false;
  errors: FieldErrors;
}

export type ValidationResult = ValidationSuccess | ValidationFailure;
