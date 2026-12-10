export type DimensionKey =
  | 'reason'
  | 'order'
  | 'social'
  | 'drive'
  | 'empathy'
  | 'risk';

export type PersonalityVector = Record<DimensionKey, number>;

export interface DimensionDefinition {
  key: DimensionKey;
  label: string;
  shortLabel: string;
  lowLabel: string;
  highLabel: string;
  description: string;
  lowSummary: string;
  highSummary: string;
}

export interface QuestionOption {
  id: string;
  label: string;
  subtext: string;
  deltas: Partial<PersonalityVector>;
}

export interface AssessmentQuestion {
  id: string;
  index: number;
  category: string;
  quickIncluded: boolean;
  scenario: string;
  prompt: string;
  options: QuestionOption[];
}

export interface BiographyMilestone {
  period: string;
  title: string;
  detail: string;
}

export interface HistoricalFigure {
  id: string;
  accessionNo: string;
  name: string;
  englishName: string;
  era: string;
  lifespan: string;
  culture: 'east' | 'west';
  role: string;
  archetype: string;
  quote: string;
  quoteSource: string;
  portraitUrl?: string;
  monogram: string;
  sealStyle: {
    bg: string;
    accent: string;
    ink: string;
  };
  vector: PersonalityVector;
  summary: string;
  biographyMilestones: BiographyMilestone[];
  strengths: string[];
  blindSpots: string[];
  dimensionNotes: Record<DimensionKey, string>;
  counterpartIds: string[];
}

export interface MatchScoreItem {
  figure: HistoricalFigure;
  matchPercent: number;
  euclideanDistance: number;
  cosineSimilarity: number;
}

export interface DimensionComparison {
  key: DimensionKey;
  label: string;
  shortLabel: string;
  lowLabel: string;
  highLabel: string;
  userScore: number;
  figureScore: number;
  delta: number;
  absDelta: number;
  relation: 'resonance' | 'balanced' | 'divergence';
  narrative: string;
}

export interface FigureComparisonReport {
  figure: HistoricalFigure;
  matchPercent: number;
  dimensionComparisons: DimensionComparison[];
  similarities: DimensionComparison[];
  differences: DimensionComparison[];
  crossroadsPrompt: string;
}

export interface AssessmentMatchResult {
  userVector: PersonalityVector;
  rankings: MatchScoreItem[];
  primaryMatch: MatchScoreItem;
  bestEast: MatchScoreItem;
  bestWest: MatchScoreItem;
  topMatches: MatchScoreItem[];
}

export interface SavedAssessmentRecord {
  id: string;
  createdAt: string;
  mode: 'quick' | 'deep';
  userVector: PersonalityVector;
  primaryFigureId: string;
  primaryMatchPercent: number;
  bestEastId: string;
  bestEastPercent: number;
  bestWestId: string;
  bestWestPercent: number;
}

export interface AIInsightResponse {
  headline: string;
  resonanceEssay: string;
  divergenceEssay: string;
  crossroadsScenario: string;
  letterSignoff: string;
}

export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

export type AppView = 'home' | 'quiz' | 'result' | 'gallery' | 'archive' | 'methodology';
