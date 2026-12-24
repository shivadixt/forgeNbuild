import { Download, RotateCcw, KeyRound, Lock, Server } from 'lucide-react';
import { getCompletedDeviceCount, type GameState } from '../services/backendAdapter';
import { formatHMS } from './HUD';

interface CompleteModalProps {
  state: GameState;
  onExportJson: () => void;
  onReplay: () => Promise<void>;
}

export function CompleteModal({ state, onExportJson, onReplay }: CompleteModalProps) {
  const r1 = state.rooms[1];
  const r2 = state.rooms[2];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1a2832]/85 backdrop-blur-[2px]">
      <div className="w-full max-w-2xl rounded-2xl overflow-hidden lab-panel animate-popIn">
        <div className="p-7 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="metal-mania-regular text-3xl sm:text-4xl text-[var(--room-text)] leading-none">
                Airlock Cleared, <span className="text-[var(--room-accent)]">{state.teamName}</span>
              </h2>
              <p className="mt-2 text-sm text-[var(--room-muted)] font-medium">
                Both mentor-preview rooms are complete and permanently sealed.
              </p>
            </div>
            <div className="rounded-xl px-4 py-2.5 bg-[var(--room-secondary-soft)] border border-[var(--room-border-strong)] text-right shrink-0">
              <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[var(--room-muted)]">
                Final Score
              </div>
              <div className="text-2xl font-mono font-extrabold tabular-nums text-[var(--room-secondary)]">
                {state.score.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl p-4 bg-[#e8e3d3] border border-[#cfc9b6] border-t-4 border-t-[#2b8a64]">
              <div className="font-mono text-[#2b8a64] font-extrabold">ROOM 01 · NOC</div>
              <div className="mt-1.5 text-[#1e2622] font-bold text-sm">
                {getCompletedDeviceCount(r1)}/5 devices
              </div>
              <div className="text-[#56615a] mt-0.5 flex items-center gap-1 font-medium">
                <KeyRound className="w-3 h-3" />
                {r1.keyEarned ? 'Key #1 Collected' : 'Key #1 Pending'}
              </div>
              <div className="text-[10px] font-mono font-bold text-[#c95448] mt-2 flex items-center gap-1">
                <Lock className="w-3 h-3" /> SEALED
              </div>
            </div>

            <div className="rounded-xl p-4 bg-[#e2e9ee] border border-[#c1ced6] border-t-4 border-t-[#28769c]">
              <div className="font-mono text-[#28769c] font-extrabold">ROOM 02 · POWER</div>
              <div className="mt-1.5 text-[#1a2832] font-bold text-sm">
                {getCompletedDeviceCount(r2)}/5 devices
              </div>
              <div className="text-[#526675] mt-0.5 flex items-center gap-1 font-medium">
                <KeyRound className="w-3 h-3" />
                {r2.keyEarned ? 'Key #2 Collected' : 'Key #2 Pending'}
              </div>
              <div className="text-[10px] font-mono font-bold text-[#c74d5b] mt-2 flex items-center gap-1">
                <Lock className="w-3 h-3" /> SEALED
              </div>
            </div>

            <div className="rounded-xl p-4 bg-[var(--room-option)] border border-[var(--room-border)]">
              <div className="font-mono text-[var(--room-muted)] font-extrabold">CLOCK &amp; AUDIT</div>
              <div className="mt-1.5 text-[var(--room-text)] font-mono font-extrabold text-sm tabular-nums">
                {formatHMS(state.remainingSec)}
              </div>
              <div className="text-[var(--room-muted)] mt-0.5 font-medium">
                {state.auditLog.length} logged events
              </div>
              <div className="text-[10px] font-mono font-bold text-[var(--room-muted)] mt-2">
                {state.collectedKeys.length}/8 keys total
              </div>
            </div>
          </div>

          <div className="rounded-xl p-4 bg-[var(--room-accent-soft)] border border-[var(--room-border)] flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--room-accent)] text-[var(--room-on-accent)] flex items-center justify-center shrink-0">
              <Server className="w-5 h-5" />
            </div>
            <div className="text-xs sm:text-sm">
              <div className="font-mono text-[10px] font-extrabold text-[var(--room-accent)] uppercase">
                Up Next in Full Build
              </div>
              <div className="metal-mania-regular text-xl text-[var(--room-text)] leading-tight mt-0.5">
                Room 3: Server Hall
              </div>
              <div className="text-[var(--room-muted)] text-xs mt-0.5 font-medium">
                Followed by Identity Vault, CI/CD Pipeline, Error Handling, Disaster Recovery Bunker, FinOps, and the final 8-key sequence puzzle (+30 pts).
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onExportJson}
              className="flex-1 py-3 px-4 rounded-xl soft-btn-primary font-bold text-sm flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export Audit JSON
            </button>
            <button
              type="button"
              onClick={() => void onReplay()}
              className="flex-1 py-3 px-4 rounded-xl bg-[var(--room-option)] hover:bg-[var(--room-option-hover)] border border-[var(--room-border-strong)] text-[var(--room-text)] font-bold text-sm flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reset &amp; Replay Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
