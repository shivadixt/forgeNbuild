export interface RoomMeta {
  id: number;
  slug: string;
  name: string;
  shortName: string;
  subtitle: string;
  keyName: string;
  keyColor: string;
  accentHex: string;
  secondaryHex: string;
  playable: boolean;
  themeLabel: string;
  dimensions: { width: number; depth: number; height: number };
}

export const ROOMS_META: RoomMeta[] = [
  {
    id: 1,
    slug: 'noc',
    name: 'Network Operations Centre',
    shortName: 'Room 1: NOC',
    subtitle: 'Monitoring, Alerts, Telemetry & Network Health',
    keyName: 'Signal Key',
    keyColor: '#5eb8e8',
    accentHex: '#5eb8e8',
    secondaryHex: '#f4b942',
    playable: true,
    themeLabel: 'Mint-Teal · Sky · Sunny Amber',
    dimensions: { width: 22, depth: 18, height: 4.8 }
  },
  {
    id: 2,
    slug: 'power-cooling',
    name: 'Power and Cooling Room',
    shortName: 'Room 2: Power',
    subtitle: 'UPS, Backup Generators, CRAC Airflow & PUE Efficiency',
    keyName: 'Thermal Key',
    keyColor: '#f3a13b',
    accentHex: '#4cc9d8',
    secondaryHex: '#f3a13b',
    playable: true,
    themeLabel: 'Cobalt-Sky · Apricot · Aqua',
    dimensions: { width: 24, depth: 18, height: 5.0 }
  },
  {
    id: 3,
    slug: 'server-hall',
    name: 'Server Hall',
    shortName: 'Room 3: Servers',
    subtitle: 'Compute, Storage, Racks & Virtualisation',
    keyName: 'Compute Key',
    keyColor: '#60a5fa',
    accentHex: '#60a5fa',
    secondaryHex: '#c084fc',
    playable: false,
    themeLabel: 'Coming Next in Full Build',
    dimensions: { width: 24, depth: 18, height: 5.0 }
  },
  {
    id: 4,
    slug: 'identity-vault',
    name: 'Identity Vault',
    shortName: 'Room 4: Identity',
    subtitle: 'IAM, Authentication, Authorisation & Zero Trust',
    keyName: 'Cipher Key',
    keyColor: '#a78bfa',
    accentHex: '#a78bfa',
    secondaryHex: '#fbbf24',
    playable: false,
    themeLabel: 'Planned',
    dimensions: { width: 22, depth: 18, height: 4.8 }
  },
  {
    id: 5,
    slug: 'pipeline-cicd',
    name: 'Pipeline Room (CI/CD)',
    shortName: 'Room 5: CI/CD',
    subtitle: 'Build, Test, Integration & Deployment Automation',
    keyName: 'Pipeline Key',
    keyColor: '#34d399',
    accentHex: '#34d399',
    secondaryHex: '#38bdf8',
    playable: false,
    themeLabel: 'Planned',
    dimensions: { width: 22, depth: 18, height: 4.8 }
  },
  {
    id: 6,
    slug: 'error-handling',
    name: 'Error Handling Room',
    shortName: 'Room 6: Errors',
    subtitle: 'Logs, Root-Cause Analysis & Incident Response',
    keyName: 'Trace Key',
    keyColor: '#fb7185',
    accentHex: '#fb7185',
    secondaryHex: '#fbbf24',
    playable: false,
    themeLabel: 'Planned',
    dimensions: { width: 22, depth: 18, height: 4.8 }
  },
  {
    id: 7,
    slug: 'disaster-recovery',
    name: 'Disaster Recovery Bunker',
    shortName: 'Room 7: DR Bunker',
    subtitle: 'Backups, RPO/RTO, Failover & Continuity',
    keyName: 'Continuity Key',
    keyColor: '#2dd4bf',
    accentHex: '#2dd4bf',
    secondaryHex: '#f97316',
    playable: false,
    themeLabel: 'Planned',
    dimensions: { width: 22, depth: 18, height: 4.8 }
  },
  {
    id: 8,
    slug: 'finops',
    name: 'Cost Management Room (FinOps)',
    shortName: 'Room 8: FinOps',
    subtitle: 'Rightsizing, Reservations & Cloud Cost Optimisation',
    keyName: 'Ledger Key',
    keyColor: '#facc15',
    accentHex: '#facc15',
    secondaryHex: '#4ade80',
    playable: false,
    themeLabel: 'Planned',
    dimensions: { width: 22, depth: 18, height: 4.8 }
  }
];

export function getRoomMeta(roomId: number): RoomMeta {
  return ROOMS_META.find((r) => r.id === roomId) ?? ROOMS_META[0];
}
