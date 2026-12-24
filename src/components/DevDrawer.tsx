import { useState } from 'react';
import { X, Wrench, Clock, Download, RotateCcw, FastForward, ScrollText } from 'lucide-react';
import { GAME_CONFIG, type RuntimeRuleOverrides } from '../config/gameConfig';
import type { GameState } from '../services/backendAdapter';

interface DevDrawerProps {
  state: GameState;
  onClose: () => void;
  onAdjustTimer: (deltaSec: number, reason: string) => Promise<void>;
  onUpdateRules: (partial: Partial<RuntimeRuleOverrides>) => Promise<void>;
  onJumpRoom2: () => Promise<void>;
  onExportJson: () => void;
  onResetSave: () => Promise<void>;
}

export function DevDrawer({
  state,
  onClose,
  onAdjustTimer,
  onUpdateRules,
  onJumpRoom2,
  onExportJson,
  onResetSave
}: DevDrawerProps) {
  const [reason, setReason] = useState('Mentor live demo adjustment');
  const currentMin = state.rules.minDevicesPerRoom[state.currentRoomId] ?? 3;

  return (
    <div className="fixed inset-0 z-50 flex justify-start bg-black/35 backdrop-blur-[1px]">
      <div className="w-full max-w-sm h-full lab-panel border-r border-[var(--room-border-strong)] flex flex-col animate-popIn">
        <div className="px-5 py-4 bg-[var(--room-surface)] border-b border-[var(--room-border)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Wrench className="w-4 h-4 text-[var(--room-secondary)]" />
            <div>
              <h2 className="metal-mania-regular text-xl text-[var(--room-text)] leading-none">
                Organiser Controls
              </h2>
              <p className="text-[11px] text-[var(--room-muted)] font-medium mt-0.5">
                Demo overrides &amp; audit trail
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-black/5 text-[var(--room-muted)] hover:text-[var(--room-text)]"
            aria-label="Close dev drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto room-scroll p-5 space-y-4 text-xs">
          <section className="rounded-xl p-3.5 bg-[var(--room-option)] border border-[var(--room-border)] space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-[var(--room-text)]">
              <Clock className="w-3.5 h-3.5 text-[var(--room-accent)]" />
              Global Countdown
            </div>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Audit reason…"
              className="w-full px-3 py-2 rounded-lg bg-[var(--room-surface)] border border-[var(--room-border-strong)] text-[var(--room-text)] text-xs focus:outline-none focus:border-[var(--room-accent)]"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void onAdjustTimer(300, reason)}
                className="py-1.5 rounded-lg bg-[#d9efe5] border border-[#2b8a64]/40 text-[#174d38] font-bold hover:brightness-95"
              >
                +5 min
              </button>
              <button
                type="button"
                onClick={() => void onAdjustTimer(-300, reason)}
                className="py-1.5 rounded-lg bg-[#f8dedb] border border-[#c95448]/40 text-[#6e241c] font-bold hover:brightness-95"
              >
                -5 min
              </button>
            </div>
          </section>

          <section className="rounded-xl p-3.5 bg-[var(--room-option)] border border-[var(--room-border)] space-y-2.5">
            <div className="font-bold text-[var(--room-text)]">Rule Overrides</div>

            <label className="flex items-center justify-between gap-3">
              <span className="text-[var(--room-muted)] font-medium">Min Devices (R{state.currentRoomId})</span>
              <select
                value={currentMin}
                onChange={(e) =>
                  void onUpdateRules({
                    minDevicesPerRoom: { [state.currentRoomId]: Number(e.target.value) }
                  })
                }
                className="px-2 py-1 rounded-md bg-[var(--room-surface)] border border-[var(--room-border-strong)] text-[var(--room-text)] font-mono font-bold"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}/5
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center justify-between gap-3">
              <span className="text-[var(--room-muted)] font-medium">Timeout Penalty</span>
              <select
                value={state.rules.questionTimeoutPenalty}
                onChange={(e) =>
                  void onUpdateRules({ questionTimeoutPenalty: Number(e.target.value) as 0 | -2 })
                }
                className="px-2 py-1 rounded-md bg-[var(--room-surface)] border border-[var(--room-border-strong)] text-[var(--room-text)] font-mono font-bold"
              >
                <option value={-2}>-2 pts</option>
                <option value={0}>0 pts</option>
              </select>
            </label>

            <label className="flex items-center justify-between gap-3">
              <span className="text-[var(--room-muted)] font-medium">Riddle Bonus</span>
              <select
                value={state.rules.riddleBonusPoints}
                onChange={(e) =>
                  void onUpdateRules({ riddleBonusPoints: Number(e.target.value) as 10 | 15 | 20 })
                }
                className="px-2 py-1 rounded-md bg-[var(--room-surface)] border border-[var(--room-border-strong)] text-[var(--room-text)] font-mono font-bold"
              >
                <option value={10}>+10 pts</option>
                <option value={15}>+15 pts</option>
                <option value={20}>+20 pts</option>
              </select>
            </label>
          </section>

          <section className="rounded-xl p-3.5 bg-[var(--room-option)] border border-[var(--room-border)] space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-[var(--room-text)]">
              <FastForward className="w-3.5 h-3.5 text-[var(--room-secondary)]" />
              Demo Shortcuts
            </div>
            <button
              type="button"
              onClick={() => void onJumpRoom2()}
              className="w-full py-2 px-3 rounded-lg bg-[var(--room-secondary-soft)] hover:brightness-95 border border-[var(--room-secondary)]/45 text-[var(--room-text)] font-bold"
            >
              [DEMO] Jump Directly to Room 2
            </button>
            <div className="text-[11px] text-[var(--room-muted)] pt-1 font-medium">
              Mystery codes:{' '}
              <span className="font-mono font-bold text-[var(--room-success)]">{GAME_CONFIG.demoMysteryCodes.passCode}</span> /{' '}
              <span className="font-mono font-bold text-[var(--room-danger)]">{GAME_CONFIG.demoMysteryCodes.failCode}</span>
            </div>
            <div className="text-[11px] text-[var(--room-muted)] font-medium">
              Locked rooms:{' '}
              <span className="font-mono font-bold text-[var(--room-text)]">
                {state.lockedRooms.length > 0 ? `[${state.lockedRooms.join(', ')}]` : 'none'}
              </span>
            </div>
          </section>

          <section className="space-y-2">
            <button
              type="button"
              onClick={onExportJson}
              className="w-full py-2.5 px-3.5 rounded-xl soft-btn-primary font-bold flex items-center justify-center gap-2"
            >
              <Download className="w-3.5 h-3.5" />
              Export Audit JSON
            </button>
            <button
              type="button"
              onClick={() => void onResetSave()}
              className="w-full py-2 px-3.5 rounded-xl bg-[#f8dedb] hover:brightness-95 border border-[#c95448]/40 text-[#6e241c] font-bold flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Local Save
            </button>
          </section>

          <section className="rounded-xl p-3.5 bg-[var(--room-surface)] border border-[var(--room-border)] space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-[var(--room-text)]">
              <ScrollText className="w-3.5 h-3.5 text-[var(--room-muted)]" />
              Audit Events ({state.auditLog.length})
            </div>
            <div className="space-y-1.5 max-h-44 overflow-y-auto room-scroll pr-1">
              {[...state.auditLog]
                .reverse()
                .slice(0, 12)
                .map((evt) => (
                  <div
                    key={evt.id}
                    className="p-2 rounded-lg bg-[var(--room-option)] border border-[var(--room-border)] flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-[var(--room-text)] truncate">{evt.detail}</div>
                      <div className="text-[10px] font-mono text-[var(--room-muted)]">
                        R{evt.roomId} · {evt.type}
                      </div>
                    </div>
                    {evt.deltaScore !== 0 && (
                      <span
                        className={`font-mono text-[11px] font-extrabold shrink-0 ${
                          evt.deltaScore > 0 ? 'text-[var(--room-success)]' : 'text-[var(--room-danger)]'
                        }`}
                      >
                        {evt.deltaScore > 0 ? `+${evt.deltaScore}` : evt.deltaScore}
                      </span>
                    )}
                  </div>
                ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
