import { ROOM_1_NOC } from './room1Noc';
import { ROOM_2_POWER_COOLING } from './room2PowerCooling';
import type { RoomContent } from './types';

export const ROOM_CONTENT_MAP: Record<number, RoomContent> = {
  1: ROOM_1_NOC,
  2: ROOM_2_POWER_COOLING
};

export function getRoomContent(roomId: number): RoomContent {
  return ROOM_CONTENT_MAP[roomId] ?? ROOM_1_NOC;
}

/** Fisher-Yates shuffle returning a new array */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
