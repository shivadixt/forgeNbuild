export interface QuizQuestion {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctAnswer: string;
  explanation: string;
}

export interface DeviceDefinition {
  id: string;
  name: string;
  shortLabel: string;
  accentHex: string;
  subtitle: string;
  propType: 'cactus' | 'vase' | 'mug' | 'lantern' | 'hardhat' | 'fan' | 'thermometer' | 'wrench';
  questions: QuizQuestion[];
}

export interface GyaanPage {
  id: string;
  tabLabel: string;
  title: string;
  summary: string;
  sections: {
    heading: string;
    bullets: string[];
  }[];
  callout?: {
    label: string;
    body: string;
  };
  diagramId?: 'incident-lifecycle' | 'power-path';
}

export interface DoorRiddle {
  id: string;
  clue: string;
  hint: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  explanation: string;
}

export interface MysteryTask {
  id: string;
  title: string;
  instructions: string;
  durationHint: string;
  volunteerNote: string;
}

export interface RoomContent {
  roomId: number;
  devices: DeviceDefinition[];
  gyaanPages: GyaanPage[];
  riddles: DoorRiddle[];
  mysteryTasks: MysteryTask[];
}
