import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lock, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { CompleteModal } from './components/CompleteModal';
import { DevDrawer } from './components/DevDrawer';
import { GyaanModal } from './components/GyaanModal';
import { HUD } from './components/HUD';
import { InventoryModal } from './components/InventoryModal';
import { KeyEarnedOverlay } from './components/KeyEarnedOverlay';
import { LoginPreview } from './components/LoginPreview';
import { MysteryModal } from './components/MysteryModal';
import { QuizModal } from './components/QuizModal';
import { RiddleModal } from './components/RiddleModal';
import { AirlockWarningDialog, TransitionCurtain } from './components/TransitionOverlay';
import { GAME_CONFIG, type RuntimeRuleOverrides } from './config/gameConfig';
import { getRoomMeta } from './config/roomsMeta';
import { getRoomContent } from './data';
import type { QuizQuestion } from './data/types';
import { RoomCanvas, type RoomCanvasHandle } from './game/RoomCanvas';
import type { InteractableTarget } from './game/shared/geometryHelpers';
import {
  backendAdapter,
  getCompletedDeviceCount,
  getMinDevicesRequired,
  type GameState
} from './services/backendAdapter';

type ActiveModal =
  | { kind: 'none' }
  | { kind: 'quiz'; deviceId: string; questions: QuizQuestion[] }
  | { kind: 'gyaan' }
  | { kind: 'mystery' }
  | { kind: 'riddle' }
  | { kind: 'airlock_warning' }
  | { kind: 'inventory' }
  | { kind: 'dev' };

interface ToastItem {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
}

interface ScorePopItem {
  id: number;
  delta: number;
}

export default function App() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [started, setStarted] = useState(false);
  const [modal, setModal] = useState<ActiveModal>({ kind: 'none' });
  const [aimedTarget, setAimedTarget] = useState<InteractableTarget | null>(null);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [transitionInfo, setTransitionInfo] = useState<{ from: number; to: number } | null>(null);
  const [entryBanner, setEntryBanner] = useState<{ title: string; subtitle: string } | null>(null);
  const [celebratingKeyRoom, setCelebratingKeyRoom] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [scorePops, setScorePops] = useState<ScorePopItem[]>([]);

  const toastSeq = useRef(1);
  const timerSaveRef = useRef(0);
  const canvasRef = useRef<RoomCanvasHandle | null>(null);

  // Load any saved session metadata on boot (so Resume works & room locks persist)
  useEffect(() => {
    backendAdapter.loadSession().then((loaded) => {
      setGameState(loaded);
      document.documentElement.setAttribute('data-room', String(loaded.currentRoomId));
    });
  }, []);

  // Sync dynamic CSS theme variable whenever active room changes
  useEffect(() => {
    if (!gameState) return;
    document.documentElement.setAttribute('data-room', String(gameState.currentRoomId));
  }, [gameState?.currentRoomId]);

  const closeModalAndResumeLook = useCallback(() => {
    setModal({ kind: 'none' });
    // Immediately return to FPS game cursor (hidden pointer + center dot)
    window.setTimeout(() => canvasRef.current?.requestLock(), 40);
  }, []);

  const addToast = useCallback((text: string, tone: ToastItem['tone'] = 'info') => {
    const id = toastSeq.current++;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const triggerScorePop = useCallback((delta: number) => {
    if (delta === 0) return;
    const id = toastSeq.current++;
    setScorePops((prev) => [...prev.slice(-2), { id, delta }]);
    window.setTimeout(() => {
      setScorePops((prev) => prev.filter((p) => p.id !== id));
    }, 1500);
  }, []);

  const showRoomBanner = useCallback((roomId: number) => {
    const meta = getRoomMeta(roomId);
    setEntryBanner({
      title: `${meta.shortName} — ${meta.name}`,
      subtitle: meta.subtitle
    });
    window.setTimeout(() => {
      setEntryBanner(null);
    }, 3700);
  }, []);

  // Continuous 3-hour global timer (runs even during modals!)
  useEffect(() => {
    if (!started || !gameState || gameState.previewComplete) return;
    const interval = window.setInterval(() => {
      setGameState((prev) => {
        if (!prev || prev.previewComplete || prev.remainingSec <= 0) return prev;
        const nextSec = Math.max(0, prev.remainingSec - 1);
        timerSaveRef.current += 1;
        if (timerSaveRef.current >= 5) {
          timerSaveRef.current = 0;
          backendAdapter.saveRemainingTime(nextSec);
        }
        return { ...prev, remainingSec: nextSec };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [started, gameState?.previewComplete]);

  const handleStart = async (teamCode: string, resumeExisting: boolean) => {
    const loaded = resumeExisting
      ? await backendAdapter.loadSession()
      : await backendAdapter.loadSession(teamCode);
    setGameState(loaded);
    setStarted(true);
    setModal({ kind: 'none' });
    showRoomBanner(loaded.currentRoomId);
    // Request FPS pointer lock right after entering gameplay so the cursor hides
    window.setTimeout(() => canvasRef.current?.requestLock(), 60);
    if (loaded.lockedRooms.includes(1) && loaded.currentRoomId === 2) {
      addToast('Welcome back! Room 1 remains permanently sealed.', 'warning');
    }
  };

  const handleInteract = useCallback(
    async (target: InteractableTarget) => {
      if (!gameState) return;
      const roomId = gameState.currentRoomId;
      const roomState = gameState.rooms[roomId];

      if (target.kind === 'sealed_entry') {
        addToast('Room 1 is permanently sealed. No returns allowed once exited.', 'danger');
        return;
      }

      if (target.kind === 'gyaan') {
        const next = await backendAdapter.markGyaanRead(roomId);
        setGameState(next);
        setModal({ kind: 'gyaan' });
        return;
      }

      if (target.kind === 'mystery') {
        setModal({ kind: 'mystery' });
        return;
      }

      if (target.kind === 'exit') {
        const minReq = getMinDevicesRequired(gameState, roomId);
        const completed = getCompletedDeviceCount(roomState);
        if (!roomState.keyEarned && completed < minReq) {
          addToast(
            `Airlock locked! Complete ${minReq - completed} more device(s) to earn Key #${roomId}.`,
            'warning'
          );
          return;
        }
        if (roomState.riddleAttempted) {
          setModal({ kind: 'airlock_warning' });
        } else {
          setModal({ kind: 'riddle' });
        }
        return;
      }

      if (target.kind === 'device' && target.deviceId) {
        const devProg = roomState.devices[target.deviceId];
        if (devProg?.status === 'skipped') {
          addToast('This device quiz was already skipped (-10 pts).', 'warning');
          return;
        }
        const { state: updated, questions } = await backendAdapter.startDeviceQuiz(roomId, target.deviceId);
        setGameState(updated);
        setModal({ kind: 'quiz', deviceId: target.deviceId, questions });
      }
    },
    [gameState, addToast]
  );

  // Global keyboard shortcuts (E interact, Tab inventory, M mute, Esc close)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!started) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.code === 'Escape') {
        if (modal.kind !== 'none') {
          e.preventDefault();
          closeModalAndResumeLook();
        }
        return;
      }

      if (inInput) return;

      if (e.code === 'Tab') {
        e.preventDefault();
        setModal((m) => {
          if (m.kind === 'inventory') {
            window.setTimeout(() => canvasRef.current?.requestLock(), 40);
            return { kind: 'none' };
          }
          return { kind: 'inventory' };
        });
        return;
      }

      if (e.code === 'KeyE' && modal.kind === 'none' && aimedTarget) {
        e.preventDefault();
        void handleInteract(aimedTarget);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [started, modal.kind, aimedTarget, handleInteract, addToast, closeModalAndResumeLook]);

  const handleTransitionRoom = async (fromRoom: number, toRoom: number) => {
    setModal({ kind: 'none' });
    setTransitionInfo({ from: fromRoom, to: toRoom });
    await new Promise((r) => window.setTimeout(r, 1150));
    const next = await backendAdapter.enterNextRoom(fromRoom, toRoom);
    setGameState(next);
    await new Promise((r) => window.setTimeout(r, 450));
    setTransitionInfo(null);
    if (!next.previewComplete) {
      showRoomBanner(next.currentRoomId);
      addToast(`Room ${fromRoom} permanently sealed. Welcome to Room ${toRoom}!`, 'success');
      window.setTimeout(() => canvasRef.current?.requestLock(), 80);
    }
  };

  const handleJumpRoom2 = async () => {
    setModal({ kind: 'none' });
    setTransitionInfo({ from: 1, to: 2 });
    await new Promise((r) => window.setTimeout(r, 850));
    const next = await backendAdapter.jumpToRoomDemo(2);
    setGameState(next);
    await new Promise((r) => window.setTimeout(r, 350));
    setTransitionInfo(null);
    showRoomBanner(2);
    addToast('[DEMO] Jumped to Room 2 — Room 1 sealed.', 'warning');
    window.setTimeout(() => canvasRef.current?.requestLock(), 80);
  };

  const handleExportAuditJson = () => {
    const snapshot = backendAdapter.exportAuditLog();
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forge-n-build-audit-${snapshot.teamCode.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported backend-ready JSON audit log!', 'success');
  };

  const handleResetSave = async () => {
    const fresh = await backendAdapter.resetSession();
    setGameState(fresh);
    setModal({ kind: 'none' });
    setEntryBanner(null);
    document.documentElement.setAttribute('data-room', '1');
    showRoomBanner(1);
    addToast('Session reset to Room 1 · 1,000 pts.', 'info');
  };

  const currentRoomId = gameState?.currentRoomId ?? 1;
  const roomContent = useMemo(() => getRoomContent(currentRoomId), [currentRoomId]);
  const roomState = gameState?.rooms[currentRoomId];

  const visualState = useMemo(() => {
    const deviceStatuses: Record<string, 'unstarted' | 'in_progress' | 'completed' | 'skipped'> = {};
    if (roomState) {
      for (const [id, dp] of Object.entries(roomState.devices)) {
        deviceStatuses[id] = dp.status;
      }
    }
    return {
      deviceStatuses,
      gyaanRead: Boolean(roomState?.gyaanRead),
      mysteryResult: roomState?.mysteryResult ?? 'none',
      exitUnlocked: Boolean(roomState?.keyEarned),
      airlockOpenProgress: roomState?.riddleAttempted ? 1 : 0
    };
  }, [roomState]);

  const hasExistingProgress = Boolean(
    gameState && (gameState.auditLog.length > 1 || gameState.currentRoomId > 1 || gameState.collectedKeys.length > 0)
  );

  if (!gameState) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#1e312b] text-white font-mono text-sm">
        Initializing Forge N Build Lab…
      </div>
    );
  }

  const completedDevices = roomState ? getCompletedDeviceCount(roomState) : 0;
  const minDevicesReq = getMinDevicesRequired(gameState, currentRoomId);
  const activeRiddle = roomContent.riddles.find((r) => r.id === roomState?.riddleId) ?? roomContent.riddles[0];
  const activeMystery =
    roomContent.mysteryTasks.find((m) => m.id === roomState?.mysteryTaskId) ?? roomContent.mysteryTasks[0];
  const activeQuizDevice =
    modal.kind === 'quiz' ? roomContent.devices.find((d) => d.id === modal.deviceId) : undefined;
  const unfinishedOptionalCount = roomState
    ? Object.values(roomState.devices).filter((d) => d.status === 'unstarted' || d.status === 'in_progress').length
    : 0;

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Live 3D First-Person Viewport */}
      <RoomCanvas
        ref={canvasRef}
        roomId={currentRoomId}
        controlsEnabled={started && modal.kind === 'none' && !transitionInfo && !gameState.previewComplete}
        visualState={visualState}
        onAimChange={setAimedTarget}
        onInteract={handleInteract}
        onPointerLockChange={setPointerLocked}
      />

      {/* Initial Team Access Code Gate */}
      {!started && (
        <LoginPreview
          defaultCode={gameState.teamCode}
          hasExistingProgress={hasExistingProgress}
          onStart={handleStart}
        />
      )}

      {/* Non-Obstructive Gameplay HUD */}
      {started && !gameState.previewComplete && (
        <HUD
          remainingSec={gameState.remainingSec}
          score={gameState.score}
          roomId={currentRoomId}
          completedDevices={completedDevices}
          minDevicesRequired={minDevicesReq}
          totalDevices={roomContent.devices.length}
          gyaanRead={Boolean(roomState?.gyaanRead)}
          collectedKeysCount={gameState.collectedKeys.length}
          totalRoomsPlanned={GAME_CONFIG.totalRoomsPlanned}
          pointerLocked={pointerLocked}
          aimedTarget={modal.kind === 'none' ? aimedTarget : null}
          onOpenDev={() => setModal({ kind: 'dev' })}
          onOpenInventory={() => setModal({ kind: 'inventory' })}
        />
      )}

      {/* Celebratory Room Entry Banner */}
      {started && entryBanner && !transitionInfo && (
        <div className="pointer-events-none fixed top-20 left-1/2 z-30 animate-bannerSlide">
          <div className="hud-pill rounded-xl px-6 py-3 text-center border-t-4 border-t-[var(--room-accent)]">
            <div className="font-mono text-[10px] font-bold tracking-[0.2em] text-[var(--room-accent)] uppercase">
              Entering Sector
            </div>
            <div className="metal-mania-regular text-xl sm:text-2xl text-[var(--room-text)] mt-0.5 leading-tight">
              {entryBanner.title}
            </div>
            <div className="text-xs text-[var(--room-muted)] font-medium">{entryBanner.subtitle}</div>
          </div>
        </div>
      )}

      {/* Floating Score Delta Pops */}
      <div className="pointer-events-none fixed top-16 right-28 z-50">
        {scorePops.map((p) => (
          <div
            key={p.id}
            className={`absolute left-1/2 font-mono text-xl font-bold animate-floatUp ${
              p.delta > 0 ? 'text-[var(--room-success)]' : 'text-[var(--room-danger)]'
            }`}
          >
            {p.delta > 0 ? `+${p.delta}` : p.delta}
          </div>
        ))}
      </div>

      {/* Toast Stack */}
      <div className="pointer-events-none fixed bottom-24 right-4 z-50 flex flex-col gap-2 max-w-xs">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-popIn hud-pill rounded-md px-3.5 py-2 text-xs font-medium flex items-center gap-2 border-l-2 ${
              t.tone === 'success'
                ? 'border-l-[var(--room-success)] text-[var(--room-text)]'
                : t.tone === 'danger'
                  ? 'border-l-[var(--room-danger)] text-[var(--room-text)]'
                  : t.tone === 'warning'
                    ? 'border-l-[var(--room-secondary)] text-[var(--room-text)]'
                    : 'border-l-[var(--room-accent)] text-[var(--room-text)]'
            }`}
          >
            {t.tone === 'success' ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--room-success)] shrink-0" />
            ) : t.tone === 'danger' ? (
              <Lock className="w-3.5 h-3.5 text-[var(--room-danger)] shrink-0" />
            ) : t.tone === 'warning' ? (
              <AlertCircle className="w-3.5 h-3.5 text-[var(--room-secondary)] shrink-0" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-[var(--room-accent)] shrink-0" />
            )}
            <span>{t.text}</span>
          </div>
        ))}
      </div>

      {/* Modals */}
      {modal.kind === 'quiz' && activeQuizDevice && roomState && (
        <QuizModal
          device={activeQuizDevice}
          questions={modal.questions}
          progress={roomState.devices[activeQuizDevice.id]}
          score={gameState.score}
          timeoutPenalty={gameState.rules.questionTimeoutPenalty}
          onSaveQuestionTime={(questionId, timeLeftSec) => {
            const clamped = Math.max(0, Math.min(GAME_CONFIG.questionTimeLimitSec, Math.round(timeLeftSec * 10) / 10));
            backendAdapter.saveQuestionTimeLeft(currentRoomId, activeQuizDevice.id, questionId, clamped);
            setGameState((prev) => {
              if (!prev) return prev;
              const r = prev.rooms[currentRoomId];
              const d = r?.devices[activeQuizDevice.id];
              if (!d || d.answered[questionId]) return prev;
              if (d.questionTimeRemaining?.[questionId] === clamped) return prev;
              return {
                ...prev,
                rooms: {
                  ...prev.rooms,
                  [currentRoomId]: {
                    ...r,
                    devices: {
                      ...r.devices,
                      [activeQuizDevice.id]: {
                        ...d,
                        questionTimeRemaining: {
                          ...(d.questionTimeRemaining ?? {}),
                          [questionId]: clamped
                        }
                      }
                    }
                  }
                }
              };
            });
          }}
          onSubmitAnswer={async (questionId, selectedText, timedOut) => {
            const res = await backendAdapter.submitQuizAnswer(
              currentRoomId,
              activeQuizDevice.id,
              questionId,
              selectedText,
              timedOut
            );
            setGameState(res.state);
            triggerScorePop(res.deltaScore);
            if (res.keyJustEarned) {
              setCelebratingKeyRoom(currentRoomId);
            }
            return res;
          }}
          onSkipDevice={async () => {
            const res = await backendAdapter.skipDevice(currentRoomId, activeQuizDevice.id);
            setGameState(res.state);
            triggerScorePop(res.deltaScore);
            addToast(res.message, 'warning');
          }}
          onClose={closeModalAndResumeLook}
        />
      )}

      {modal.kind === 'gyaan' && (
        <GyaanModal
          roomId={currentRoomId}
          pages={roomContent.gyaanPages}
          onClose={closeModalAndResumeLook}
        />
      )}

      {modal.kind === 'mystery' && roomState && (
        <MysteryModal
          roomId={currentRoomId}
          task={activeMystery}
          result={roomState.mysteryResult}
          repeatAllowed={gameState.rules.mysteryRepeatAllowed}
          onVerify={async (code) => {
            const res = await backendAdapter.verifyMysteryBox(currentRoomId, code);
            setGameState(res.state);
            if (res.deltaScore !== 0) triggerScorePop(res.deltaScore);
            if (res.ok) addToast(res.message, res.isCorrect ? 'success' : 'warning');
            return res;
          }}
          onClose={closeModalAndResumeLook}
        />
      )}

      {modal.kind === 'riddle' && roomState && (
        <RiddleModal
          fromRoom={currentRoomId}
          toRoom={currentRoomId + 1}
          riddle={activeRiddle}
          riddleBonusPoints={gameState.rules.riddleBonusPoints}
          alreadyAttempted={roomState.riddleAttempted}
          previouslySolved={roomState.riddleSolved}
          onSubmit={async (ans) => {
            const res = await backendAdapter.submitDoorRiddle(currentRoomId, ans);
            setGameState(res.state);
            if (res.deltaScore !== 0) triggerScorePop(res.deltaScore);
            addToast(res.message, res.isCorrect ? 'success' : 'info');
            return res;
          }}
          onProceedToAirlock={() => setModal({ kind: 'airlock_warning' })}
          onClose={closeModalAndResumeLook}
        />
      )}

      {modal.kind === 'airlock_warning' && roomState && (
        <AirlockWarningDialog
          fromRoom={currentRoomId}
          toRoom={currentRoomId + 1}
          unfinishedDevices={unfinishedOptionalCount}
          mysteryUntouched={roomState.mysteryResult === 'none'}
          onStay={closeModalAndResumeLook}
          onConfirmCross={() => void handleTransitionRoom(currentRoomId, currentRoomId + 1)}
        />
      )}

      {modal.kind === 'inventory' && (
        <InventoryModal
          collectedKeys={gameState.collectedKeys}
          lockedRooms={gameState.lockedRooms}
          currentRoomId={currentRoomId}
          onClose={closeModalAndResumeLook}
        />
      )}

      {modal.kind === 'dev' && (
        <DevDrawer
          state={gameState}
          onClose={closeModalAndResumeLook}
          onAdjustTimer={async (deltaSec, reason) => {
            const next = await backendAdapter.adjustTimer(deltaSec, reason);
            setGameState(next);
            addToast(`Timer adjusted ${deltaSec > 0 ? '+' : ''}${Math.round(deltaSec / 60)} min`, 'info');
          }}
          onUpdateRules={async (partial: Partial<RuntimeRuleOverrides>) => {
            const next = await backendAdapter.updateRules(partial);
            setGameState(next);
            if (next.rooms[currentRoomId].keyEarned && !roomState?.keyEarned) {
              setCelebratingKeyRoom(currentRoomId);
            } else {
              addToast('Rule override saved', 'info');
            }
          }}
          onJumpRoom2={handleJumpRoom2}
          onExportJson={handleExportAuditJson}
          onResetSave={handleResetSave}
        />
      )}

      {/* Celebratory Centered Key Earned Card + Confetti -> Fly to Corner */}
      {celebratingKeyRoom !== null && (
        <KeyEarnedOverlay
          roomId={celebratingKeyRoom}
          onComplete={() => setCelebratingKeyRoom(null)}
        />
      )}

      {/* Smooth Airlock Transition Curtain */}
      <TransitionCurtain
        visible={Boolean(transitionInfo)}
        fromRoom={transitionInfo?.from ?? 1}
        toRoom={transitionInfo?.to ?? 2}
      />

      {/* Preview Complete Summary Screen */}
      {gameState.previewComplete && (
        <CompleteModal
          state={gameState}
          onExportJson={handleExportAuditJson}
          onReplay={handleResetSave}
        />
      )}
    </div>
  );
}
