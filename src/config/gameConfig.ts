export interface GameConfig {
  /** Starting point balance (not a bonus) */
  startingScore: number;
  /** Total event duration in seconds (3 hours = 10,800s) */
  globalDurationSec: number;
  /** Per-question countdown timer in seconds */
  questionTimeLimitSec: number;
  /** Random questions drawn per device quiz (inclusive range) */
  minQuestionsPerDevice: number;
  maxQuestionsPerDevice: number;
  /** Scoring rules */
  scoring: {
    correctAnswer: number;
    incorrectAnswer: number;
    skipDevice: number;
    mysteryPass: number;
    mysteryFail: number;
    riddleWrong: number;
    finalSequenceBonus: number;
  };
  /**
   * Pending event-organiser decisions parameterized here (never hardcoded in UI).
   * Organiser Dev Drawer can adjust these live during mentor demos.
   */
  pendingDefaults: {
    minDevicesPerRoom: Record<number, number>;
    questionTimeoutPenalty: 0 | -2;
    allowNegativeScore: boolean;
    riddleBonusPoints: 10 | 15 | 20;
    mysteryRepeatAllowed: boolean;
  };
  /** Demo verification codes for offline volunteer Mystery Boxes */
  demoMysteryCodes: {
    passCode: string;
    failCode: string;
  };
  /** Player interaction & movement tuning */
  player: {
    eyeHeight: number;
    moveSpeed: number;
    turnSpeedRad: number;
    interactDistance: number;
    collisionRadius: number;
    dragLookThresholdPx: number;
  };
  /** Total planned rooms for the full event (Rooms 1-2 playable in this preview) */
  totalRoomsPlanned: number;
  playableRoomIds: number[];
}

export const GAME_CONFIG: GameConfig = {
  startingScore: 1000,
  globalDurationSec: 3 * 60 * 60, // 10,800s
  questionTimeLimitSec: 40,
  minQuestionsPerDevice: 2,
  maxQuestionsPerDevice: 5,
  scoring: {
    correctAnswer: 5,
    incorrectAnswer: -2,
    skipDevice: -10,
    mysteryPass: 20,
    mysteryFail: -7,
    riddleWrong: 0,
    finalSequenceBonus: 30
  },
  pendingDefaults: {
    minDevicesPerRoom: {
      1: 3,
      2: 3
    },
    questionTimeoutPenalty: -2,
    allowNegativeScore: true,
    riddleBonusPoints: 15,
    mysteryRepeatAllowed: false
  },
  demoMysteryCodes: {
    passCode: 'PASS20',
    failCode: 'FAIL07'
  },
  player: {
    eyeHeight: 1.65,
    moveSpeed: 5.4,
    turnSpeedRad: 1.85,
    interactDistance: 3.6,
    collisionRadius: 0.55,
    dragLookThresholdPx: 8
  },
  totalRoomsPlanned: 8,
  playableRoomIds: [1, 2]
};

export interface RuntimeRuleOverrides {
  minDevicesPerRoom: Record<number, number>;
  questionTimeoutPenalty: 0 | -2;
  allowNegativeScore: boolean;
  riddleBonusPoints: 10 | 15 | 20;
  mysteryRepeatAllowed: boolean;
}

export function createDefaultRules(): RuntimeRuleOverrides {
  return {
    minDevicesPerRoom: { ...GAME_CONFIG.pendingDefaults.minDevicesPerRoom },
    questionTimeoutPenalty: GAME_CONFIG.pendingDefaults.questionTimeoutPenalty,
    allowNegativeScore: GAME_CONFIG.pendingDefaults.allowNegativeScore,
    riddleBonusPoints: GAME_CONFIG.pendingDefaults.riddleBonusPoints,
    mysteryRepeatAllowed: GAME_CONFIG.pendingDefaults.mysteryRepeatAllowed
  };
}
