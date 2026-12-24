import { Wrench, BookOpen, KeyRound, Cpu, Check } from 'lucide-react';
import { getRoomMeta } from '../config/roomsMeta';
import type { InteractableTarget } from '../game/shared/geometryHelpers';

interface HUDProps {
  remainingSec: number;
  score: number;
  roomId: number;
  completedDevices: number;
  minDevicesRequired: number;
  totalDevices: number;
  gyaanRead: boolean;
  collectedKeysCount: number;
  totalRoomsPlanned: number;
  pointerLocked: boolean;
  aimedTarget: InteractableTarget | null;
  onOpenDev: () => void;
  onOpenInventory: () => void;
}

export function formatHMS(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function HUD({
  remainingSec,
  score,
  roomId,
  completedDevices,
  minDevicesRequired,
  totalDevices,
  gyaanRead,
  collectedKeysCount,
  totalRoomsPlanned,
  pointerLocked,
  aimedTarget,
  onOpenDev,
  onOpenInventory
}: HUDProps) {
  const roomMeta = getRoomMeta(roomId);
  const lowTime = remainingSec <= 600;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-4">
      {/* Top Row — Soft cream bar strip matching the Blob Survivors 2 sample */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Top-Left: Timer + Mute + Dev */}
        <div className="pointer-events-auto flex items-center gap-1.5 hud-pill rounded-xl p-1.5">
          <div className="px-3 py-1.5 rounded-lg bg-[var(--room-accent)] text-[var(--room-on-accent)] flex items-center gap-2 shadow-sm">
            <span
              className={`w-2 h-2 rounded-full ${
                lowTime ? 'bg-[#ffe0dc]' : 'bg-[#d9ffe8]'
              }`}
            />
            <span className="font-mono text-xs sm:text-sm font-bold tabular-nums tracking-wider">
              {formatHMS(remainingSec)}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenDev}
            className="px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-bold text-[var(--room-text)] hover:bg-[var(--room-surface)] transition"
          >
            <Wrench className="w-3.5 h-3.5 text-[var(--room-secondary)]" />
            <span>DEV</span>
          </button>
        </div>

        {/* Top-Right: Soft cream status bar */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 hud-pill rounded-xl p-1.5">
          <div className="px-3 py-1.5 rounded-lg bg-[var(--room-secondary-soft)] border border-[var(--room-border)] flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-[var(--room-muted)] font-bold">
              Score
            </span>
            <span className="font-mono text-xs sm:text-sm font-extrabold tabular-nums text-[var(--room-secondary)]">
              {score.toLocaleString()}
            </span>
          </div>

          <div className="px-3 py-1.5 rounded-lg bg-[var(--room-accent-soft)] flex items-center gap-2 text-xs font-bold text-[var(--room-text)]">
            <span className="w-2.5 h-2.5 rounded-[3px]" style={{ backgroundColor: 'var(--room-accent)' }} />
            <span className="metal-mania-regular text-sm leading-none tracking-wide">{roomMeta.shortName}</span>
          </div>

          <div
            className="px-2.5 py-1.5 flex items-center gap-1.5 text-xs font-mono font-bold tabular-nums text-[var(--room-text)]"
            title={`Complete at least ${minDevicesRequired} of ${totalDevices} devices for the room key`}
          >
            <Cpu className="w-3.5 h-3.5 text-[var(--room-muted)]" />
            <span className={completedDevices >= minDevicesRequired ? 'text-[var(--room-success)]' : ''}>
              {completedDevices}/{totalDevices}
            </span>
          </div>

          <div
            className="px-2.5 py-1.5 flex items-center gap-1.5 text-xs font-bold text-[var(--room-text)]"
            title="Gyaan Ka Sagar reading status"
          >
            <BookOpen className={`w-3.5 h-3.5 ${gyaanRead ? 'text-[var(--room-success)]' : 'text-[var(--room-muted)]'}`} />
            <span className="hidden md:inline">{gyaanRead ? 'Read' : 'Guide'}</span>
            {gyaanRead && <Check className="w-3 h-3 text-[var(--room-success)]" />}
          </div>

          <button
            type="button"
            onClick={onOpenInventory}
            title="Open Key Inventory (Tab)"
            className="px-3 py-1.5 rounded-lg bg-[var(--room-surface)] hover:bg-[var(--room-accent-soft)] flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--room-text)] transition"
          >
            <KeyRound className="w-3.5 h-3.5 text-[var(--room-secondary)]" />
            <span>
              {collectedKeysCount}/{totalRoomsPlanned}
            </span>
          </button>
        </div>
      </div>

      {/* Center FPS Pointer Dot (grows bigger strictly when aimed at an interactable) + tiny E on its right */}
      <div className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
        <span
          className={`block transition-all duration-150 ease-out ${
            aimedTarget
              ? 'w-3.5 h-3.5 bg-white/95 border-2 border-[var(--room-accent)]'
              : 'w-1.5 h-1.5 bg-white/90'
          }`}
          style={{
            borderRadius: '50%',
            boxShadow: '0 0 0 1px rgba(0, 0, 0, 0.45)'
          }}
        />
        {aimedTarget && (
          <span className="absolute left-5 px-1.5 py-0.5 rounded-md bg-[var(--room-panel)] border border-[var(--room-border-strong)] font-mono text-[10px] font-extrabold leading-none text-[var(--room-text)] shadow-sm">
            E
          </span>
        )}
      </div>

      {/* Bottom Row — Soft cream single-line hint */}
      <div className="flex items-end justify-center">
        <div className="hidden md:flex items-center gap-2.5 px-4 py-1.5 rounded-xl hud-pill text-[11px] font-medium text-[var(--room-muted)] whitespace-nowrap">
          {!pointerLocked && (
            <>
              <span className="text-[var(--room-accent)] font-bold">Click to lock</span>
              <span className="opacity-40">|</span>
            </>
          )}
          <span>
            <kbd className="font-mono font-bold text-[var(--room-text)]">WASD</kbd> Move
          </span>
          <span className="opacity-40">|</span>
          <span>
            <kbd className="font-mono font-bold text-[var(--room-text)]">E</kbd> / Click
          </span>
          <span className="opacity-40">|</span>
          <span>
            <kbd className="font-mono font-bold text-[var(--room-text)]">Esc</kbd> Cursor
          </span>
          <span className="opacity-40">|</span>
          <span>
            <kbd className="font-mono font-bold text-[var(--room-text)]">Tab</kbd> Keys
          </span>
        </div>
      </div>
    </div>
  );
}
