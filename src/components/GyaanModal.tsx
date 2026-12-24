import { useState } from 'react';
import { BookOpen, X, Lightbulb } from 'lucide-react';
import { getRoomMeta } from '../config/roomsMeta';
import type { GyaanPage } from '../data/types';

interface GyaanModalProps {
  roomId: number;
  pages: GyaanPage[];
  onClose: () => void;
}

function IncidentLifecycleSvg() {
  const steps = [
    { n: '1', label: 'Detect', color: '#5eb8e8' },
    { n: '2', label: 'Alert', color: '#f4b942' },
    { n: '3', label: 'Triage', color: '#f27968' },
    { n: '4', label: 'Fix It', color: '#45c490' },
    { n: '5', label: 'Learn', color: '#a78bfa' }
  ];
  return (
    <div className="rounded-xl p-4 bg-[var(--room-option)] border border-[var(--room-border)]">
      <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--room-muted)] font-bold mb-3">
        Incident Lifecycle Flow
      </div>
      <svg viewBox="0 0 680 100" className="w-full h-auto" role="img" aria-label="Incident Lifecycle Diagram">
        {steps.map((s, idx) => {
          const x = 14 + idx * 134;
          return (
            <g key={s.n}>
              <rect x={x} y="12" width="112" height="72" rx="10" fill={s.color} />
              <text x={x + 56} y="38" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="800" fill="#182722">
                STEP 0{s.n}
              </text>
              <text x={x + 56} y="64" textAnchor="middle" fontSize="15" fontWeight="700" fill="#14211d">
                {s.label}
              </text>
              {idx < steps.length - 1 && (
                <path
                  d={`M ${x + 114} 48 L ${x + 130} 48 M ${x + 124} 43 L ${x + 131} 48 L ${x + 124} 53`}
                  stroke="#56615a"
                  strokeWidth="2.2"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function PowerPathSvg() {
  const nodes = [
    { x: 18, y: 18, w: 96, h: 46, title: 'City Grid', sub: 'Main Power', color: '#4cc9d8' },
    { x: 150, y: 48, w: 92, h: 50, title: 'ATS', sub: 'Auto Switch', color: '#ee7482' },
    { x: 278, y: 48, w: 96, h: 50, title: 'UPS Bank', sub: '0ms Battery', color: '#f3a13b' },
    { x: 410, y: 48, w: 92, h: 50, title: 'PDU (2N)', sub: 'A/B Feeds', color: '#9d82e8' },
    { x: 538, y: 48, w: 118, h: 50, title: 'Server Racks', sub: 'Cold/Hot Aisle', color: '#42c295' }
  ];
  return (
    <div className="rounded-xl p-4 bg-[var(--room-option)] border border-[var(--room-border)]">
      <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--room-muted)] font-bold mb-3">
        Backup Power Path
      </div>
      <svg viewBox="0 0 676 148" className="w-full h-auto" role="img" aria-label="Power Path Diagram">
        <path d="M 114 41 L 146 66" stroke="#28769c" strokeWidth="2.5" fill="none" />
        <path d="M 114 110 L 146 82" stroke="#d47926" strokeWidth="2.5" fill="none" strokeDasharray="5 4" />
        <path d="M 242 73 L 276 73" stroke="#526675" strokeWidth="2.5" fill="none" />
        <path d="M 374 73 L 408 73" stroke="#526675" strokeWidth="2.5" fill="none" />
        <path d="M 502 73 L 536 73" stroke="#2b8a64" strokeWidth="2.5" fill="none" />

        <rect x="18" y="86" width="96" height="46" rx="10" fill="#f3a13b" />
        <text x="66" y="106" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1b242c">
          Generator
        </text>
        <text x="66" y="122" textAnchor="middle" fontSize="10" fill="#3a2a12">
          Fuel Backup
        </text>

        {nodes.map((n) => (
          <g key={n.title}>
            <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="10" fill={n.color} />
            <text x={n.x + n.w / 2} y={n.y + 21} textAnchor="middle" fontSize="12" fontWeight="700" fill="#16222c">
              {n.title}
            </text>
            <text x={n.x + n.w / 2} y={n.y + 37} textAnchor="middle" fontSize="10" fill="#233442">
              {n.sub}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function GyaanModal({ roomId, pages, onClose }: GyaanModalProps) {
  const [tab, setTab] = useState(0);
  const meta = getRoomMeta(roomId);
  const page = pages[tab] ?? pages[0];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-[2px]">
      <div className="w-full max-w-3xl max-h-[90vh] rounded-2xl overflow-hidden lab-panel animate-popIn flex flex-col">
        {/* Header echoing Blob Survivors 2 Strategy Playbook */}
        <div className="px-6 py-4 bg-[var(--room-surface)] border-b border-[var(--room-border)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--room-accent)] text-[var(--room-on-accent)] flex items-center justify-center shrink-0 shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="metal-mania-regular text-2xl sm:text-3xl text-[var(--room-text)] leading-none">
                  Gyaan <span className="text-[var(--room-accent)]">Ka Sagar</span>
                </h2>
              </div>
              <p className="text-xs text-[var(--room-muted)] font-medium mt-0.5">
                {meta.shortName} · Timer keeps running while reading
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-black/5 text-[var(--room-muted)] hover:text-[var(--room-text)] transition"
            aria-label="Close Gyaan Ka Sagar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Soft Playbook Tabs */}
        <div className="px-6 py-2.5 flex gap-2 border-b border-[var(--room-border)] bg-[var(--room-surface)]/60 overflow-x-auto">
          {pages.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setTab(idx)}
              className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition flex items-center gap-2 ${
                idx === tab
                  ? 'soft-btn-primary'
                  : 'bg-[var(--room-option)] border border-[var(--room-border)] text-[var(--room-muted)] hover:text-[var(--room-text)]'
              }`}
            >
              <span className="font-mono opacity-80">0{idx + 1}</span>
              <span>{p.tabLabel}</span>
            </button>
          ))}
        </div>

        {/* Soft Cream Playbook Cards */}
        <div className="flex-1 overflow-y-auto room-scroll p-6 space-y-5">
          <div>
            <h3 className="metal-mania-regular text-2xl sm:text-3xl text-[var(--room-text)]">{page.title}</h3>
            <p className="mt-1.5 text-sm text-[var(--room-muted)] leading-relaxed">{page.summary}</p>
          </div>

          <div className="grid grid-cols-1 gap-3.5">
            {page.sections.map((sec, sIdx) => {
              const barColors = ['var(--room-accent)', 'var(--room-secondary)', 'var(--room-success)'];
              const barColor = barColors[sIdx % barColors.length];
              return (
                <div
                  key={sec.heading}
                  className="rounded-xl p-4 bg-[var(--room-option)] border border-[var(--room-border)] border-l-4 shadow-sm"
                  style={{ borderLeftColor: barColor }}
                >
                  <h4 className="text-xs font-mono uppercase tracking-wider font-extrabold text-[var(--room-text)] mb-2.5">
                    {sec.heading}
                  </h4>
                  <ul className="space-y-2 text-sm text-[var(--room-muted)] leading-relaxed">
                    {sec.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5">
                        <span
                          className="w-2 h-2 rounded-[3px] mt-1.5 shrink-0"
                          style={{ backgroundColor: barColor }}
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {page.diagramId === 'incident-lifecycle' && <IncidentLifecycleSvg />}
          {page.diagramId === 'power-path' && <PowerPathSvg />}

          {page.callout && (
            <div className="rounded-xl p-4 bg-[var(--room-secondary-soft)] border border-[var(--room-border)] flex items-start gap-3 text-xs sm:text-sm text-[var(--room-text)]">
              <Lightbulb className="w-5 h-5 text-[var(--room-secondary)] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold mb-0.5">{page.callout.label}</div>
                <div className="text-[var(--room-muted)] leading-relaxed">{page.callout.body}</div>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-[var(--room-surface)] border-t border-[var(--room-border)] flex items-center justify-between">
          <span className="text-xs font-mono font-bold text-[var(--room-muted)]">
            Page {tab + 1} / {pages.length}
          </span>
          <div className="flex items-center gap-2">
            {tab > 0 && (
              <button
                type="button"
                onClick={() => setTab((t) => t - 1)}
                className="px-4 py-2 rounded-lg bg-[var(--room-option)] hover:bg-[var(--room-option-hover)] border border-[var(--room-border-strong)] text-xs font-bold text-[var(--room-text)]"
              >
                Previous
              </button>
            )}
            {tab < pages.length - 1 ? (
              <button
                type="button"
                onClick={() => setTab((t) => t + 1)}
                className="px-4 py-2 rounded-lg soft-btn-primary text-xs font-bold"
              >
                Next Page
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg soft-btn-primary text-xs font-bold"
              >
                Back to Lab
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
