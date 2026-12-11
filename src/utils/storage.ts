import type { AssessmentMatchResult, SavedAssessmentRecord } from '../types';

const ARCHIVE_STORAGE_KEY = 'chronicle_mirror_archives_v1';
const UNLOCKED_FIGURES_KEY = 'chronicle_mirror_unlocked_v1';
const QUIZ_DRAFT_STORAGE_KEY = 'chronicle_mirror_quiz_draft_v1';

export interface QuizDraft {
  mode: 'quick' | 'deep';
  currentIndex: number;
  answers: Record<string, string>;
  updatedAt: number;
}

export function loadQuizDraft(): QuizDraft | null {
  try {
    const raw = window.localStorage.getItem(QUIZ_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<QuizDraft>;
    if (
      (parsed.mode !== 'quick' && parsed.mode !== 'deep') ||
      typeof parsed.currentIndex !== 'number' ||
      !parsed.answers ||
      typeof parsed.answers !== 'object'
    ) {
      return null;
    }
    return {
      mode: parsed.mode,
      currentIndex: Math.max(0, parsed.currentIndex),
      answers: parsed.answers as Record<string, string>,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveQuizDraft(draft: QuizDraft): void {
  try {
    window.localStorage.setItem(QUIZ_DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearQuizDraft(): void {
  try {
    window.localStorage.removeItem(QUIZ_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function loadSavedArchives(): SavedAssessmentRecord[] {
  try {
    const raw = window.localStorage.getItem(ARCHIVE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function loadUnlockedFigureIds(): string[] {
  try {
    const raw = window.localStorage.getItem(UNLOCKED_FIGURES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAssessmentResult(
  result: AssessmentMatchResult,
  mode: 'quick' | 'deep'
): { archives: SavedAssessmentRecord[]; unlockedIds: string[] } {
  const existing = loadSavedArchives();
  const record: SavedAssessmentRecord = {
    id: `rec_${Date.now()}`,
    createdAt: new Date().toISOString(),
    mode,
    userVector: result.userVector,
    primaryFigureId: result.primaryMatch.figure.id,
    primaryMatchPercent: result.primaryMatch.matchPercent,
    bestEastId: result.bestEast.figure.id,
    bestEastPercent: result.bestEast.matchPercent,
    bestWestId: result.bestWest.figure.id,
    bestWestPercent: result.bestWest.matchPercent,
  };

  const nextArchives = [record, ...existing].slice(0, 20);
  const existingUnlocked = new Set(loadUnlockedFigureIds());
  existingUnlocked.add(result.primaryMatch.figure.id);
  existingUnlocked.add(result.bestEast.figure.id);
  existingUnlocked.add(result.bestWest.figure.id);

  const nextUnlocked = Array.from(existingUnlocked);
  try {
    window.localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(nextArchives));
    window.localStorage.setItem(UNLOCKED_FIGURES_KEY, JSON.stringify(nextUnlocked));
  } catch {
    // Ignore storage quota errors gracefully
  }

  return { archives: nextArchives, unlockedIds: nextUnlocked };
}

export function deleteAssessmentRecord(id: string): SavedAssessmentRecord[] {
  const existing = loadSavedArchives();
  const next = existing.filter((r) => r.id !== id);
  try {
    window.localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}
