import { KeyRound, Lock, X, Check } from 'lucide-react';
import { ROOMS_META } from '../config/roomsMeta';

interface InventoryModalProps {
  collectedKeys: number[];
  lockedRooms: number[];
  currentRoomId: number;
  onClose: () => void;
}

export function InventoryModal({
  collectedKeys,
  lockedRooms,
  currentRoomId,
  onClose
}: InventoryModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]">
      <div className="w-full max-w-3xl rounded-2xl overflow-hidden lab-panel animate-popIn">
        <div className="px-6 py-4 bg-[var(--room-surface)] border-b border-[var(--room-border)] flex items-center justify-between border-t-[5px] border-t-[var(--room-secondary)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--room-secondary-soft)] border border-[var(--room-border)] flex items-center justify-center">
              <KeyRound className="w-5 h-5 text-[var(--room-secondary)]" />
            </div>
            <div>
              <h2 className="metal-mania-regular text-2xl sm:text-3xl text-[var(--room-text)] leading-none">
                8-Key Inventory
              </h2>
              <p className="text-xs text-[var(--room-muted)] font-medium mt-0.5">
                In-game keys earned by clearing rooms (separate from your Team Access Code)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-black/5 text-[var(--room-muted)] hover:text-[var(--room-text)]"
            aria-label="Close inventory"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {ROOMS_META.map((room) => {
              const collected = collectedKeys.includes(room.id);
              const sealed = lockedRooms.includes(room.id);
              const isCurrent = room.id === currentRoomId;

              return (
                <div
                  key={room.id}
                  className={`rounded-xl p-3.5 border-[1.5px] border-t-4 transition shadow-sm ${
                    collected
                      ? 'bg-[#d9efe5] border-[#2b8a64]'
                      : isCurrent
                        ? 'bg-[var(--room-option)] border-[var(--room-accent)]'
                        : 'bg-[var(--room-surface)] border-[var(--room-border)] opacity-80'
                  }`}
                  style={{ borderTopColor: collected ? '#2b8a64' : room.keyColor }}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-[10px] font-extrabold text-[var(--room-muted)]">
                      KEY 0{room.id}
                    </span>
                    {collected ? (
                      <Check className="w-3.5 h-3.5 text-[#2b8a64] stroke-[3]" />
                    ) : (
                      <Lock className="w-3 h-3 text-[var(--room-muted)]" />
                    )}
                  </div>

                  <div className="metal-mania-regular text-lg text-[var(--room-text)] leading-tight">
                    {room.keyName}
                  </div>
                  <div className="text-[11px] text-[var(--room-muted)] font-medium leading-snug mt-0.5">
                    {room.name}
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-[var(--room-border)] text-[9px] font-mono font-extrabold tracking-wider uppercase">
                    {collected ? (
                      <span className="text-[#2b8a64]">Collected</span>
                    ) : sealed ? (
                      <span className="text-[var(--room-danger)]">Sealed</span>
                    ) : room.playable ? (
                      <span className="text-[var(--room-accent)]">In Progress</span>
                    ) : (
                      <span className="text-[var(--room-muted)]">Full Build</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl p-4 bg-[var(--room-secondary-soft)] border border-[var(--room-border)] text-xs leading-relaxed text-[var(--room-text)]">
            <strong>Final Exit Sequence Puzzle (Full 8-Room Event):</strong> After clearing Room 8 (FinOps),
            arrange all 8 collected keys in room sequence order via drag-and-drop for{' '}
            <strong className="text-[var(--room-secondary)]">+30 bonus points</strong>.
          </div>
        </div>
      </div>
    </div>
  );
}
