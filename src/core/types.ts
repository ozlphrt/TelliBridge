export type Suit = 'S' | 'H' | 'D' | 'C';
export type Rank = 'A' | 'K' | 'Q' | 'J' | 'T' | '9' | '8' | '7' | '6' | '5' | '4' | '3' | '2';

export interface Card {
  suit: Suit;
  rank: Rank;
}

export type Seat = 'N' | 'E' | 'S' | 'W';
export type Side = 'NS' | 'EW';
export type Vulnerability = 'None' | 'NS' | 'EW' | 'Both';
export type Strain = 'C' | 'D' | 'H' | 'S' | 'NT';
export type Multiplier = 1 | 2 | 4;
export type ReviewStatus = 'pending_bridge_review' | 'reviewed';

export interface BidCall {
  type: 'bid';
  level: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  strain: Strain;
}

export type SpecialCall = { type: 'pass' } | { type: 'double' } | { type: 'redouble' };
export type Call = BidCall | SpecialCall;

export interface AuctionCall {
  seat: Seat;
  call: Call;
}

export interface FinalContract {
  level: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  strain: Strain;
  multiplier: Multiplier;
  declarer: Seat;
  openingLeader: Seat;
  side: Side;
}

export interface Deal {
  id: string;
  version: number;
  dealer: Seat;
  vulnerability: Vulnerability;
  hands: Record<Seat, Card[]>;
  reviewStatus: ReviewStatus;
  sourceNote: string;
}

export interface CallMeaning {
  callCode: string;
  speakerLabel: string;
  meaning: string;
}

export interface AgreementProfile {
  id: string;
  version: number;
  title: string;
  baseSystem: string;
  scopeNote: string;
  trumpStatus: string;
  fourNtMeaning?: 'rkcb_0314' | 'quantitative' | 'none';
  meanings: CallMeaning[];
  rkcbNote?: string;
}

export interface RationaleOption {
  id: string;
  label: string;
  category: 'core' | 'defensible_alt' | 'defensible_nt' | 'misconception';
}

export type CallGrade = 'tercih_edilen' | 'savunulabilir' | 'daha_zayif';
export type ReasoningGrade = 'temel_unsurlari_kapsiyor' | 'kismen' | 'eksik';

export interface OutcomeLine {
  id: string;
  label: string;
  callCode: string;
  tricks: number;
  lineExplanation: string;
  sourceType: 'kurgu' | 'gercek' | 'aciklamali_analiz';
  conditionLabel: string;
}

export interface ContractComparisonSpec {
  callCode: string;
  dealId?: string;
  title: string;
  targetTricks: number;
  stoppersAndEntries: string;
  trumpAndShape: string;
  ruffOrTrumpControl?: string;
  likelyLead: string;
  extraTrickPlan: string;
  riskSummary: string;
  outcomes: OutcomeLine[];
}

export interface ScoringIllustrationItem {
  label: string;
  level: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  strain: Strain;
  declarer: Seat;
  tricks: number;
  note: string;
}

export interface ScoringIllustration {
  title: string;
  disclaimer: string;
  items: ScoringIllustrationItem[];
  rawScoreNote: string;
}

export interface CallRubricEntry {
  callCode: string;
  grade: CallGrade;
  shortHint: string;
  summary: string;
  reasoningFeedbackByGrade?: Partial<Record<ReasoningGrade, string>>;
}

export interface EvaluationResult {
  chosenCall: string;
  selectedReasonIds: string[];
  callGrade: CallGrade;
  reasoningGrade: ReasoningGrade;
  shortHint: string;
  decisionSummary: string;
  whatWouldChange: string;
  reasoningFeedback: string;
}

export interface Puzzle {
  id: string;
  version: number;
  code: string;
  topic: 'Zon' | 'Küçük şilem' | 'Büyük şilem';
  title: string;
  subtitle: string;
  dealId: string;
  profileId: string;
  variantGroup?: string;
  evaluationMode?: 'rubric' | 'rkcb_0314' | 'quantitative_4nt';
  rkcbConfig?: {
    trumpSuit: Suit;
    keyCardsHeld: number;
    hasQueen: boolean;
    expectedCall: string;
  };
  auctionPrefix: AuctionCall[];
  actingSeat: Seat;
  allowedCalls: string[];
  visibleInfoNote: string;
  rationaleOptions: RationaleOption[];
  callRubric: Record<string, CallRubricEntry>;
  acceptedCallsSummary: string;
  continuationNote: string;
  whatWouldChange: string;
  comparisons: ContractComparisonSpec[];
  postAnswerDisclaimer?: string;
  scoringIllustration?: ScoringIllustration;
  matchpointNote: string;
  reviewAssumptionsForReviewer: string[];
  skillTags: string[];
  difficulty: 'orta';
  reviewStatus: ReviewStatus;
}

export interface ReviewQueueItem {
  puzzleKey: string;
  puzzleId: string;
  puzzleCode: string;
  topic: Puzzle['topic'];
  skillTags: string[];
  reason: 'call_and_reasoning' | 'reasoning_only' | 'call_only';
  updatedAt: string;
}

export type ChallengeStage = 'deciding' | 'hint' | 'revealed';

export interface DraftState {
  puzzleKey: string;
  chosenCall: string | null;
  selectedReasons: string[];
  privateNote: string;
  stage: ChallengeStage;
  evaluation: EvaluationResult | null;
  updatedAt: string;
}

export interface AttemptRecord {
  id?: number;
  puzzleKey: string;
  timestamp: string;
  chosenCall: string;
  selectedReasons: string[];
  privateNote: string;
  callGrade: CallGrade;
  reasoningGrade: ReasoningGrade;
  hintsUsed: number;
  revealedDetail: boolean;
}
