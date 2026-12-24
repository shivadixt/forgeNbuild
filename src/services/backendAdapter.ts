import { GAME_CONFIG, createDefaultRules, type RuntimeRuleOverrides } from '../config/gameConfig';
import { getRoomContent, shuffleArray } from '../data';
import type { QuizQuestion } from '../data/types';

export type ScoreEventType =
  | 'SESSION_START'
  | 'QUIZ_CORRECT'
  | 'QUIZ_INCORRECT'
  | 'QUIZ_TIMEOUT'
  | 'DEVICE_SKIP'
  | 'KEY_EARNED'
  | 'MYSTERY_PASS'
  | 'MYSTERY_FAIL'
  | 'RIDDLE_CORRECT'
  | 'RIDDLE_WRONG'
  | 'ROOM_ENTERED'
  | 'ROOM_LOCKED'
  | 'TIMER_ADJUST'
  | 'PREVIEW_COMPLETE'
  | 'RULES_UPDATED';

export interface AuditEvent {
  id: string;
  timestampIso: string;
  type: ScoreEventType;
  roomId: number;
  deltaScore: number;
  resultingScore: number;
  detail: string;
  meta?: Record<string, string | number | boolean>;
}

export interface TimerAdjustmentRecord {
  id: string;
  timestampIso: string;
  deltaSec: number;
  reason: string;
}

export interface DeviceProgress {
  deviceId: string;
  status: 'unstarted' | 'in_progress' | 'completed' | 'skipped';
  assignedQuestionIds: string[];
  answered: Record<string, { selectedText: string; isCorrect: boolean; timedOut: boolean; delta: number }>;
  questionTimeRemaining?: Record<string, number>;
  scoreDelta: number;
}

export interface RoomProgressState {
  roomId: number;
  gyaanRead: boolean;
  devices: Record<string, DeviceProgress>;
  keyEarned: boolean;
  keyEarnedAtIso?: string;
  mysteryAttempts: number;
  mysteryResult: 'none' | 'passed' | 'failed';
  mysteryTaskId: string;
  riddleId: string;
  riddleSolved: boolean | null;
  riddleAttempted: boolean;
  riddleUserAnswer?: string;
}

export interface GameState {
  schemaVersion: number;
  sessionId: string;
  teamCode: string;
  teamName: string;
  startedAtIso: string;
  score: number;
  remainingSec: number;
  currentRoomId: number;
  lockedRooms: number[];
  collectedKeys: number[];
  previewComplete: boolean;
  completedAtIso?: string;
  rooms: Record<number, RoomProgressState>;
  rules: RuntimeRuleOverrides;
  auditLog: AuditEvent[];
  timerAdjustments: TimerAdjustmentRecord[];
}

export interface ActionResult {
  state: GameState;
  ok: boolean;
  deltaScore: number;
  isCorrect?: boolean;
  keyJustEarned?: boolean;
  message: string;
  explanation?: string;
}

export interface BackendAdapter {
  loadSession(teamCode?: string): Promise<GameState>;
  saveRemainingTime(remainingSec: number): void;
  saveQuestionTimeLeft(roomId: number, deviceId: string, questionId: string, timeLeftSec: number): void;
  startDeviceQuiz(roomId: number, deviceId: string): Promise<{ state: GameState; questions: QuizQuestion[] }>;
  submitQuizAnswer(
    roomId: number,
    deviceId: string,
    questionId: string,
    selectedText: string,
    timedOut: boolean
  ): Promise<ActionResult>;
  skipDevice(roomId: number, deviceId: string): Promise<ActionResult>;
  markGyaanRead(roomId: number): Promise<GameState>;
  verifyMysteryBox(roomId: number, code: string): Promise<ActionResult>;
  submitDoorRiddle(roomId: number, answer: string): Promise<ActionResult>;
  enterNextRoom(fromRoom: number, toRoom: number): Promise<GameState>;
  jumpToRoomDemo(roomId: number): Promise<GameState>;
  adjustTimer(deltaSec: number, reason: string): Promise<GameState>;
  updateRules(partial: Partial<RuntimeRuleOverrides>): Promise<GameState>;
  exportAuditLog(): GameState;
  resetSession(): Promise<GameState>;
}

const STORAGE_KEY = 'forge_n_build_preview_state_v1';

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function applyScoreDelta(state: GameState, delta: number): number {
  const next = state.score + delta;
  return state.rules.allowNegativeScore ? next : Math.max(0, next);
}

function pushEvent(
  state: GameState,
  type: ScoreEventType,
  roomId: number,
  deltaScore: number,
  detail: string,
  meta?: Record<string, string | number | boolean>
): void {
  state.score = applyScoreDelta(state, deltaScore);
  state.auditLog.push({
    id: uid('evt'),
    timestampIso: nowIso(),
    type,
    roomId,
    deltaScore,
    resultingScore: state.score,
    detail,
    meta
  });
}

function createInitialRoomState(roomId: number): RoomProgressState {
  const content = getRoomContent(roomId);
  const devices: Record<string, DeviceProgress> = {};
  for (const dev of content.devices) {
    devices[dev.id] = {
      deviceId: dev.id,
      status: 'unstarted',
      assignedQuestionIds: [],
      answered: {},
      scoreDelta: 0
    };
  }
  const riddle = content.riddles[Math.floor(Math.random() * content.riddles.length)];
  const mystery = content.mysteryTasks[Math.floor(Math.random() * content.mysteryTasks.length)];
  return {
    roomId,
    gyaanRead: false,
    devices,
    keyEarned: false,
    mysteryAttempts: 0,
    mysteryResult: 'none',
    mysteryTaskId: mystery.id,
    riddleId: riddle.id,
    riddleSolved: null,
    riddleAttempted: false
  };
}

function createFreshState(teamCode = 'DEMO-NOC-01'): GameState {
  const normalizedCode = teamCode.trim().toUpperCase() || 'DEMO-NOC-01';
  const state: GameState = {
    schemaVersion: 1,
    sessionId: uid('sess'),
    teamCode: normalizedCode,
    teamName: normalizedCode === 'DEMO-NOC-01' ? 'Team Horizon (Demo)' : `Team ${normalizedCode}`,
    startedAtIso: nowIso(),
    score: GAME_CONFIG.startingScore,
    remainingSec: GAME_CONFIG.globalDurationSec,
    currentRoomId: 1,
    lockedRooms: [],
    collectedKeys: [],
    previewComplete: false,
    rooms: {
      1: createInitialRoomState(1),
      2: createInitialRoomState(2)
    },
    rules: createDefaultRules(),
    auditLog: [],
    timerAdjustments: []
  };
  pushEvent(state, 'SESSION_START', 1, 0, `Session started for ${state.teamName} (${normalizedCode})`, {
    startingScore: GAME_CONFIG.startingScore
  });
  return state;
}

export function getCompletedDeviceCount(room: RoomProgressState): number {
  return Object.values(room.devices).filter((d) => d.status === 'completed').length;
}

export function getMinDevicesRequired(state: GameState, roomId: number): number {
  return state.rules.minDevicesPerRoom[roomId] ?? GAME_CONFIG.pendingDefaults.minDevicesPerRoom[roomId] ?? 3;
}

function checkAndAwardKey(state: GameState, roomId: number): boolean {
  const room = state.rooms[roomId];
  if (!room || room.keyEarned) return false;
  const completed = getCompletedDeviceCount(room);
  const required = getMinDevicesRequired(state, roomId);
  if (completed >= required) {
    room.keyEarned = true;
    room.keyEarnedAtIso = nowIso();
    if (!state.collectedKeys.includes(roomId)) {
      state.collectedKeys.push(roomId);
      state.collectedKeys.sort((a, b) => a - b);
    }
    pushEvent(state, 'KEY_EARNED', roomId, 0, `Key #${roomId} earned (${completed}/${required} devices completed)`, {
      completed,
      required
    });
    return true;
  }
  return false;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export class LocalStorageMockAdapter implements BackendAdapter {
  private state: GameState | null = null;

  private persist(state: GameState): void {
    this.state = state;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore quota errors in private browsing */
    }
  }

  private getStateOrInit(teamCode?: string): GameState {
    if (this.state) {
      if (teamCode && teamCode.trim()) {
        const nextCode = teamCode.trim().toUpperCase();
        if (this.state.teamCode !== nextCode) {
          const fresh = createFreshState(nextCode);
          this.persist(fresh);
          return fresh;
        }
      }
      return this.state;
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as GameState;
        if (parsed && parsed.schemaVersion === 1 && parsed.rooms?.[1] && parsed.rooms?.[2]) {
          // Ensure no room lock is lost on reload
          if (teamCode && teamCode.trim() && parsed.teamCode !== teamCode.trim().toUpperCase()) {
            const fresh = createFreshState(teamCode);
            this.persist(fresh);
            return fresh;
          }
          this.state = parsed;
          return parsed;
        }
      }
    } catch {
      /* fall through to fresh state */
    }

    const fresh = createFreshState(teamCode);
    this.persist(fresh);
    return fresh;
  }

  public async loadSession(teamCode?: string): Promise<GameState> {
    return clone(this.getStateOrInit(teamCode));
  }

  public saveRemainingTime(remainingSec: number): void {
    const state = this.getStateOrInit();
    state.remainingSec = Math.max(0, Math.floor(remainingSec));
    this.persist(state);
  }

  public saveQuestionTimeLeft(roomId: number, deviceId: string, questionId: string, timeLeftSec: number): void {
    const state = this.getStateOrInit();
    const room = state.rooms[roomId];
    const devState = room?.devices[deviceId];
    if (!devState || devState.answered[questionId]) return;
    if (!devState.questionTimeRemaining) {
      devState.questionTimeRemaining = {};
    }
    const clamped = Math.max(0, Math.min(GAME_CONFIG.questionTimeLimitSec, Math.round(timeLeftSec * 10) / 10));
    devState.questionTimeRemaining[questionId] = clamped;
    this.persist(state);
  }

  public async startDeviceQuiz(roomId: number, deviceId: string): Promise<{ state: GameState; questions: QuizQuestion[] }> {
    const state = this.getStateOrInit();
    const room = state.rooms[roomId];
    const content = getRoomContent(roomId);
    const deviceDef = content.devices.find((d) => d.id === deviceId);
    if (!room || !deviceDef) {
      throw new Error(`Unknown device ${deviceId} in room ${roomId}`);
    }

    const devState = room.devices[deviceId];
    if (devState.assignedQuestionIds.length === 0) {
      const range = GAME_CONFIG.maxQuestionsPerDevice - GAME_CONFIG.minQuestionsPerDevice + 1;
      const count = GAME_CONFIG.minQuestionsPerDevice + Math.floor(Math.random() * range);
      const picked = shuffleArray(deviceDef.questions).slice(0, Math.min(count, deviceDef.questions.length));
      devState.assignedQuestionIds = picked.map((q) => q.id);
      if (devState.status === 'unstarted') {
        devState.status = 'in_progress';
      }
      this.persist(state);
    }

    const qMap = new Map(deviceDef.questions.map((q) => [q.id, q]));
    const questions = devState.assignedQuestionIds
      .map((id) => qMap.get(id))
      .filter((q): q is QuizQuestion => Boolean(q));

    return { state: clone(state), questions: clone(questions) };
  }

  public async submitQuizAnswer(
    roomId: number,
    deviceId: string,
    questionId: string,
    selectedText: string,
    timedOut: boolean
  ): Promise<ActionResult> {
    const state = this.getStateOrInit();
    const room = state.rooms[roomId];
    const content = getRoomContent(roomId);
    const deviceDef = content.devices.find((d) => d.id === deviceId);
    const question = deviceDef?.questions.find((q) => q.id === questionId);

    if (!room || !deviceDef || !question) {
      return { state: clone(state), ok: false, deltaScore: 0, message: 'Invalid question reference.' };
    }

    const devState = room.devices[deviceId];
    if (devState.answered[questionId]) {
      return { state: clone(state), ok: false, deltaScore: 0, message: 'Question already answered.' };
    }

    const isCorrect = !timedOut && selectedText === question.correctAnswer;
    let delta = 0;
    let eventType: ScoreEventType = 'QUIZ_INCORRECT';
    let detail = '';

    if (timedOut) {
      delta = state.rules.questionTimeoutPenalty;
      eventType = 'QUIZ_TIMEOUT';
      detail = `${deviceDef.shortLabel}: 40s timer expired`;
    } else if (isCorrect) {
      delta = GAME_CONFIG.scoring.correctAnswer;
      eventType = 'QUIZ_CORRECT';
      detail = `${deviceDef.shortLabel}: correct answer`;
    } else {
      delta = GAME_CONFIG.scoring.incorrectAnswer;
      eventType = 'QUIZ_INCORRECT';
      detail = `${deviceDef.shortLabel}: incorrect answer`;
    }

    devState.answered[questionId] = { selectedText, isCorrect, timedOut, delta };
    if (devState.questionTimeRemaining) {
      delete devState.questionTimeRemaining[questionId];
    }
    devState.scoreDelta += delta;
    pushEvent(state, eventType, roomId, delta, detail, { deviceId, questionId, timedOut });

    // Check if all assigned questions on this device are now answered
    const allAnswered =
      devState.assignedQuestionIds.length > 0 &&
      devState.assignedQuestionIds.every((id) => Boolean(devState.answered[id]));
    let keyJustEarned = false;
    if (allAnswered) {
      devState.status = 'completed';
      keyJustEarned = checkAndAwardKey(state, roomId);
    }

    this.persist(state);
    return {
      state: clone(state),
      ok: true,
      deltaScore: delta,
      isCorrect,
      keyJustEarned,
      message: timedOut
        ? delta === 0
          ? "Time's up! No penalty applied."
          : `Time's up! ${delta} pts`
        : isCorrect
          ? `Correct! +${delta} pts`
          : `Incorrect. ${delta} pts`,
      explanation: question.explanation
    };
  }

  public async skipDevice(roomId: number, deviceId: string): Promise<ActionResult> {
    const state = this.getStateOrInit();
    const room = state.rooms[roomId];
    const deviceDef = getRoomContent(roomId).devices.find((d) => d.id === deviceId);
    if (!room || !deviceDef) {
      return { state: clone(state), ok: false, deltaScore: 0, message: 'Device not found.' };
    }
    const devState = room.devices[deviceId];
    if (devState.status === 'completed' || devState.status === 'skipped') {
      return { state: clone(state), ok: false, deltaScore: 0, message: 'Device already finalized.' };
    }

    const delta = GAME_CONFIG.scoring.skipDevice;
    devState.status = 'skipped';
    devState.scoreDelta += delta;
    pushEvent(state, 'DEVICE_SKIP', roomId, delta, `Skipped ${deviceDef.name}`, { deviceId });
    this.persist(state);

    return {
      state: clone(state),
      ok: true,
      deltaScore: delta,
      message: `Skipped ${deviceDef.shortLabel} (${delta} pts)`
    };
  }

  public async markGyaanRead(roomId: number): Promise<GameState> {
    const state = this.getStateOrInit();
    const room = state.rooms[roomId];
    if (room && !room.gyaanRead) {
      room.gyaanRead = true;
      this.persist(state);
    }
    return clone(state);
  }

  public async verifyMysteryBox(roomId: number, code: string): Promise<ActionResult> {
    const state = this.getStateOrInit();
    const room = state.rooms[roomId];
    if (!room) {
      return { state: clone(state), ok: false, deltaScore: 0, message: 'Room not found.' };
    }
    if (!state.rules.mysteryRepeatAllowed && room.mysteryResult !== 'none') {
      return {
        state: clone(state),
        ok: false,
        deltaScore: 0,
        message: 'Mystery Box already completed in this room.'
      };
    }

    const normalized = code.trim().toUpperCase();
    if (normalized === GAME_CONFIG.demoMysteryCodes.passCode) {
      const delta = GAME_CONFIG.scoring.mysteryPass;
      room.mysteryAttempts += 1;
      room.mysteryResult = 'passed';
      pushEvent(state, 'MYSTERY_PASS', roomId, delta, `Mystery Box verified PASSED (${normalized})`, {
        code: normalized
      });
      this.persist(state);
      return {
        state: clone(state),
        ok: true,
        isCorrect: true,
        deltaScore: delta,
        message: `Task Passed! +${delta} pts`
      };
    }

    if (normalized === GAME_CONFIG.demoMysteryCodes.failCode) {
      const delta = GAME_CONFIG.scoring.mysteryFail;
      room.mysteryAttempts += 1;
      room.mysteryResult = 'failed';
      pushEvent(state, 'MYSTERY_FAIL', roomId, delta, `Mystery Box verified FAILED (${normalized})`, {
        code: normalized
      });
      this.persist(state);
      return {
        state: clone(state),
        ok: true,
        isCorrect: false,
        deltaScore: delta,
        message: `Task Failed (${delta} pts)`
      };
    }

    return {
      state: clone(state),
      ok: false,
      deltaScore: 0,
      message: `Unrecognized code. For demo, use ${GAME_CONFIG.demoMysteryCodes.passCode} or ${GAME_CONFIG.demoMysteryCodes.failCode}.`
    };
  }

  public async submitDoorRiddle(roomId: number, answer: string): Promise<ActionResult> {
    const state = this.getStateOrInit();
    const room = state.rooms[roomId];
    const content = getRoomContent(roomId);
    const riddle = content.riddles.find((r) => r.id === room?.riddleId);
    if (!room || !riddle) {
      return { state: clone(state), ok: false, deltaScore: 0, message: 'Riddle unavailable.' };
    }
    if (room.riddleAttempted) {
      return {
        state: clone(state),
        ok: false,
        deltaScore: 0,
        isCorrect: Boolean(room.riddleSolved),
        message: 'Door riddle already attempted. The airlock is unlocked.'
      };
    }

    const clean = answer.trim().toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ');
    const matched = riddle.acceptedAnswers.some((a) => clean === a.toLowerCase());
    room.riddleAttempted = true;
    room.riddleSolved = matched;
    room.riddleUserAnswer = answer.trim();

    const delta = matched ? state.rules.riddleBonusPoints : GAME_CONFIG.scoring.riddleWrong;
    pushEvent(
      state,
      matched ? 'RIDDLE_CORRECT' : 'RIDDLE_WRONG',
      roomId,
      delta,
      matched
        ? `Door riddle solved ("${riddle.displayAnswer}")`
        : `Door riddle missed (answer: "${riddle.displayAnswer}") — airlock still opens`,
      { answer: answer.trim(), expected: riddle.displayAnswer }
    );
    this.persist(state);

    return {
      state: clone(state),
      ok: true,
      isCorrect: matched,
      deltaScore: delta,
      message: matched
        ? `Riddle solved! +${delta} pts — Airlock unlocking!`
        : `Not quite (answer: ${riddle.displayAnswer}). 0 penalty — Airlock unlocking anyway!`,
      explanation: riddle.explanation
    };
  }

  public async enterNextRoom(fromRoom: number, toRoom: number): Promise<GameState> {
    const state = this.getStateOrInit();
    // Server-authoritative NO-RETURN rule: permanently lock previous room
    if (!state.lockedRooms.includes(fromRoom)) {
      state.lockedRooms.push(fromRoom);
      state.lockedRooms.sort((a, b) => a - b);
      pushEvent(state, 'ROOM_LOCKED', fromRoom, 0, `Room ${fromRoom} permanently sealed (no return allowed)`);
    }

    if (toRoom > GAME_CONFIG.playableRoomIds[GAME_CONFIG.playableRoomIds.length - 1]) {
      state.previewComplete = true;
      state.completedAtIso = nowIso();
      pushEvent(state, 'PREVIEW_COMPLETE', fromRoom, 0, '2-Room Mentor Preview completed! Room 3 teased.');
    } else {
      state.currentRoomId = toRoom;
      pushEvent(state, 'ROOM_ENTERED', toRoom, 0, `Entered Room ${toRoom}`);
    }

    this.persist(state);
    return clone(state);
  }

  public async jumpToRoomDemo(roomId: number): Promise<GameState> {
    const state = this.getStateOrInit();
    if (roomId === 2) {
      if (!state.lockedRooms.includes(1)) {
        state.lockedRooms.push(1);
        state.lockedRooms.sort((a, b) => a - b);
      }
      state.currentRoomId = 2;
      state.previewComplete = false;
      pushEvent(state, 'ROOM_ENTERED', 2, 0, '[DEMO JUMP] Entered Room 2 directly; Room 1 sealed.');
    } else {
      state.currentRoomId = roomId;
      state.previewComplete = false;
      state.lockedRooms = state.lockedRooms.filter((r) => r !== roomId);
      pushEvent(state, 'ROOM_ENTERED', roomId, 0, `[DEMO JUMP] Returned to Room ${roomId}.`);
    }
    this.persist(state);
    return clone(state);
  }

  public async adjustTimer(deltaSec: number, reason: string): Promise<GameState> {
    const state = this.getStateOrInit();
    state.remainingSec = Math.max(0, state.remainingSec + deltaSec);
    const record: TimerAdjustmentRecord = {
      id: uid('tmr'),
      timestampIso: nowIso(),
      deltaSec,
      reason: reason.trim() || 'Organiser manual adjustment'
    };
    state.timerAdjustments.push(record);
    pushEvent(
      state,
      'TIMER_ADJUST',
      state.currentRoomId,
      0,
      `Timer ${deltaSec >= 0 ? '+' : ''}${Math.round(deltaSec / 60)} min: ${record.reason}`,
      { deltaSec }
    );
    this.persist(state);
    return clone(state);
  }

  public async updateRules(partial: Partial<RuntimeRuleOverrides>): Promise<GameState> {
    const state = this.getStateOrInit();
    state.rules = {
      ...state.rules,
      ...partial,
      minDevicesPerRoom: {
        ...state.rules.minDevicesPerRoom,
        ...(partial.minDevicesPerRoom ?? {})
      }
    };
    // Re-evaluate key status if threshold was lowered in demo drawer
    checkAndAwardKey(state, state.currentRoomId);
    pushEvent(state, 'RULES_UPDATED', state.currentRoomId, 0, 'Organiser updated runtime config overrides');
    this.persist(state);
    return clone(state);
  }

  public exportAuditLog(): GameState {
    return clone(this.getStateOrInit());
  }

  public async resetSession(): Promise<GameState> {
    const code = this.state?.teamCode || 'DEMO-NOC-01';
    const fresh = createFreshState(code);
    this.persist(fresh);
    return clone(fresh);
  }
}

/** Swap this export with HttpSocketBackendAdapter when Express/PostgreSQL backend is ready. */
export const backendAdapter: BackendAdapter = new LocalStorageMockAdapter();
